#!/usr/bin/env python3
# `qb run`'s relay: runs an agent's command in a terminal QueueBox owns, so the board can type into it. The person
# sees and types exactly as before (raw mode, window size kept in step); anything written to the unix socket
# QUEUEBOX_PTY names is typed into the agent's terminal too. Standard library only; any agent CLI on any model.
#
#   ptyrun.py <socket path> <command> [args...]

import errno, fcntl, os, pty, selectors, signal, socket, struct, sys, termios, time, tty

MAX_CLIENTS = 16


def winsize(fd):
    try:
        return fcntl.ioctl(fd, termios.TIOCGWINSZ, b'\0' * 8)
    except OSError:
        return struct.pack('HHHH', 24, 80, 0, 0)


def write_all(fd, data):
    view = memoryview(data)
    total = 0
    while total < len(view):
        try:
            n = os.write(fd, view[total:])
            if n == 0:
                return False
            total += n
        except InterruptedError:
            continue
        except BlockingIOError:
            time.sleep(0.005)
            continue
        except OSError:
            return False
    return True


def main():
    if len(sys.argv) < 3:
        sys.stderr.write('usage: ptyrun.py <socket> <command> [args...]\n')
        return 2
    sock_path, argv = sys.argv[1], sys.argv[2:]
    sock_dir = os.path.dirname(sock_path)
    if sock_dir:
        os.makedirs(sock_dir, mode=0o700, exist_ok=True)
        try:
            os.chmod(sock_dir, 0o700)
        except OSError:
            pass
    try:
        os.unlink(sock_path)
    except FileNotFoundError:
        pass
    terminated = False
    child_pid = 0

    def handle_term(*_):
        nonlocal terminated
        if terminated:
            return
        terminated = True
        signal.signal(signal.SIGTERM, signal.SIG_IGN)
        signal.signal(signal.SIGHUP, signal.SIG_IGN)
        if child_pid > 0:
            try:
                os.kill(child_pid, signal.SIGTERM)
            except ProcessLookupError:
                pass
        raise SystemExit(0)

    signal.signal(signal.SIGTERM, handle_term)
    signal.signal(signal.SIGHUP, handle_term)

    stdin = sys.stdin.fileno()
    stdout = sys.stdout.fileno()
    interactive = os.isatty(stdin)
    size = winsize(stdin if interactive else stdout)

    server = None
    pid = 0
    master = -1
    saved = None
    sel = None
    clients = set()

    def drop_client(c):
        clients.discard(c)
        if sel is not None:
            try:
                sel.unregister(c)
            except Exception:
                pass
        try:
            c.close()
        except OSError:
            pass

    code = 0
    try:
        server = socket.socket(socket.AF_UNIX, socket.SOCK_STREAM)
        old_umask = os.umask(0o177)
        try:
            server.bind(sock_path)
        finally:
            os.umask(old_umask)
        try:
            os.chmod(sock_path, 0o600)
        except OSError:
            pass
        server.listen(MAX_CLIENTS)
        server.setblocking(False)

        pid, master = pty.fork()
        if pid == 0:
            signal.signal(signal.SIGTERM, signal.SIG_DFL)
            signal.signal(signal.SIGHUP, signal.SIG_DFL)
            os.environ['QUEUEBOX_PTY'] = sock_path
            try:
                os.execvp(argv[0], argv)
            except OSError as e:
                sys.stderr.write(f'qb run: {argv[0]}: {e.strerror}\n')
                os._exit(127)
        child_pid = pid
        try:
            fcntl.ioctl(master, termios.TIOCSWINSZ, size)
        except OSError:
            pass

        def resize(*_):
            if interactive:
                try:
                    fcntl.ioctl(master, termios.TIOCSWINSZ, winsize(stdin))
                except OSError:
                    pass
                try:
                    os.kill(pid, signal.SIGWINCH)
                except ProcessLookupError:
                    pass

        signal.signal(signal.SIGWINCH, resize)

        saved = termios.tcgetattr(stdin) if interactive else None
        if interactive:
            tty.setraw(stdin)

        sel = selectors.DefaultSelector()
        sel.register(master, selectors.EVENT_READ, 'master')
        sel.register(server, selectors.EVENT_READ, 'server')
        if interactive:
            sel.register(stdin, selectors.EVENT_READ, 'stdin')
        while True:
            try:
                events = sel.select()
            except InterruptedError:
                continue
            done = False
            for key, _ in events:
                tag = key.data
                if tag == 'master':
                    try:
                        data = os.read(master, 65536)
                    except OSError as e:
                        if e.errno != errno.EIO:
                            raise
                        data = b''
                    if not data:
                        done = True
                        break
                    write_all(stdout, data)
                elif tag == 'stdin':
                    try:
                        data = os.read(stdin, 65536)
                    except OSError:
                        data = b''
                    if data:
                        write_all(master, data)
                elif tag == 'server':
                    try:
                        conn, _ = server.accept()
                    except (BlockingIOError, OSError):
                        continue
                    if len(clients) >= MAX_CLIENTS:
                        try:
                            conn.close()
                        except OSError:
                            pass
                        continue
                    conn.setblocking(False)
                    clients.add(conn)
                    sel.register(conn, selectors.EVENT_READ, 'client')
                elif tag == 'client':
                    c = key.fileobj
                    try:
                        data = c.recv(65536)
                    except BlockingIOError:
                        continue
                    except OSError:
                        drop_client(c)
                        continue
                    if data:
                        write_all(master, data)
                    else:
                        drop_client(c)
            if done:
                break
    finally:
        signal.signal(signal.SIGTERM, signal.SIG_IGN)
        signal.signal(signal.SIGHUP, signal.SIG_IGN)
        if saved is not None:
            try:
                termios.tcsetattr(stdin, termios.TCSAFLUSH, saved)
            except OSError:
                pass
        for c in list(clients):
            drop_client(c)
        if sel is not None:
            try:
                sel.close()
            except Exception:
                pass
        if server is not None:
            try:
                server.close()
            except OSError:
                pass
        if master >= 0:
            try:
                os.close(master)
            except OSError:
                pass
        try:
            os.unlink(sock_path)
        except OSError:
            pass
        if pid > 0:
            if terminated:
                reaped = False
                for _ in range(20):
                    try:
                        wpid, _ = os.waitpid(pid, os.WNOHANG)
                        if wpid == pid:
                            reaped = True
                            break
                    except ChildProcessError:
                        reaped = True
                        break
                    time.sleep(0.05)
                if not reaped:
                    try:
                        os.kill(pid, signal.SIGKILL)
                    except ProcessLookupError:
                        pass
                    try:
                        os.waitpid(pid, 0)
                    except ChildProcessError:
                        pass
            else:
                try:
                    _, status = os.waitpid(pid, 0)
                    code = os.waitstatus_to_exitcode(status)
                except ChildProcessError:
                    code = 0
    return code


if __name__ == '__main__':
    sys.exit(main())
