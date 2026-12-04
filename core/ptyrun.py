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
    master_out = bytearray()
    master_events = selectors.EVENT_READ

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

    def update_master_interest():
        nonlocal master_events
        if sel is None or master < 0:
            return
        want = selectors.EVENT_READ | (selectors.EVENT_WRITE if master_out else 0)
        if want != master_events:
            master_events = want
            try:
                sel.modify(master, want, 'master')
            except Exception:
                pass

    code = 0
    try:
        server = socket.socket(socket.AF_UNIX, socket.SOCK_STREAM)
        old_umask = os.umask(0o177)
        try:
            server.bind(sock_path)
        except OSError as e:
            sys.stderr.write(f'qb run: cannot bind {sock_path}: {e.strerror or e}\n')
            return 1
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
            os.environ['QUEUEBOX_PTY'] = sock_path
            try:
                os.execvp(argv[0], argv)
            except OSError as e:
                sys.stderr.write(f'qb run: {argv[0]}: {e.strerror}\n')
                os._exit(127)
        child_pid = pid
        # Install termination handlers only in the parent after fork so the child can never unlink sock_path.
        signal.signal(signal.SIGTERM, handle_term)
        signal.signal(signal.SIGHUP, handle_term)
        try:
            os.set_blocking(master, False)
        except OSError:
            pass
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
        stdin_open = interactive
        if stdin_open:
            sel.register(stdin, selectors.EVENT_READ, 'stdin')
        stdout_ok = True
        while True:
            try:
                events = sel.select()
            except InterruptedError:
                continue
            done = False
            for key, mask in events:
                tag = key.data
                if tag == 'master':
                    if mask & selectors.EVENT_READ:
                        try:
                            data = os.read(master, 65536)
                        except BlockingIOError:
                            data = None
                        except OSError as e:
                            if e.errno != errno.EIO:
                                raise
                            data = b''
                        if data == b'':
                            done = True
                            break
                        if data and stdout_ok:
                            if not write_all(stdout, data):
                                stdout_ok = False
                    if (mask & selectors.EVENT_WRITE) and master_out:
                        try:
                            n = os.write(master, master_out)
                            if n > 0:
                                del master_out[:n]
                        except BlockingIOError:
                            pass
                        except OSError:
                            master_out.clear()
                        update_master_interest()
                elif tag == 'stdin':
                    try:
                        data = os.read(stdin, 65536)
                    except OSError:
                        data = b''
                    if data:
                        master_out.extend(data)
                        update_master_interest()
                    else:
                        stdin_open = False
                        try:
                            sel.unregister(stdin)
                        except Exception:
                            pass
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
                        master_out.extend(data)
                        update_master_interest()
                    else:
                        drop_client(c)
            if done:
                break
    finally:
        signal.signal(signal.SIGWINCH, signal.SIG_DFL)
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
                signal.signal(signal.SIGTERM, signal.SIG_IGN)
                signal.signal(signal.SIGHUP, signal.SIG_IGN)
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
                except SystemExit:
                    # SIGTERM/SIGHUP arrived while waiting for child after PTY EOF: reap with timeout + SIGKILL.
                    signal.signal(signal.SIGTERM, signal.SIG_IGN)
                    signal.signal(signal.SIGHUP, signal.SIG_IGN)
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
                    code = 0
                except ChildProcessError:
                    code = 0
    return code


if __name__ == '__main__':
    sys.exit(main())
