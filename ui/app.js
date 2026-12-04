import { HUMAN as e, UNMAPPED as t, activityOf as n, agentName as r, alerts as i, apply as a, blockMeta as o, blockedItems as s, clock as c, footprints as l, heat as u, isIdleFree as d, isStale as f, itemCounts as p, needsHuman as m, openQuestions as h, presence as g, presenceSince as _, queueEntries as v, queuePlan as y, queuedIntent as b, readsSoon as x, recentToucher as S, reduce as C, suggestionPlan as w, undoApplyEvents as T } from "../core/model.js";
import { blockForPath as E } from "../core/glob.js";
import { agentsInBlock as D, agentsInWorktree as O, blocksOf as k, changesByBlock as ee, mergeChecks as A, mergeCommand as te, worktreeLabel as j } from "../core/merges.js";
// node_modules/preact/dist/preact.mjs
var M, N, P, F, ne, re, ie, ae, oe, se, ce = Symbol.for("pv"), le = {}, ue = [], de = /^m(i|n|o|s|text|space)$/, fe = Array.isArray, pe = ue.slice, me = Object.assign;
function he(e) {
	e && e.parentNode && e.remove();
}
function ge(e, t, n, r, i) {
	var a = {
		type: e,
		props: t,
		key: n,
		ref: r,
		__k: null,
		__: null,
		__b: 0,
		__e: null,
		__c: null,
		constructor: ce,
		__v: i || ++N,
		__i: -1,
		__u: 0
	};
	return !i && M.vnode && M.vnode(a), a;
}
function I(e) {
	return e.children;
}
function _e(e, t) {
	this.props = e, this.context = t, this.__g = 0;
}
function ve(e, t) {
	if (t == null) return e.__ && ve(e.__, e.__i + 1);
	for (var n; t < e.__k.length; t++) if ((n = e.__k[t]) && n.__e) return n.__e;
	return typeof e.type != "function" || e.props.__P ? null : ve(e);
}
function ye(e) {
	var t, n = e.__v, r = n.__e, i = [], a = [], o = e.__P;
	o && ((t = me({ constructor: ce }, n)).__v = n.__v + 1, M.vnode && M.vnode(t), Ae(o, t, n, e.__n, o.namespaceURI, 32 & n.__u ? [r] : null, i, r || ve(n), 32 & n.__u, a), t.__v = n.__v, t.__.__k[t.__i] = t, Ne(i, t, a), n.__ = n.__e = null, t.__e != r && be(t));
}
function be(e) {
	if ((e = e.__) && e.__c && !e.props.__P) return e.__e = null, e.__k.some(function(t) {
		return t && (e.__e = t.__e);
	}), be(e);
}
function xe(e) {
	(8 & e.__g || (e.__g |= 8, P.push(e), ne++)) && F == M.debounceRendering || ((F = M.debounceRendering) || queueMicrotask)(Se);
}
function Se() {
	try {
		for (var e, t = 1; P.length;) P.length > t && P.sort(re), e = P.shift(), t = P.length, 8 & e.__g && ye(e);
	} finally {
		(ne = P.length) && (F || queueMicrotask)(Se);
	}
}
function Ce(e, t, n, r, i, a, o, s, c, l, u) {
	var d, f, p, m, h, g, _ = r.__k || ue, v = t.length;
	for (c = we(n, t, _, c, v), d = 0; d < v; d++) (p = n.__k[d]) != null && (f = ~p.__i && _[p.__i] || le, p.__i = d, g = Ae(e, p, f, i, a, o, s, c, l, u), m = p.__e, (f.ref != p.ref || 8 & f.__u) && (f.ref && Fe(f.ref, null, p, f), p.ref && u.push(p.ref, p.__c || m, p)), h ||= m, 4 & p.__u ? (c = Te(p, c, e, !f.__v), f.__e && (f.__e = null)) : typeof p.type == "function" && g !== void 0 ? c = g : m && (c = m.nextSibling), p.__u &= -21);
	return n.__e = h, c;
}
function we(e, t, n, r, i) {
	var a, o, s, c, l, u, d, f, p, m = n.length, h = m, g = 0, _ = 0, v = e.__k = Array(i);
	for (a = 0; a < i; a++) (o = t[a]) != null && typeof o != "boolean" && typeof o != "function" ? (typeof o != "object" || o.constructor === String ? o = v[a] = ge(null, o) : fe(o) ? o = v[a] = ge(I, { children: o }) : o.constructor === ce && o.__b ? o = v[a] = ge(o.type, o.props, o.key, o.ref, o.__v) : v[a] = o, c = a + g, o.__ = e, o.__b = e.__b + 1, s = null, ~(l = o.__i = Ee(o, n, c, h)) && (h--, (s = n[l]) && (s.__u |= 2)), s && s.__v ? (o.__u |= 16, l == c - 1 ? g-- : l == c + 1 ? g++ : l != c && (l > c ? g-- : g++, _ = 1)) : (~l || (i > m ? g-- : i < m && g++), typeof o.type != "function" && (o.__u |= 4))) : v[a] = null;
	if (_) {
		for (u = [], d = [], a = 0; a < i; a++) if ((o = v[a]) && 16 & o.__u) {
			for (g = 0, f = u.length; g < f;) u[p = g + f >> 1] < o.__i ? g = p + 1 : f = p;
			u[g] = o.__i, d[a] = g + 1;
		}
		for (g = u.length; a--;) d[a] && (d[a] == g ? g-- : v[a].__u |= 4);
	}
	if (h) for (a = 0; a < m; a++) !(s = n[a]) || 2 & s.__u || (s.__e == r && (r = ve(s)), Ie(s, s));
	return r;
}
function Te(e, t, n, r) {
	var i, a, o, s;
	if (typeof e.type == "function") {
		if (e.props.__P) return t;
		if (i = e.__k) for (a = 0; a < i.length; a++) i[a] && (i[a].__ = e, t = Te(i[a], t, n, !1));
		return t;
	}
	for (t && !t.parentNode && (t = ve(e)) && !t.parentNode && (t = null), o = e.__e, s = t; s && s.nodeType == 8;) s = s.nextSibling;
	for (o != s && (!r && n.moveBefore && o.parentNode ? n.moveBefore(o, t) : n.insertBefore(o, t || null)), t = o; (t &&= t.nextSibling) && t.nodeType == 8 && !t.data.startsWith("$s"););
	return t;
}
function Ee(e, t, n, r) {
	var i, a = e.key, o = e.type, s = t[n], c = s && !(2 & s.__u);
	if (s === null && a == null || c && a == s.key && o == s.type) return n;
	if (r > +!!c) {
		for (i = n - 1; i >= 0; i--) if ((s = t[i]) && !(2 & s.__u) && a == s.key && o == s.type) return i;
		for (i = n + 1; i < t.length; i++) if ((s = t[i]) && !(2 & s.__u) && a == s.key && o == s.type) return i;
	}
	return -1;
}
function De(e, t, n) {
	n ??= "", t[0] == "-" ? e.setProperty(t, n) : e[t] = n;
}
function Oe(e, t, n, r, i) {
	var a, o;
	if (t == "style") {
		if (typeof n == "string") e.style.cssText = n;
		else {
			if (typeof r == "string" && (e.style.cssText = r = ""), r) for (t in r) n && t in n || De(e.style, t);
			if (n) for (t in n) r && n[t] == r[t] || De(e.style, t, n[t]);
		}
	} else if (t[0] == "o" && t[1] == "n") typeof n != "function" && (n = null), typeof r != "function" && (r = null), (e.__e ||= {})[t] = n, n && r || (o = se[t] || (se[t] = ke(t)), (e.__a ||= {})[t] = oe, a = t != (t = t.replace(ae, "$1")), (t = t.slice(2))[0] < "a" && (t = t.toLowerCase()), n ? e.addEventListener(t, o, a) : e.removeEventListener(t, o, a));
	else {
		if (i == "http://www.w3.org/2000/svg") t = t.replace(/xlink(H|:h)/, "h").replace(/sName$/, "s");
		else if (t != "width" && t != "height" && t != "href" && t != "list" && t != "form" && t != "tabIndex" && t != "download" && t != "rowSpan" && t != "colSpan" && t != "role" && t != "popover" && t in e) try {
			e[t] = n ?? "";
			return;
		} catch {}
		if (typeof n == "function") return;
		n == null || !1 === n && t[4] != "-" ? e.removeAttribute(t) : e.setAttribute(t, t == "popover" && n == 1 ? "" : n);
	}
}
function ke(e) {
	return function(t) {
		var n = this.__e;
		if (n) {
			if (n = n[e], t[ie] == null) t[ie] = oe++;
			else if (t[ie] < this.__a[e]) return;
			return n(M.event ? M.event(t) : t);
		}
	};
}
function Ae(e, t, n, r, i, a, o, s, c, l) {
	var u, d, f, p, m, h, g, _, v, y, b, x, S, C, w, T, E, D, O = t.type;
	if (t.constructor !== ce) return null;
	128 & n.__u && (c = 32 & n.__u, u = n.__c.__z) && (t.__u |= c, d = a = [], u.nodeType == 8 ? s = je(u, a) : a.push(u), s = a[0] || s), (u = M.__b) && u(t);
	e: if (typeof O == "function") {
		f = o.length;
		try {
			if (_ = t.props, v = (u = O.prototype) && u.render, y = (u = O.contextType) && r[u.__c], b = u ? y ? y.props.value : u.__ : r, (p = n.__c) ? (t.__c = p, 2 & p.__g && (p.__g |= 1)) : (v ? t.__c = p = new O(_, b) : (t.__c = p = new _e(_, b), p.constructor = O, p.render = Le), y && y.sub(p), p.state || (p.state = {}), p.__n = r, p.__g |= 8, p.__h = [], p.__k = []), v && (p.__s || (p.__s = p.state), O.getDerivedStateFromProps && (p.__s == p.state && (p.__s = me({}, p.__s)), me(p.__s, O.getDerivedStateFromProps(_, p.__s)))), m = p.props, h = p.state, p.__v = t, n.__c) {
				if (_ !== m && v && !O.getDerivedStateFromProps && p.componentWillReceiveProps && p.componentWillReceiveProps(_, b), t.__v == n.__v && !(8 & p.__g) || !(4 & p.__g) && p.shouldComponentUpdate && !1 === p.shouldComponentUpdate(_, p.__s, b)) {
					t.__v != n.__v && (p.props = _, p.state = p.__s, p.__g &= -9), t.__e = n.__e, t.__k = n.__k, t.__k.some(function(e) {
						e && (e.__ = t);
					}), ue.push.apply(p.__h, p.__k), p.__k = [], p.__h.length && o.push(p), s = ve(n);
					break e;
				}
				p.componentWillUpdate && p.componentWillUpdate(_, p.__s, b), v && p.componentDidUpdate && p.__h.push(function() {
					p.componentDidUpdate(m, h, g);
				});
			} else v && !O.getDerivedStateFromProps && p.componentWillMount && p.componentWillMount(), v && p.componentDidMount && p.__h.push(p.componentDidMount);
			p.context = b, p.props = _, p.__P = e, p.__g &= -5, x = M.__r, S = v ? 25 : 0;
			do
				p.__g &= -9, x && x(t), u = p.render(p.props, p.state = p.__s, p.context);
			while (8 & p.__g && ++S < 25);
			v && (ue.push.apply(p.__h, p.__k), p.__k = []), p.state = p.__s, p.getChildContext && (r = me({}, r, p.getChildContext())), v && n.__c && p.getSnapshotBeforeUpdate && (g = p.getSnapshotBeforeUpdate(m, h)), C = u && u.type === I && u.key == null ? u.props.children : u, _.__P && (u = s, i = (e = _.__P).namespaceURI, c = a = null, n.props && n.props.__P != e && (n.__k.some(function(e) {
				e && Ie(e, e);
			}), n.__k = null), s = n.__k ? ve(n, 0) : null), s = Ce(e, fe(C) ? C : [C], t, n, r, i, a, o, s, c, l), _.__P && (t.__e = null, s = u), t.__u &= -161, d && d.some(he), p.__h.length && o.push(p), 1 & p.__g && (p.__g &= -4);
		} catch (e) {
			if (o.length = f, t.__v = null, c || a) {
				if (e && e.then) {
					if (t.__u |= 128 | c, a) {
						for (~(E = a.indexOf(s || void 0)) || (E = a.length); (D = a[E - 1]) && D.nodeType == 8;) E--;
						for (; E < a.length; E++) if (D = a[E]) {
							if (a[E] = null, w) {
								if (D == T) break;
							} else {
								if (D.nodeType != 8) break;
								D.data.startsWith("$s") && (T = je(w = D));
							}
						}
					}
					if (!w) {
						for (; s && s.nodeType == 8 && s.nextSibling;) s = s.nextSibling;
						w = s;
					}
					(u = je(w = t.__c.__z || (t.__c.__z = w))) ? (t.__e = w, s = u) : t.__e = s, s &&= s.nextSibling;
				} else a && a.some(he);
			} else t.__e = n.__e;
			t.__k ||= n.__k || [], e && e.then || Me(t), M.__e(e, t, n);
		}
	} else s = t.__e = Pe(n.__e, t, n, r, i, a, o, c, l, e);
	return (u = M.diffed) && u(t), s;
}
function je(e, t) {
	if (e && e.nodeType == 8 && e.data.startsWith("$s")) for (var n = 1; e = e.nextSibling;) {
		if (e.nodeType == 8) {
			if (e.data.startsWith("$s")) n++;
			else if (e.data.startsWith("/$s") && !--n) return e;
		}
		t && t.push(e);
	}
}
function Me(e) {
	e && (e.__c && (e.__c.__g |= 4), e.__k && e.__k.some(Me));
}
function Ne(e, t, n) {
	for (var r = 0; r < n.length;) Fe(n[r++], n[r++], n[r++]);
	M.__c && M.__c(t, e), e.some(function(t) {
		try {
			e = t.__h, t.__h = [], e.some(function(e) {
				e.call(t);
			});
		} catch (e) {
			M.__e(e, t.__v);
		}
	});
}
function Pe(e, t, n, r, i, a, o, s, c, l) {
	var u, d, f, p, m, h, g, _, v = n.props || le, y = t.props, b = t.type;
	if (b == "svg" ? i = "http://www.w3.org/2000/svg" : b == "math" ? i = "http://www.w3.org/1998/Math/MathML" : i ||= "http://www.w3.org/1999/xhtml", a) {
		for (u = 0; u < a.length; u++) if ((m = a[u]) && (b ? m.localName == b : m.nodeType == 3)) {
			e = m, a[u] = null;
			break;
		}
	}
	if (!e) {
		if (_ = l.ownerDocument || document, !b) return _.createTextNode(y);
		e = _.createElementNS(i, b, y.is ? y : l), s &&= (M.__m && M.__m(t, a), !1), a = null;
	}
	if (b) {
		if (l = b == "template" && e.content || e, a = b == "textarea" && y.defaultValue != null ? null : a && pe.call(l.childNodes), !s && a) for (v = {}, u = 0; u < e.attributes.length; u++) v[(m = e.attributes[u]).name] = m.value;
		for (u in v) m = v[u], u == "dangerouslySetInnerHTML" ? f = m : u == "children" || u in y || u == "value" && "defaultValue" in y || u == "checked" && "defaultChecked" in y || Oe(e, u, null, m, i);
		for (u in y) m = y[u], u == "children" ? p = m : u == "dangerouslySetInnerHTML" ? d = m : u == "value" ? h = m : u == "checked" ? g = m : s && typeof m != "function" || v[u] === m || Oe(e, u, m, v[u], i);
		d ? (s || f && (d.__html == f.__html || d.__html == e.innerHTML) || (e.innerHTML = d.__html), t.__k = []) : (f && (e.textContent = ""), (b == "foreignObject" || i == "http://www.w3.org/1998/Math/MathML" && de.test(b)) && (i = "http://www.w3.org/1999/xhtml"), Ce(l, fe(p) ? p : [p], t, n, r, i, a, o, a ? a[0] : n.__k && ve(n, 0), s, c), a && a.some(he)), s && b != "textarea" || (u = "value", b == "progress" && h == null ? e.removeAttribute(u) : h == null || h === e[u] && (b != "progress" || h) || Oe(e, u, h, v[u], i), u = "checked", g != null && g != e[u] && Oe(e, u, g, v[u], i));
	} else v === y || s && e.data == y || (e.data = y);
	return e;
}
function Fe(e, t, n, r) {
	try {
		typeof e == "function" ? t ? t.__x = e(t) || 1 : (r &&= r.__c || r.__e) && (t = r.__x) && (r.__x = null, typeof t == "function" ? t() : e(null)) : e.current = t;
	} catch (e) {
		M.__e(e, n);
	}
}
function Ie(e, t, n) {
	var r, i, a, o;
	if (M.unmount && M.unmount(e), !(r = e.ref) || r.current && r.current != e.__e || Fe(r, null, t, e), r = e.__c) {
		if (r.componentWillUnmount) try {
			r.componentWillUnmount();
		} catch (e) {
			M.__e(e, t);
		}
		r.__P = r.__n = null;
	}
	if (r = e.__k) for (o = 0; o < r.length; o++) r[o] && Ie(r[o], t, typeof e.type != "function" || n && !e.props.__P);
	!n && (r = e.__c) && (r = r.__z) && (i = je(r, a = [])) && (r == e.__e && a.some(he), he(i), he(r)), n || he(e.__e), e.__e = e.__c = e.__ = null;
}
function Le(e, t, n) {
	return this.constructor(e, n);
}
function Re(e, t) {
	var n, r, i, a;
	M.__ && M.__(e, t), t.nodeType == 9 && (t = t.documentElement), r = (n = e && 32 & e.__u) ? null : t.__k, t.__k = ge(I, { children: [e] }), i = [], a = [], Ae(t, t.__k, r || le, le, t.namespaceURI, r ? null : t.firstChild ? pe.call(t.childNodes) : null, i, r ? r.__e : t.firstChild, n, a), Ne(i, t.__k, a), t.__k.props.children = null;
}
M = { __e: function(e, t, n, r) {
	for (var i, a, o; t = t.__;) if ((i = t.__c) && !(1 & i.__g)) {
		i.__g |= 4;
		try {
			if ((o = (a = i.constructor) && a.getDerivedStateFromError) && i.setState(a.getDerivedStateFromError(e)), i.componentDidCatch && (i.componentDidCatch(e, r || {}), o = 1), o && 8 & i.__g) return void (i.__g |= 2);
		} catch (t) {
			e = t;
		}
	}
	throw ne = 0, e;
} }, N = 0, _e.prototype.setState = function(e, t) {
	var n = this.__s;
	n && n != this.state || (n = this.__s = me({}, this.state)), typeof e == "function" && (e = e(me({}, n), this.props)), e && (me(n, e), this.__v && (t && this.__k.push(t), xe(this)));
}, _e.prototype.forceUpdate = function(e) {
	this.__v && (this.__g |= 4, e && this.__h.push(e), xe(this));
}, _e.prototype.render = I, P = [], ne = 0, re = function(e, t) {
	return e.__v.__b - t.__v.__b;
}, ie = Symbol(), ae = /(PointerCapture)$|Capture$/i, oe = 0, se = {};
// ui/theme/core/storeKit.js
function ze() {
	let e = /* @__PURE__ */ new Set(), t = 0;
	return {
		notify() {
			t++;
			for (let t of e) t();
		},
		subscribe(t) {
			return e.add(t), () => {
				e.delete(t);
			};
		},
		version: () => t
	};
}
function Be(e = !1) {
	let { notify: t, subscribe: n } = ze(), r = e;
	return {
		get: () => r,
		set: (e) => {
			r !== e && (r = e, t());
		},
		open: () => {
			r || (r = !0, t());
		},
		close: () => {
			r && (r = !1, t());
		},
		toggle: () => {
			r = !r, t();
		},
		subscribe: n
	};
}
function Ve(e) {
	try {
		return localStorage.getItem(e);
	} catch {
		return null;
	}
}
function He(e, t) {
	try {
		localStorage.setItem(e, t);
	} catch {}
}
// ui/theme/core/colormaps.js
var Ue = {
	viridis: {
		family: "Perceptual",
		stops: [
			"#440154",
			"#482878",
			"#3e4989",
			"#31688e",
			"#26828e",
			"#1f9e89",
			"#35b779",
			"#6ece58",
			"#b5de2b",
			"#fde725"
		]
	},
	plasma: {
		family: "Perceptual",
		stops: [
			"#0d0887",
			"#46039f",
			"#7201a8",
			"#9c179e",
			"#bd3786",
			"#d8576b",
			"#ed7953",
			"#fb9f3a",
			"#fdca26",
			"#f0f921"
		]
	},
	inferno: {
		family: "Perceptual",
		stops: [
			"#000004",
			"#1b0c41",
			"#4a0c6b",
			"#781c6d",
			"#a52c60",
			"#cf4446",
			"#ed6925",
			"#fb9b06",
			"#f7d13d",
			"#fcffa4"
		]
	},
	magma: {
		family: "Perceptual",
		stops: [
			"#000004",
			"#180f3d",
			"#440f76",
			"#721f81",
			"#9e2f7f",
			"#cd4071",
			"#f1605d",
			"#fd9668",
			"#feca8d",
			"#fcfdbf"
		]
	},
	cividis: {
		family: "Perceptual",
		stops: [
			"#00224e",
			"#123570",
			"#3b496c",
			"#575d6d",
			"#707173",
			"#8a8779",
			"#a69d75",
			"#c4b56c",
			"#e4cf5b",
			"#fee838"
		]
	},
	turbo: {
		family: "Perceptual",
		stops: [
			"#30123b",
			"#4145ab",
			"#4675ed",
			"#39a2fc",
			"#1bcfd4",
			"#24eca6",
			"#61fc6c",
			"#a4fc3b",
			"#d1e834",
			"#f3c63a",
			"#fe9b2d",
			"#f36315",
			"#d93806",
			"#b11901",
			"#7a0402"
		]
	},
	Blues: {
		family: "Sequential",
		stops: [
			"#f7fbff",
			"#deebf7",
			"#c6dbef",
			"#9ecae1",
			"#6baed6",
			"#4292c6",
			"#2171b5",
			"#08519c",
			"#08306b"
		]
	},
	Greens: {
		family: "Sequential",
		stops: [
			"#f7fcf5",
			"#e5f5e0",
			"#c7e9c0",
			"#a1d99b",
			"#74c476",
			"#41ab5d",
			"#238b45",
			"#006d2c",
			"#00441b"
		]
	},
	Reds: {
		family: "Sequential",
		stops: [
			"#fff5f0",
			"#fee0d2",
			"#fcbba1",
			"#fc9272",
			"#fb6a4a",
			"#ef3b2c",
			"#cb181d",
			"#a50f15",
			"#67000d"
		]
	},
	Oranges: {
		family: "Sequential",
		stops: [
			"#fff5eb",
			"#fee6ce",
			"#fdd0a2",
			"#fdae6b",
			"#fd8d3c",
			"#f16913",
			"#d94801",
			"#a63603",
			"#7f2704"
		]
	},
	Purples: {
		family: "Sequential",
		stops: [
			"#fcfbfd",
			"#efedf5",
			"#dadaeb",
			"#bcbddc",
			"#9e9ac8",
			"#807dba",
			"#6a51a3",
			"#54278f",
			"#3f007d"
		]
	},
	Greys: {
		family: "Sequential",
		stops: [
			"#ffffff",
			"#f0f0f0",
			"#d9d9d9",
			"#bdbdbd",
			"#969696",
			"#737373",
			"#525252",
			"#252525",
			"#000000"
		]
	},
	YlOrRd: {
		family: "Sequential",
		stops: [
			"#ffffcc",
			"#ffeda0",
			"#fed976",
			"#feb24c",
			"#fd8d3c",
			"#fc4e2a",
			"#e31a1c",
			"#bd0026",
			"#800026"
		]
	},
	YlGnBu: {
		family: "Sequential",
		stops: [
			"#ffffd9",
			"#edf8b1",
			"#c7e9b4",
			"#7fcdbb",
			"#41b6c4",
			"#1d91c0",
			"#225ea8",
			"#253494",
			"#081d58"
		]
	},
	coolwarm: {
		family: "Diverging",
		stops: [
			"#3b4cc0",
			"#688aef",
			"#99baff",
			"#c9d8ef",
			"#edd1c2",
			"#f7a789",
			"#e36a53",
			"#b40426"
		]
	},
	RdBu: {
		family: "Diverging",
		stops: [
			"#67001f",
			"#b2182b",
			"#d6604d",
			"#f4a582",
			"#fddbc7",
			"#f7f7f7",
			"#d1e5f0",
			"#92c5de",
			"#4393c3",
			"#2166ac",
			"#053061"
		]
	},
	RdYlBu: {
		family: "Diverging",
		stops: [
			"#a50026",
			"#d73027",
			"#f46d43",
			"#fdae61",
			"#fee090",
			"#ffffbf",
			"#e0f3f8",
			"#abd9e9",
			"#74add1",
			"#4575b4",
			"#313695"
		]
	},
	RdYlGn: {
		family: "Diverging",
		stops: [
			"#a50026",
			"#d73027",
			"#f46d43",
			"#fdae61",
			"#fee08b",
			"#ffffbf",
			"#d9ef8b",
			"#a6d96a",
			"#66bd63",
			"#1a9850",
			"#006837"
		]
	},
	PiYG: {
		family: "Diverging",
		stops: [
			"#8e0152",
			"#c51b7d",
			"#de77ae",
			"#f1b6da",
			"#fde0ef",
			"#f7f7f7",
			"#e6f5d0",
			"#b8e186",
			"#7fbc41",
			"#4d9221",
			"#276419"
		]
	},
	BrBG: {
		family: "Diverging",
		stops: [
			"#543005",
			"#8c510a",
			"#bf812d",
			"#dfc27d",
			"#f6e8c3",
			"#f5f5f5",
			"#c7eae5",
			"#80cdc1",
			"#35978f",
			"#01665e",
			"#003c30"
		]
	},
	Spectral: {
		family: "Diverging",
		stops: [
			"#9e0142",
			"#d53e4f",
			"#f46d43",
			"#fdae61",
			"#fee08b",
			"#ffffbf",
			"#e6f598",
			"#abdda4",
			"#66c2a5",
			"#3288bd",
			"#5e4fa2"
		]
	}
}, We = new Map(Object.keys(Ue).map((e) => [e.toLowerCase(), e]));
Object.entries(Ue).map(([e, t]) => ({
	name: e,
	family: t.family
}));
function Ge(e) {
	let t = e.trim(), n = /_r$/i.test(t), r = We.get((n ? t.slice(0, -2) : t).toLowerCase());
	return r === void 0 ? void 0 : n ? `${r}_r` : r;
}
var Ke = (e) => [
	parseInt(e.slice(1, 3), 16),
	parseInt(e.slice(3, 5), 16),
	parseInt(e.slice(5, 7), 16)
], qe = new Map(Object.entries(Ue).map(([e, t]) => [e, t.stops.map(Ke)]));
function Je(e, t) {
	let n = Ge(e);
	if (!n) return null;
	let r = n.endsWith("_r"), i = qe.get(r ? n.slice(0, -2) : n);
	if (!i) return null;
	let a = Math.max(0, Math.min(1, Number.isFinite(t) ? t : .5)), o = (r ? 1 - a : a) * (i.length - 1), s = Math.min(i.length - 2, Math.floor(o)), c = o - s, l = i[s], u = i[s + 1];
	return [
		l[0] + (u[0] - l[0]) * c,
		l[1] + (u[1] - l[1]) * c,
		l[2] + (u[2] - l[2]) * c
	];
}
// ui/theme/core/palette.js
function Ye(e) {
	let t = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(e.trim());
	return t ? [
		parseInt(t[1], 16),
		parseInt(t[2], 16),
		parseInt(t[3], 16)
	] : null;
}
var L = (e) => typeof e == "string" && /^#[0-9a-fA-F]{6}$/.test(e);
function Xe(e, t, n) {
	e /= 255, t /= 255, n /= 255;
	let r = Math.max(e, t, n), i = r - Math.min(e, t, n), a = r, o = r === 0 ? 0 : i / r, s = 0;
	return i !== 0 && (s = r === e ? (t - n) / i + (t < n ? 6 : 0) : r === t ? (n - e) / i + 2 : (e - t) / i + 4), [
		s * 60,
		o,
		a
	];
}
function Ze(e, t, n) {
	e = (e % 360 + 360) % 360;
	let r = n * t, i = r * (1 - Math.abs(e / 60 % 2 - 1)), a = n - r, [o, s, c] = e < 60 ? [
		r,
		i,
		0
	] : e < 120 ? [
		i,
		r,
		0
	] : e < 180 ? [
		0,
		r,
		i
	] : e < 240 ? [
		0,
		i,
		r
	] : e < 300 ? [
		i,
		0,
		r
	] : [
		r,
		0,
		i
	], l = (e) => Math.round((e + a) * 255).toString(16).padStart(2, "0");
	return `#${l(o)}${l(s)}${l(c)}`;
}
function Qe(e, t) {
	let n = Ye(e);
	return n ? `rgba(${n[0]},${n[1]},${n[2]},${t})` : `rgba(139,124,246,${t})`;
}
var $e = /* @__PURE__ */ new Map();
function et(e) {
	let t = $e.get(e);
	if (t !== void 0) return t;
	let n = nt(e);
	return $e.set(e, n), n;
}
var tt = 3;
function nt(e) {
	return Ye(e) ? 1.05 / (Pn(e) + .05) >= tt ? "#fff" : "#1a1a1a" : "#fff";
}
function rt(e) {
	for (let t of ut) {
		let n = e[t];
		if (n) {
			for (let e of ["dark", "light"]) {
				let t = at(n, e);
				$e.has(t) || $e.set(t, nt(t));
			}
			$e.has(n) || $e.set(n, nt(n));
		}
	}
}
var it = .045;
function at(e, t) {
	if (t !== "light") return e;
	let n = Ye(e);
	if (!n) return e;
	let [r, i, a] = Xe(...n);
	return Ze(r, i, Math.max(0, a - it));
}
function ot(e) {
	let t = Ye(e);
	if (!t) return e;
	let [n, r, i] = Xe(...t);
	return Ze(n, r, Math.max(0, i - .07));
}
var st = .23;
function ct(e) {
	let t = Ye(e);
	if (!t) return e;
	let [n, r, i] = Xe(...t);
	return Ze(n, r, Math.max(0, i - st));
}
var lt = {
	gray: "#8a8f98",
	amber: "#d9742b",
	blue: "#3173e0",
	teal: "#4fc89a",
	purple: "#c05dd1",
	green: "#00b862",
	gold: "#f5b914",
	lime: "#c8e040",
	pink: "#de7cb0",
	sky: "#56b4e9",
	vermilion: "#e0473a",
	violet: "#7b64ed"
}, ut = [
	"gold",
	"green",
	"amber",
	"blue",
	"lime",
	"purple",
	"gray",
	"vermilion",
	"violet",
	"pink",
	"sky",
	"teal"
], dt = .85, ft = .91, pt = -12;
function mt(e, t, n, r) {
	if (!Ye(e)) return e;
	let [i, a, o] = R(e);
	return Rn(i * t, a * n, o + r);
}
function ht(e) {
	let t = Ye(e);
	if (!t) return e;
	let [n, r, i] = Xe(...t);
	return Ze(n, r, i * dt);
}
function gt(e) {
	return mt(e, ft, 1, pt);
}
var _t = [
	{
		var: "--sock-number",
		slot: "gold",
		kind: "scalar"
	},
	{
		var: "--sock-list",
		slot: "gold",
		kind: "array"
	},
	{
		var: "--sock-string",
		slot: "lime",
		kind: "scalar"
	},
	{
		var: "--sock-strlist",
		slot: "lime",
		kind: "array"
	},
	{
		var: "--sock-strtable",
		slot: "lime",
		kind: "matrix"
	},
	{
		var: "--sock-date",
		slot: "pink",
		kind: "scalar"
	},
	{
		var: "--sock-datelist",
		slot: "pink",
		kind: "array"
	},
	{
		var: "--sock-datetable",
		slot: "pink",
		kind: "matrix"
	},
	{
		var: "--sock-complex",
		slot: "sky",
		kind: "scalar"
	},
	{
		var: "--sock-complexlist",
		slot: "sky",
		kind: "array"
	},
	{
		var: "--sock-complextable",
		slot: "sky",
		kind: "matrix"
	},
	{
		var: "--sock-logical",
		slot: "blue",
		kind: "scalar"
	},
	{
		var: "--sock-logicallist",
		slot: "blue",
		kind: "array"
	},
	{
		var: "--sock-logicaltable",
		slot: "blue",
		kind: "matrix"
	},
	{
		var: "--sock-table",
		slot: "gold",
		kind: "matrix"
	},
	{
		var: "--sock-frame",
		slot: "violet",
		kind: "scalar"
	},
	{
		var: "--sock-cube",
		slot: "violet",
		kind: "scalar"
	},
	{
		var: "--sock-lambda",
		slot: "green",
		kind: "scalar"
	},
	{
		var: "--sock-chart",
		slot: "green",
		kind: "scalar"
	},
	{
		var: "--sock-any",
		slot: "gray",
		kind: "scalar"
	}
];
function vt(e) {
	return Object.prototype.hasOwnProperty.call(lt, e);
}
new Map(_t.map((e) => [e.var, e]));
var yt = {
	gray: "#8a8f98",
	amber: "#ba8551",
	blue: "#6991d4",
	teal: "#65a2ac",
	purple: "#a772bb",
	green: "#27a58a",
	gold: "#cba743",
	lime: "#b3c25f",
	pink: "#c988aa",
	sky: "#6faacc",
	vermilion: "#c87a5d",
	violet: "#9479d1"
}, bt = {
	orange: "#e69f00",
	sky: "#56b4e9",
	green: "#009e73",
	yellow: "#f0e442",
	blue: "#0072b2",
	vermilion: "#d55e00",
	purple: "#cc79a7"
}, xt = {
	gray: "#999999",
	gold: bt.orange,
	lime: bt.yellow,
	pink: bt.purple,
	sky: bt.sky,
	vermilion: bt.vermilion,
	violet: bt.blue,
	green: bt.green,
	amber: bt.orange,
	blue: bt.blue,
	teal: bt.sky,
	purple: bt.purple
}, St = {
	yellow: "#b58900",
	orange: "#cb4b16",
	red: "#dc322f",
	magenta: "#d33682",
	violet: "#6c71c4",
	blue: "#268bd2",
	cyan: "#2aa198",
	green: "#859900"
}, Ct = {
	gray: "#93a1a1",
	vermilion: St.red,
	amber: St.orange,
	gold: "#d9a521",
	lime: St.green,
	green: "#5e9e4a",
	teal: St.cyan,
	sky: "#5fa8d8",
	blue: St.blue,
	violet: St.violet,
	purple: "#9156a8",
	pink: St.magenta
}, wt = [.42, .9];
function Tt() {
	let e = ut.map((e) => R(lt[e])[0]), t = Math.min(...e), n = Math.max(...e), [r, i] = wt;
	return Object.fromEntries(ut.map((a, o) => [a, Rn(r + (e[o] - t) / (n - t) * (i - r), 0, 0)]));
}
var Et = Tt(), Dt = ([, e, t]) => [e * Math.cos(t * Math.PI / 180), e * Math.sin(t * Math.PI / 180)];
function Ot(e, t, n) {
	let [r, i] = Dt(e), [a, o] = [r + (t[0] - r) * n, i + (t[1] - i) * n];
	return Rn(e[0], Math.hypot(a, o), Math.atan2(o, a) * 180 / Math.PI);
}
function kt(e, t, n, r) {
	let i = Dt(R(e[t]));
	return Object.fromEntries(ut.map((a) => [a, a === t ? e[a] : Ot(R(e[a]), i, a === "gray" ? r : n)]));
}
var At = .1, jt = .03, Mt = kt({
	gold: "#d99a17",
	amber: "#c4701e",
	lime: "#b8d532",
	green: "#649117",
	pink: "#d5537f",
	vermilion: "#bb4029",
	gray: "#8b8269",
	teal: "#4f9080",
	sky: "#5f9bb5",
	blue: "#4a739f",
	violet: "#7a6bab",
	purple: "#9b5f95"
}, "lime", At, jt), Nt = kt({
	gold: "#e8b84b",
	amber: "#e08a4f",
	lime: "#b9d05a",
	green: "#5fc08a",
	teal: "#4fbcb4",
	sky: "#7fc6e8",
	blue: "#4f8fd0",
	violet: "#8a8fe0",
	purple: "#b18ede",
	pink: "#e58fa8",
	vermilion: "#e2604f",
	gray: "#9aa8bd"
}, "blue", At, jt), Pt = .35, Ft = .175, It = 45, Lt = 1 / 3, Rt = 80, zt = 3, Bt = Pn("#ffff00");
function Vt(e, t) {
	let [n, r, i] = R(e), [a, o, s] = R(t), c = i * Math.PI / 180, l = s * Math.PI / 180;
	return Math.hypot(n - a, r * Math.cos(c) - o * Math.cos(l), r * Math.sin(c) - o * Math.sin(l));
}
function Ht(e, t, n) {
	if (Pn(Ze(e, t, n)) >= Ft) return Ze(e, t, n);
	let r = 0, i = t;
	for (let t = 0; t < 20; t++) {
		let t = (r + i) / 2;
		Pn(Ze(e, t, n)) >= Ft ? r = t : i = t;
	}
	return Ze(e, r, n);
}
function Ut() {
	let e = (e) => Xe(...Ye(lt[e])), t = [...new Set(_t.map((e) => e.slot))], n = 1e400;
	for (let e of t) for (let r of t) e < r && (n = Math.min(n, Vt(lt[e], lt[r])));
	let r = ut.filter((e) => e !== "gray").sort((t, n) => e(t)[0] - e(n)[0]), i = r.map((t, n) => {
		let [i, a, o] = e(t), s = (e(r[(n + 1) % r.length])[0] - i + 360) % 360 * Lt, c = (i - e(r[(n - 1 + r.length) % r.length])[0] + 360) % 360 * Lt, l = It * (1 - Pn(Ze(i, 1, 1)) / Bt);
		return {
			slot: t,
			h: i,
			sat: 1 - (1 - a) * Pt,
			value: 1 - (1 - o) * Pt,
			from: -Math.min(l, c),
			to: Math.min(l, s),
			reach: l
		};
	}).sort((e, t) => t.reach - e.reach), a = { gray: lt.gray };
	for (let e of i) a[e.slot] = Ht(e.h, e.sat, e.value);
	for (let e = 0; e < zt; e++) for (let e of i) {
		let t = ut.filter((t) => t !== e.slot).map((e) => a[e]), r = (e) => Math.min(...t.map((t) => Vt(e, t))), i = null, o = -1, s = a[e.slot], c = -1;
		for (let t = 0; t <= Rt; t++) {
			let a = Ht(e.h + e.from + (e.to - e.from) * t / Rt, e.sat, e.value), l = r(a);
			l >= n && Pn(a) > o && (i = a, o = Pn(a)), l > c && (s = a, c = l);
		}
		a[e.slot] = i ?? s;
	}
	return a;
}
var Wt = Ut(), Gt = .4, Kt = .92, qt = .8, Jt = .65, Yt = .1, Xt = .03, Zt = (e) => {
	let [t, n, r] = Je("plasma", e), i = (e) => Math.round(e).toString(16).padStart(2, "0");
	return R(`#${i(t)}${i(n)}${i(r)}`);
};
function Qt() {
	let e = Dt(Zt(Gt)), t = {};
	for (let n of ut) {
		let [r, i, a] = R(lt[n]);
		t[n] = Ot([
			r,
			i * Jt,
			a
		], e, n === "gray" ? Xt : Yt);
	}
	return t;
}
var $t = Qt(), en = {
	Default: { ...lt },
	Muted: yt,
	"Colorblind-safe": xt,
	Solarized: Ct,
	Equinox: Et,
	Orchard: Mt,
	Blueprint: Nt,
	Neon: Wt,
	"Dawn and Dusk": $t
}, tn = Object.keys(en);
`${wt[0]}${wt[1]}`, At * 100, At * 100, At * 100, At * 100, Pt * 100, Pt * 100, Object.fromEntries(ut.map((e) => {
	if (e === "gray") return [e, lt.gray];
	let [t, n, r] = Xe(...Ye(lt[e]));
	return [e, Ht(t, 1 - (1 - n) * Pt, 1 - (1 - r) * Pt)];
})), Jt * 100, Yt * 100, Jt * 100, Object.fromEntries(ut.map((e) => {
	let [t, n, r] = R(lt[e]);
	return [e, Rn(t, n * Jt, r)];
})), Yt * 100;
var nn = [
	{
		var: "--app-bg",
		key: "appBg"
	},
	{
		var: "--canvas-bg",
		key: "canvasBg"
	},
	{
		var: "--canvas-dot",
		key: "canvasDot"
	},
	{
		var: "--surface",
		key: "surface"
	},
	{
		var: "--surface-sunken",
		key: "surfaceSunken"
	},
	{
		var: "--surface-raised",
		key: "surfaceRaised"
	},
	{
		var: "--border",
		key: "border"
	},
	{
		var: "--border-strong",
		key: "borderStrong"
	},
	{
		var: "--border-subtle",
		key: "borderSubtle"
	},
	{
		var: "--text",
		key: "text"
	},
	{
		var: "--text-bright",
		key: "textBright"
	},
	{
		var: "--text-dim",
		key: "textDim"
	},
	{
		var: "--text-muted",
		key: "textMuted"
	}
], rn = nn.map((e) => e.key), an = {
	dark: {
		appBg: "#141414",
		canvasBg: "#0b0b0b",
		canvasDot: "#2a2a2a",
		surface: "#1e1e1e",
		surfaceSunken: "#141414",
		surfaceRaised: "#262626",
		border: "#2d2d2d",
		borderStrong: "#3a3a3a",
		borderSubtle: "#2a2a2a",
		text: "#e8e8e8",
		textBright: "#f3f4f5",
		textDim: "#9aa0a6",
		textMuted: "#80868e"
	},
	light: {
		appBg: "#f4f5f7",
		canvasBg: "#eef1f5",
		canvasDot: "#d3d9e1",
		surface: "#fbfcfd",
		surfaceSunken: "#ffffff",
		surfaceRaised: "#eef1f5",
		border: "#ccd2da",
		borderStrong: "#b2bac4",
		borderSubtle: "#dfe3e9",
		text: "#1b1e23",
		textBright: "#0d0f12",
		textDim: "#5b636b",
		textMuted: "#6a717b"
	}
}, on = {
	dark: {
		appBg: "#17160c",
		canvasBg: "#111007",
		canvasDot: "#363320",
		surface: "#1f1d12",
		surfaceSunken: "#17160c",
		surfaceRaised: "#2a2718",
		border: "#363320",
		borderStrong: "#4c472c",
		borderSubtle: "#2b2818",
		text: "#f0ead8",
		textBright: "#fdf8ea",
		textDim: "#aaa287",
		textMuted: "#857d63"
	},
	light: {
		appBg: "#ede7d7",
		canvasBg: "#f4efe3",
		canvasDot: "#e2dac6",
		surface: "#fffdf7",
		surfaceSunken: "#ffffff",
		surfaceRaised: "#ede7d7",
		border: "#cdc3a7",
		borderStrong: "#b8ab87",
		borderSubtle: "#e2dac6",
		text: "#2b2517",
		textBright: "#191308",
		textDim: "#6d6450",
		textMuted: "#8b8269"
	}
}, sn = {
	dark: {
		appBg: "#1b1c20",
		canvasBg: "#131417",
		canvasDot: "#303338",
		surface: "#232529",
		surfaceSunken: "#1a1b1f",
		surfaceRaised: "#2b2e33",
		border: "#34373d",
		borderStrong: "#43474e",
		borderSubtle: "#2d3035",
		text: "#dfe1e5",
		textBright: "#f0f1f3",
		textDim: "#a2a7ae",
		textMuted: "#8b9098"
	},
	light: {
		appBg: "#f1f2f5",
		canvasBg: "#eceef1",
		canvasDot: "#d6dae0",
		surface: "#fafbfc",
		surfaceSunken: "#ffffff",
		surfaceRaised: "#eceef1",
		border: "#cdd2d9",
		borderStrong: "#b3b9c2",
		borderSubtle: "#dfe2e7",
		text: "#24272c",
		textBright: "#14161a",
		textDim: "#5d626a",
		textMuted: "#6b7079"
	}
}, cn = {
	dark: {
		appBg: "#131313",
		canvasBg: "#080808",
		canvasDot: "#2e2e2e",
		surface: "#1c1c1c",
		surfaceSunken: "#121212",
		surfaceRaised: "#292929",
		border: "#333333",
		borderStrong: "#4a4a4a",
		borderSubtle: "#272727",
		text: "#f2f2f2",
		textBright: "#ffffff",
		textDim: "#ababab",
		textMuted: "#949494"
	},
	light: {
		appBg: "#f0f0f0",
		canvasBg: "#e8e8e8",
		canvasDot: "#cfcfcf",
		surface: "#fcfcfc",
		surfaceSunken: "#ffffff",
		surfaceRaised: "#ebebeb",
		border: "#c2c2c2",
		borderStrong: "#a0a0a0",
		borderSubtle: "#dadada",
		text: "#121212",
		textBright: "#000000",
		textDim: "#4d4d4d",
		textMuted: "#5e5e5e"
	}
}, ln = {
	b03: "#002b36",
	b02: "#073642",
	b01: "#586e75",
	b00: "#657b83",
	b0: "#839496",
	b1: "#93a1a1",
	b2: "#eee8d5",
	b3: "#fdf6e3"
}, un = {
	dark: {
		appBg: "#03303b",
		canvasBg: ln.b03,
		canvasDot: ln.b02,
		surface: ln.b02,
		surfaceSunken: "#03303b",
		surfaceRaised: "#113d48",
		border: "#234a54",
		borderStrong: "#34555e",
		borderSubtle: "#17414c",
		text: ln.b1,
		textBright: ln.b2,
		textDim: ln.b0,
		textMuted: ln.b00
	},
	light: {
		appBg: "#e7e2d1",
		canvasBg: ln.b2,
		canvasDot: "#dad4bf",
		surface: ln.b3,
		surfaceSunken: "#fffcf0",
		surfaceRaised: ln.b2,
		border: "#d1d1c4",
		borderStrong: "#c1c5bb",
		borderSubtle: "#dedbcc",
		text: ln.b01,
		textBright: ln.b02,
		textDim: ln.b00,
		textMuted: ln.b0
	}
}, dn = {
	dark: {
		appBg: "#141414",
		canvasBg: "#0b0b0b",
		canvasDot: "#2a2a2a",
		surface: "#1e1e1e",
		surfaceSunken: "#141414",
		surfaceRaised: "#262626",
		border: "#2d2d2d",
		borderStrong: "#3a3a3a",
		borderSubtle: "#272727",
		text: "#e8e8e8",
		textBright: "#f4f4f4",
		textDim: "#a0a0a0",
		textMuted: "#878787"
	},
	light: {
		appBg: "#f4f4f4",
		canvasBg: "#ededed",
		canvasDot: "#d5d5d5",
		surface: "#fbfbfb",
		surfaceSunken: "#ffffff",
		surfaceRaised: "#ededed",
		border: "#d0d0d0",
		borderStrong: "#b6b6b6",
		borderSubtle: "#e2e2e2",
		text: "#1e1e1e",
		textBright: "#0f0f0f",
		textDim: "#616161",
		textMuted: "#6f6f6f"
	}
}, fn = {
	dark: {
		appBg: "#10273f",
		canvasBg: "#0a1e34",
		canvasDot: "#1e3f60",
		surface: "#16304b",
		surfaceSunken: "#102843",
		surfaceRaised: "#1e3d5c",
		border: "#274a6d",
		borderStrong: "#375f85",
		borderSubtle: "#1f4062",
		text: "#e3ecf5",
		textBright: "#ffffff",
		textDim: "#a7bdd4",
		textMuted: "#8ba4bf"
	},
	light: {
		appBg: "#eff2f6",
		canvasBg: "#e8edf3",
		canvasDot: "#c3d2e2",
		surface: "#fbfcfe",
		surfaceSunken: "#ffffff",
		surfaceRaised: "#e6ecf3",
		border: "#c2ced8",
		borderStrong: "#a4b4c6",
		borderSubtle: "#dae1ea",
		text: "#16283c",
		textBright: "#0a1826",
		textDim: "#4e6379",
		textMuted: "#5d7288"
	}
}, pn = [
	"appBg",
	"canvasBg",
	"surface",
	"surfaceSunken",
	"surfaceRaised"
], mn = [
	"border",
	"borderStrong",
	"borderSubtle"
], hn = [
	"text",
	"textBright",
	"textDim",
	"textMuted"
];
function gn(e, t, n, r) {
	let i = { ...e };
	for (let n of pn) i[n] = Wn(e[n], t, r);
	for (let t of mn) i[t] = Wn(e[t], n, r / 2);
	for (let t of hn) i[t] = Wn(e[t], n, r);
	return i;
}
var _n = {
	dark: gn(an.dark, "#000000", "#ffffff", .5),
	light: gn(an.light, "#ffffff", "#000000", .5)
}, vn = .3, yn = {
	dark: gn(dn.dark, "#000000", "#ffffff", vn),
	light: gn(dn.light, "#ffffff", "#000000", vn)
}, bn = {
	dark: .03,
	light: .016
}, xn = .025, Sn = .06;
function Cn(e, t, n, r, i) {
	let a = { ...e };
	for (let o of rn) {
		let s = hn.includes(o);
		a[o] = Rn(R(e[o])[0] + (s ? 0 : r), s ? xn : i, s ? n : t);
	}
	return a;
}
var wn = {
	dark: Cn(an.dark, Zt(Gt)[2], Zt(Kt)[2], Sn, bn.dark),
	light: Cn(an.light, Zt(qt)[2], Zt(Gt)[2], 0, bn.light)
}, Tn = {
	dark: .1,
	light: .05
}, En = (e, t) => {
	let [n, r] = [Pn(e), Pn(t)].sort((e, t) => t - e);
	return (n + .05) / (r + .05);
};
function Dn(e, t) {
	let { canvasBg: n, canvasDot: r, surface: i } = e;
	if (!L(n) || !L(r) || !L(i)) return e;
	let [a, o, s] = R(n), c = R(i)[0] - Tn[t];
	if (a <= c) return e;
	let l = t === "dark" ? c / a : 1, u = Rn(c, o * l, s), [d, f, p] = R(r), m = En(r, n), h = d > a, g = c, _ = +!!h;
	for (let e = 0; e < 22; e++) {
		let e = (g + _) / 2;
		En(Rn(e, f * l, p), u) >= m ? _ = e : g = e;
	}
	return {
		...e,
		canvasBg: u,
		canvasDot: Rn(_, f * l, p)
	};
}
var On = (e) => ({
	dark: Dn(e.dark, "dark"),
	light: Dn(e.light, "light")
}), kn = {
	dark: {},
	light: {}
}, An = {
	Default: kn,
	Muted: sn,
	"Colorblind-safe": cn,
	Solarized: On(un),
	Equinox: yn,
	Orchard: On(on),
	Blueprint: On(fn),
	Neon: _n,
	"Dawn and Dusk": On(wn)
}, jn = {
	Orchard: "green",
	Blueprint: "blue"
}, Mn = {
	Orchard: { light: {
		center: 85,
		flat: 10,
		fall: 50,
		floor: .45
	} },
	Blueprint: { dark: {
		center: 250,
		flat: 100,
		fall: 60,
		floor: .4
	} }
};
function Nn(e, t) {
	let n = Math.abs(((t - e.center) % 360 + 540) % 360 - 180), r = Math.min(1, Math.max(0, (n - e.flat) / e.fall));
	return e.floor + (1 - e.floor) * (1 + Math.cos(Math.PI * r)) / 2;
}
function Pn(e) {
	let t = Ye(e);
	if (!t) return 0;
	let n = t.map((e) => {
		let t = e / 255;
		return t <= .03928 ? t / 12.92 : ((t + .055) / 1.055) ** 2.4;
	});
	return .2126 * n[0] + .7152 * n[1] + .0722 * n[2];
}
function Fn(e) {
	return e <= .04045 ? e / 12.92 : ((e + .055) / 1.055) ** 2.4;
}
function In(e) {
	return e <= .0031308 ? e * 12.92 : 1.055 * e ** (1 / 2.4) - .055;
}
function R(e) {
	let t = Ye(e);
	if (!t) return [
		0,
		0,
		0
	];
	let [n, r, i] = t.map((e) => Fn(e / 255)), a = Math.cbrt(.4122214708 * n + .5363325363 * r + .0514459929 * i), o = Math.cbrt(.2119034982 * n + .6806995451 * r + .1073969566 * i), s = Math.cbrt(.0883024619 * n + .2817188376 * r + .6299787005 * i), c = .2104542553 * a + .793617785 * o - .0040720468 * s, l = 1.9779984951 * a - 2.428592205 * o + .4505937099 * s, u = .0259040371 * a + .7827717662 * o - .808675766 * s;
	return [
		c,
		Math.hypot(l, u),
		Math.atan2(u, l) * 180 / Math.PI
	];
}
function Ln(e, t, n) {
	let r = t * Math.cos(n * Math.PI / 180), i = t * Math.sin(n * Math.PI / 180), a = (e + .3963377774 * r + .2158037573 * i) ** 3, o = (e - .1055613458 * r - .0638541728 * i) ** 3, s = (e - .0894841775 * r - 1.291485548 * i) ** 3;
	return [
		4.0767416621 * a - 3.3077115913 * o + .2309699292 * s,
		-1.2684380046 * a + 2.6097574011 * o - .3413193965 * s,
		-.0041960863 * a - .7034186147 * o + 1.707614701 * s
	];
}
function Rn(e, t, n) {
	let r = Ln(e, t, n);
	if (r.some((e) => e < -1e-4 || e > 1.0001)) {
		let i = 0, a = t;
		for (let t = 0; t < 16; t++) {
			let t = (i + a) / 2;
			Ln(e, t, n).some((e) => e < -1e-4 || e > 1.0001) ? a = t : i = t;
		}
		r = Ln(e, i, n);
	}
	return `#${r.map((e) => Math.round(Math.min(1, Math.max(0, In(e))) * 255).toString(16).padStart(2, "0")).join("")}`;
}
var zn = .05;
function Bn(e, t, n = 1) {
	let [, r, i] = R(e), a = r * n, o = Pn(e), s = 0, c = 1;
	for (let e = 0; e < 22; e++) {
		let e = (s + c) / 2;
		Pn(Rn(e, a, i + t)) < o ? s = e : c = e;
	}
	return Rn((s + c) / 2, a, i + t);
}
function Vn(e, t, n, r) {
	if (!Ye(t) || !Ye(n)) return e;
	let [, i, a] = R(n);
	if (i < zn) return e;
	let o = ((a - R(t)[2]) % 360 + 360) % 360, s = L(e.surfaceRaised) ? R(e.surfaceRaised)[2] : 0, c = r ? Nn(r, s + o) / Nn(r, s) : 1;
	return (o < .5 || o > 359.5) && Math.abs(c - 1) < 1e-6 ? e : Hn(e, o, c);
}
function Hn(e, t, n) {
	let r = {};
	for (let i of rn) {
		let a = e[i];
		L(a) && (r[i] = Bn(a, t, n));
	}
	return r;
}
var Un = [
	"--overlay-border",
	"--btn-hover",
	"--gauge-track",
	"--cable-selected",
	"--wordmark-color",
	"--shadow-card",
	"--shadow-pop",
	"--dock-shadow",
	"--overlay-shadow"
];
function Wn(e, t, n) {
	let r = Ye(e), i = Ye(t);
	if (!r || !i) return e;
	let a = (e) => Math.round(r[e] + (i[e] - r[e]) * n).toString(16).padStart(2, "0");
	return `#${a(0)}${a(1)}${a(2)}`;
}
function Gn(e, t) {
	let n = {};
	for (let { var: t, key: r } of nn) {
		let i = e[r];
		L(i) && (n[t] = i);
	}
	let { surface: r, surfaceSunken: i, borderStrong: a, text: o, textBright: s, textMuted: c } = e;
	return !L(r) || !L(o) || (L(a) && (n["--overlay-border"] = Wn(a, o, .08)), L(i) && (n["--btn-hover"] = Wn(i, o, .08)), L(a) && L(c) && (n["--gauge-track"] = Wn(a, c, .35)), n["--cable-selected"] = t === "dark" && L(s) ? s : o, t === "light" && (n["--wordmark-color"] = o, n["--shadow-card"] = `0 1px 2px ${Qe(o, .1)}`, n["--shadow-pop"] = `0 4px 14px ${Qe(o, .07)}`, n["--dock-shadow"] = `-4px 0 14px ${Qe(o, .07)}`, n["--overlay-shadow"] = `0 4px 14px ${Qe(o, .1)}, 0 1px 4px ${Qe(o, .06)}`)), n;
}
var Kn = "solenoid.palette", qn = "solenoid.palette.custom", Jn = "solenoid.palette.custom.chrome", Yn = "Default", Xn = { ...lt }, Zn = {
	dark: { ...an.dark },
	light: { ...an.light }
}, Qn = null, $n = {}, er = { ...lt }, tr = kn;
function nr(e) {
	return e === "Custom" ? Xn : en[e] ?? en.Default;
}
function rr(e) {
	return e === "Custom" ? Zn : An[e] ?? kn;
}
var ir = null, ar = {};
({ ...lt });
var { notify: or, subscribe: sr, version: cr } = ze(), { notify: lr, subscribe: ur, version: dr } = ze();
function fr() {
	er = {
		...Qn ? en[Qn] ?? en.Default : nr(Yn),
		...$n
	}, tr = Qn ? An[Qn] ?? kn : rr(Yn), rt(er);
}
function pr() {
	({
		...nr(ir ?? Qn ?? Yn),
		...ar
	});
}
function mr() {
	He(Kn, Yn);
}
function hr() {
	He(qn, JSON.stringify(Xn)), He(Jn, JSON.stringify(Zn));
}
function gr(e, t) {
	let n = { ...e };
	for (let e of rn) L(t?.[e]) && (n[e] = t[e]);
	return n;
}
function _r(e) {
	let t = An[e] ?? kn;
	return {
		dark: gr(an.dark, t.dark),
		light: gr(an.light, t.light)
	};
}
function vr() {
	hr(), Yn === "Custom" && !Qn && (fr(), pr(), or(), lr());
}
var yr = {
	subscribe: sr,
	version: cr,
	names: () => tn,
	activeBase: () => Yn,
	effectiveBase: () => Qn ?? Yn,
	setActiveBase(e) {
		e !== "Custom" && !(e in en) || e === Yn || (Yn = e, fr(), pr(), mr(), or(), lr());
	},
	chrome: () => ({
		dark: { ...tr.dark },
		light: { ...tr.light }
	}),
	chromeHomeHex() {
		let e = Qn ?? Yn;
		if (e === "Custom") return null;
		let t = jn[e];
		return t ? en[e][t] : null;
	},
	chromeBand(e) {
		let t = Qn ?? Yn;
		return t === "Custom" ? void 0 : Mn[t]?.[e];
	},
	customMap: () => ({ ...Xn }),
	customChrome: () => ({
		dark: { ...Zn.dark },
		light: { ...Zn.light }
	}),
	setCustomSlot(e, t) {
		vt(e) && L(t) && Xn[e] !== t && (Xn = {
			...Xn,
			[e]: t
		}, vr());
	},
	loadCustomTemplate(e) {
		e in en && (Xn = { ...en[e] }, Zn = _r(e), vr());
	},
	setCustomMap(e, t) {
		let n = { ...Xn };
		for (let t of ut) L(e[t]) && (n[t] = e[t]);
		Xn = n, t && (Zn = {
			dark: gr(Zn.dark, t.dark),
			light: gr(Zn.light, t.light)
		}), vr();
	},
	setDocPalette(e) {
		if (Qn = e?.base && e.base in en ? e.base : null, $n = {}, e?.overrides) for (let [t, n] of Object.entries(e.overrides)) vt(t) && L(n) && ($n[t] = n);
		fr(), pr(), or(), lr();
	},
	docPalette() {
		let e = Object.keys($n).length > 0;
		if (!Qn && !e) return;
		let t = {};
		return Qn && (t.base = Qn), e && (t.overrides = { ...$n }), t;
	}
}, br = Be();
function xr() {
	try {
		let e = Ve(qn);
		if (e) {
			let t = JSON.parse(e), n = { ...lt };
			for (let e of ut) L(t?.[e]) && (n[e] = t[e]);
			Xn = n;
		}
	} catch {}
	try {
		let e = Ve(Jn);
		if (e) {
			let t = JSON.parse(e);
			Zn = {
				dark: gr(an.dark, t?.dark),
				light: gr(an.light, t?.light)
			};
		}
	} catch {}
	let e = Ve(Kn);
	(e === "Custom" || e && e in en) && (Yn = e), fr(), or();
}
var Sr = "neutral-white", Cr = "neutral-dark", wr = Object.assign(Object.create(null), {
	[Sr]: "#f3f4f6",
	[Cr]: "#3a3d42"
}), Tr = [
	Sr,
	"gray",
	Cr
], Er = {
	[Sr]: "text",
	gray: "textMuted",
	[Cr]: "borderStrong"
}, Dr = .05, Or = {
	[Sr]: [.85, 1],
	gray: [.45, .8],
	[Cr]: [.2, .55]
};
function kr(e) {
	let t = e === "gray" ? er.gray : wr[e], n = tr.dark, r = n[Er[e]], i = Or[e];
	if (L(r) && i) {
		let e = R(r)[0];
		if (e >= i[0] && e <= i[1]) return r;
	}
	let a = n.appBg;
	if (!L(a) || !t) return t ?? er.gray;
	let [, o, s] = R(a);
	return Rn(R(t)[0], Math.min(o, Dr), s);
}
function Ar(e) {
	return e === "gray" ? kr("gray") : Nr(e);
}
function jr(e) {
	return e === "neutral-white" || e === "neutral-dark";
}
function Mr(e) {
	let t = Tr.indexOf(e);
	return t === -1 ? "gray" : Tr[(t + 1) % Tr.length];
}
function Nr(e) {
	return jr(e) ? kr(e) : (vt(e) ? er[e] : void 0) ?? er.gray;
}
// ui/theme/core/themeVars.js
var Pr = [...nn.map((e) => e.var), ...Un];
function Fr(e, t) {
	let n = {}, r = Ar(e);
	n["--accent"] = r, n["--accent-soft"] = Qe(r, .14), n["--accent-mid"] = Qe(r, .4), n["--accent-ink"] = et(r);
	for (let { var: e, slot: r, kind: i } of _t) {
		let a = at(Nr(r), t), o = i === "array" ? ht(a) : i === "matrix" ? gt(a) : a;
		n[e] = o, n[`${e}-ring`] = ct(o);
	}
	n["--sol-error"] = at(Nr("vermilion"), t), n["--sol-ok"] = at(Nr("green"), t), n["--sol-warn"] = at(Nr("gold"), t), n["--art-sun"] = at(Nr("gold"), t), n["--art-rain"] = at(Nr("sky"), t), n["--lasso-enclose"] = at(Nr("sky"), t), n["--lasso-touch"] = at(Nr("gold"), t);
	let i = yr.chromeHomeHex(), a = yr.chrome()[t], o = Gn(i ? Vn(a, i, r, yr.chromeBand(t)) : a, t);
	for (let e of Pr) n[e] = o[e] || null;
	return n;
}
// ui/theme/core/nativeAccent.js
var Ir = null;
function Lr(e) {
	try {
		Ir?.(e);
	} catch {}
}
// ui/theme/core/appTheme.js
var Rr = "solenoid.theme", zr = "gold", Br = "dark", { notify: Vr, subscribe: Hr, version: Ur } = ze();
function Wr() {
	if (typeof document > "u") return;
	let e = document.documentElement, t = Ar(zr);
	for (let [t, n] of Object.entries(Fr(zr, Br))) n === null ? e.style.removeProperty(t) : e.style.setProperty(t, n);
	e.setAttribute("data-theme", Br), e.style.colorScheme = Br;
	let n = document.querySelector("meta[name=\"theme-color\"]");
	n || (n = document.createElement("meta"), n.setAttribute("name", "theme-color"), document.head.appendChild(n)), n.setAttribute("content", t), Lr(t);
}
function Gr() {
	try {
		localStorage.setItem(Rr, JSON.stringify({
			accent: zr,
			mode: Br
		}));
	} catch {}
}
var z = {
	getAccent: () => zr,
	getMode: () => Br,
	version: Ur,
	setAccent(e) {
		e !== zr && (zr = e, Wr(), Gr(), Vr());
	},
	setMode(e) {
		e !== Br && (Br = e, Wr(), Gr(), Vr());
	},
	toggleMode() {
		this.setMode(Br === "dark" ? "light" : "dark");
	},
	subscribe: Hr
};
yr.subscribe(() => {
	Wr(), Vr();
});
function Kr() {
	xr();
	try {
		let e = localStorage.getItem(Rr);
		if (e) {
			let t = JSON.parse(e);
			typeof t.accent == "string" && (zr = t.accent), (t.mode === "dark" || t.mode === "light") && (Br = t.mode);
		}
	} catch {}
	Wr();
}
// ui/theme/controls.js
var qr = {
	paintbrush: "<svg viewBox=\"0 0 24 24\" width=\"14\" height=\"14\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M18.37 2.63 14 7l-1.59-1.59a2 2 0 0 0-2.82 0L8 7l9 9 1.59-1.59a2 2 0 0 0 0-2.82L17 10l4.37-4.37a2.12 2.12 0 1 0-3-3Z\"/><path d=\"M9 8c-2 3-4 3.5-7 4l8 10c2-1 6-5 6-7\"/><path d=\"M14.5 17.5 4.5 15\"/></svg>",
	moon: "<svg viewBox=\"0 0 16 16\" width=\"14\" height=\"14\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M13 9.5A5.5 5.5 0 0 1 6.5 3a5.5 5.5 0 1 0 6.5 6.5Z\"/></svg>",
	sun: "<svg viewBox=\"0 0 16 16\" width=\"14\" height=\"14\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.2\" stroke-linecap=\"round\" aria-hidden=\"true\"><circle cx=\"8\" cy=\"8\" r=\"3.2\"/><path d=\"M8 1v1.6M8 13.4V15M1 8h1.6M13.4 8H15M3 3l1.1 1.1M11.9 11.9 13 13M13 3l-1.1 1.1M4.1 11.9 3 13\"/></svg>",
	caret: "<svg class=\"solenoid-settings__select-caret\" width=\"14\" height=\"14\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"m6 9 6 6 6-6\"/></svg>",
	close: "<svg viewBox=\"0 0 24 24\" width=\"14\" height=\"14\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\" style=\"display:block\" aria-hidden=\"true\"><path d=\"M6 6 L18 18 M18 6 L6 18\"/></svg>",
	settings: "<svg viewBox=\"0 0 24 24\" width=\"14\" height=\"14\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"3\"/><path d=\"M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z\"/></svg>"
}, Jr = [
	{
		slot: "gold",
		label: "Number"
	},
	{
		slot: "lime",
		label: "Text"
	},
	{
		slot: "pink",
		label: "Date"
	},
	{
		slot: "sky",
		label: "Complex"
	},
	{
		slot: "purple",
		label: "Logical"
	},
	{
		slot: "violet",
		label: "Frame and Cube"
	},
	{
		slot: "green",
		label: "Lambda and Chart"
	},
	{
		slot: "amber",
		label: "Input"
	},
	{
		slot: "blue",
		label: "Math"
	},
	{
		slot: "teal",
		label: "Convert"
	},
	{
		slot: "vermilion",
		label: "Error"
	},
	{
		slot: "gray",
		label: "Any"
	}
], Yr = [
	{
		key: "canvasBg",
		label: "Canvas"
	},
	{
		key: "canvasDot",
		label: "Dots"
	},
	{
		key: "appBg",
		label: "Window"
	},
	{
		key: "surface",
		label: "Card"
	},
	{
		key: "surfaceSunken",
		label: "Field"
	},
	{
		key: "surfaceRaised",
		label: "Hover fill"
	},
	{
		key: "border",
		label: "Border"
	},
	{
		key: "borderStrong",
		label: "Border, strong"
	},
	{
		key: "borderSubtle",
		label: "Border, subtle"
	},
	{
		key: "text",
		label: "Text"
	},
	{
		key: "textBright",
		label: "Text, bright"
	},
	{
		key: "textDim",
		label: "Text, dim"
	},
	{
		key: "textMuted",
		label: "Text, muted"
	}
], Xr = (e) => String(e ?? "").replace(/[&<>"']/g, (e) => ({
	"&": "&amp;",
	"<": "&lt;",
	">": "&gt;",
	"\"": "&quot;",
	"'": "&#39;"
})[e]);
function B(e, t = {}, ...n) {
	let r = document.createElement(e);
	for (let [e, n] of Object.entries(t)) n != null && n !== !1 && (e === "class" ? r.className = n : e === "html" ? r.innerHTML = n : r.setAttribute(e, n === !0 ? "" : n));
	for (let e of n.flat()) e != null && e !== !1 && r.append(e instanceof Node ? e : document.createTextNode(String(e)));
	return r;
}
function Zr(e, t) {
	return `<svg width="16" height="16" viewBox="-1 -1 18 18" style="overflow:visible;display:block" aria-hidden="true"><circle cx="8" cy="8" r="8" fill="${Xr(e)}"/>${t ? "<circle cx=\"8\" cy=\"8\" r=\"8.6\" fill=\"none\" stroke=\"var(--text)\" stroke-width=\"1.8\"/>" : ""}</svg>`;
}
function Qr(e, t) {
	return `<svg width="16" height="16" viewBox="-1 -1 18 18" style="overflow:visible;display:block" aria-hidden="true"><defs><clipPath id="${t}"><circle cx="8" cy="8" r="8"/></clipPath></defs><g clip-path="url(#${t})"><rect x="0" y="0" width="16" height="16" fill="${Xr(kr("gray"))}"/><polygon points="0,0 12.5,0 0,12.5" fill="${Xr(kr(Sr))}"/><polygon points="16,3.5 16,16 3.5,16" fill="${Xr(kr(Cr))}"/></g><circle cx="8" cy="8" r="8" fill="none" stroke="var(--border)" stroke-width="1"/>${e ? "<circle cx=\"8\" cy=\"8\" r=\"8.6\" fill=\"none\" stroke=\"var(--text)\" stroke-width=\"1.8\"/>" : ""}</svg>`;
}
var $r = 0;
function ei({ value: e, onPick: t, colors: n = ut, className: r = "" } = {}) {
	let i = B("div", { class: `solenoid-swatchgrid${r ? ` ${r}` : ""}` }), a = `sol-neutral-${++$r}`, o = e;
	function s() {
		let e = o === "gray" || jr(o ?? "");
		i.innerHTML = n.map((t) => {
			let n = t === "gray", r = n ? "Neutral: cycles white / gray / dark." : t, i = n ? e : t === o;
			return `<button type="button" class="solenoid-swatchgrid__opt" data-slot="${Xr(t)}" title="${Xr(r)}" aria-label="${Xr(r)}" aria-pressed="${i}">${n ? Qr(e, a) : Zr(Nr(t), i)}</button>`;
		}).join("");
	}
	return i.addEventListener("click", (e) => {
		let n = e.target.closest("[data-slot]");
		n && t?.(n.dataset.slot === "gray" ? Mr(o) : n.dataset.slot);
	}), s(), {
		el: i,
		set(e) {
			e !== o && (o = e, s());
		},
		destroy: yr.subscribe(s)
	};
}
function ti({ title: e, label: t = e, icon: n, onClick: r, className: i = "" }) {
	let a = B("button", {
		type: "button",
		class: `solenoid-apptools__btn${i ? ` ${i}` : ""}`,
		title: e,
		"aria-label": t,
		html: n
	});
	return r && a.addEventListener("click", r), a;
}
function ni({ buttons: e = [] } = {}) {
	let t = B("div", { class: "solenoid-apptools" }), n = B("div", { class: "solenoid-apptools__pill" }), r = B("button", {
		type: "button",
		class: "solenoid-apptools__btn solenoid-apptools__paint",
		title: "Accent color",
		"aria-label": "Accent color",
		"aria-expanded": "false",
		html: qr.paintbrush
	}), i = B("span", { class: "solenoid-apptools__paint-dot" });
	r.append(i);
	let a = B("button", {
		type: "button",
		class: "solenoid-apptools__btn solenoid-apptools__theme",
		"aria-label": "Toggle light and dark theme"
	});
	n.append(r, a), t.append(n, ...e);
	let o = null, s = null, c = null;
	function l() {
		s = ei({
			value: z.getAccent(),
			onPick: (e) => z.setAccent(e)
		}), c = B("button", {
			type: "button",
			class: "solenoid-apptools__palette-theme"
		}), c.addEventListener("click", () => z.toggleMode()), o = B("div", { class: "solenoid-apptools__palette" }, s.el, c), n.insertBefore(o, a), r.setAttribute("aria-expanded", "true"), p();
	}
	function u() {
		o && (s.destroy(), o.remove(), o = s = c = null, r.setAttribute("aria-expanded", "false"));
	}
	r.addEventListener("click", () => o ? u() : l()), a.addEventListener("click", () => z.toggleMode());
	let d = (e) => {
		o && !r.contains(e.target) && !o.contains(e.target) && u();
	}, f = (e) => {
		o && e.key === "Escape" && u();
	};
	document.addEventListener("pointerdown", d, !0), document.addEventListener("keydown", f);
	function p() {
		let e = z.getMode();
		i.style.background = Ar(z.getAccent()), a.title = e === "dark" ? "Switch to light theme" : "Switch to dark theme", a.innerHTML = e === "dark" ? qr.moon : qr.sun, s && s.set(z.getAccent()), c && (c.innerHTML = `${e === "dark" ? qr.moon : qr.sun}<span>${e === "dark" ? "Light mode" : "Dark mode"}</span>`);
	}
	let m = z.subscribe(p);
	return p(), {
		el: t,
		close: u,
		destroy() {
			u(), m(), document.removeEventListener("pointerdown", d, !0), document.removeEventListener("keydown", f);
		}
	};
}
function ri({ label: e, panelClass: t = "", onClose: n }) {
	let r = document.activeElement, i = B("div", { class: "sol-kit-layer" }), a = B("div", { class: "solenoid-settings" }), o = B("div", {
		class: `solenoid-settings__panel${t ? ` ${t}` : ""}`,
		role: "dialog",
		"aria-modal": "true",
		"aria-label": e,
		tabindex: "-1"
	});
	return a.append(o), i.append(a), a.addEventListener("pointerdown", (e) => {
		e.target === a && n();
	}), i.addEventListener("keydown", (e) => {
		if (e.key === "Escape") e.stopPropagation(), n();
		else if (e.key === "Tab") {
			let t = [...o.querySelectorAll("button, select, input, [href], [tabindex]:not([tabindex=\"-1\"])")].filter((e) => !e.disabled && e.offsetParent);
			if (!t.length) return;
			let n = t[0], r = t[t.length - 1];
			e.shiftKey && document.activeElement === n ? (e.preventDefault(), r.focus()) : !e.shiftKey && document.activeElement === r && (e.preventDefault(), n.focus());
		}
	}), document.body.append(i), {
		layer: i,
		panel: o,
		header: (e) => {
			let t = B("button", {
				type: "button",
				class: "solenoid-settings__close",
				"aria-label": "Close",
				html: qr.close
			});
			return t.addEventListener("click", n), B("div", { class: "solenoid-settings__header" }, B("span", { class: "solenoid-settings__title" }, e), t);
		},
		remove() {
			i.remove(), r && document.contains(r) && r.focus?.();
		}
	};
}
function ii({ label: e, help: t, get: n, set: r }) {
	let i = B("span", { class: "solenoid-settings__knob" }), a = B("button", {
		type: "button",
		class: "solenoid-settings__switch",
		role: "switch",
		"aria-label": e
	}, i), o = B("div", { class: "solenoid-settings__row" }, B("span", { class: "solenoid-settings__row-text" }, B("span", { class: "solenoid-settings__row-label" }, e), t ? B("span", { class: "solenoid-settings__row-help" }, t) : null), a), s = () => {
		let e = !!n();
		a.classList.toggle("solenoid-settings__switch--on", e), a.setAttribute("aria-checked", String(e));
	};
	return o.addEventListener("click", async () => {
		await r(!n()), s();
	}), s(), o;
}
function ai() {
	let e = B("select", {
		class: "solenoid-settings__select",
		"aria-label": "Color palette"
	}, ...yr.names().map((e) => B("option", { value: e }, e)), B("option", { value: "Custom" }, "Custom"));
	e.addEventListener("change", () => yr.setActiveBase(e.value));
	let t = B("button", {
		type: "button",
		class: "solenoid-settings__palette-edit"
	}, "Edit custom…");
	t.addEventListener("click", () => br.open());
	let n = ei({
		value: z.getAccent(),
		onPick: (e) => z.setAccent(e)
	}), r = B("span", { class: "solenoid-settings__select-wrap" }, e);
	r.insertAdjacentHTML("beforeend", qr.caret);
	let i = B("div", { class: "solenoid-settings__section" }, B("div", { class: "solenoid-settings__section-title" }, "Appearance"), B("div", { class: "solenoid-settings__row solenoid-settings__row--palette" }, B("span", { class: "solenoid-settings__row-text" }, B("span", { class: "solenoid-settings__row-label" }, "Color palette")), B("div", { class: "solenoid-settings__palette-control" }, B("div", { class: "solenoid-settings__palette-row" }, r, t), n.el))), a = () => {
		e.value = yr.activeBase(), n.set(z.getAccent());
	}, o = [yr.subscribe(a), z.subscribe(a)];
	return a(), {
		el: i,
		destroy: () => [n.destroy, ...o].forEach((e) => e())
	};
}
var oi = null;
function si({ title: e = "Settings", sections: t = [] } = {}) {
	if (oi) return oi.close;
	let n = ai(), r = () => {
		oi &&= (n.destroy(), oi.m.remove(), null);
	}, i = ri({
		label: e,
		onClose: r
	}), a = B("div", { class: "solenoid-settings__body" }, n.el);
	for (let e of t) a.append(B("div", { class: "solenoid-settings__section" }, B("div", { class: "solenoid-settings__section-title" }, e.title), ...e.rows));
	return i.panel.append(i.header(e), a), oi = {
		m: i,
		close: r
	}, i.panel.querySelector("select")?.focus(), r;
}
var ci = Jr, li = null;
function ui() {
	if (li) return;
	let e = yr.customMap(), t = yr.customChrome(), n = () => br.close(), r = ri({
		label: "Custom palette",
		panelClass: "sol-pal-panel",
		onClose: n
	}), i = B("div", { class: "sol-pal-editor__slots" }), a = B("span", { class: "sol-pal-editor__group-label" }), o = B("div", { class: "sol-pal-editor__chrome-slots" }), s = B("div", { class: "sol-pal-editor__template-btns" }), c = B("div", { class: "sol-pal-editor__preview" }), l = (e, t, n) => {
		let r = B("input", {
			type: "color",
			class: "sol-pal-editor__well",
			value: e
		});
		return r.addEventListener("input", () => n(r.value)), B("label", { class: "sol-pal-editor__slot" }, r, B("span", { class: "sol-pal-editor__slot-label" }, t));
	};
	function u() {
		let n = z.getMode();
		i.replaceChildren(...ci.map(({ slot: t, label: n }) => l(e[t], n, (n) => {
			e = {
				...e,
				[t]: n
			}, d();
		}))), a.textContent = `Chrome, ${n} theme`, o.replaceChildren(...Yr.map(({ key: e, label: r }) => l(t[n][e] ?? an[n][e], r, (r) => {
			t = {
				...t,
				[n]: {
					...t[n],
					[e]: r
				}
			}, d();
		})));
	}
	for (let n of yr.names()) {
		let r = B("button", {
			type: "button",
			class: "sol-pal-editor__template-btn"
		}, n);
		r.addEventListener("click", () => {
			let r = An[n];
			e = { ...en[n] }, t = {
				dark: {
					...an.dark,
					...r.dark
				},
				light: {
					...an.light,
					...r.light
				}
			}, u(), d();
		}), s.append(r);
	}
	function d() {
		let n = z.getMode(), r = at(e.gold, n), i = at(e.blue, n), a = at(e.pink, n), o = B("div", { class: "sol-pal-sample" });
		for (let [e, r] of Object.entries(Gn(t[n], n))) o.style.setProperty(e, r);
		o.innerHTML = `
      <div class="sol-kit-group" style="--gc:${r};--gc-dark:${ot(e.gold)};--gc-ink:${et(r)};--gc-wash:${Qe(r, n === "light" ? .12 : .14)}">
        <div class="sol-kit-group__head">Group</div>
        <div class="sol-kit-group__body">
          <div class="sol-kit-card" style="--na:${i};--na-dark:${ot(e.blue)}">
            <div class="sol-kit-card__head"><span class="sol-kit-card__title">Math</span><span class="sol-kit-card__hint">Arithmetic</span></div>
            <div class="sol-kit-card__body"><span class="sol-kit-card__value">42</span>
              <svg class="sol-kit-card__socket" viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><circle cx="6" cy="6" r="6" fill="${r}"/><circle cx="6" cy="6" r="5" fill="none" stroke="var(--socket-ring)" stroke-width="2"/></svg>
            </div>
          </div>
        </div>
      </div>
      <div class="sol-kit-note" style="--nc:${a};--nc-wash:${Qe(a, .3)}">
        <div class="sol-kit-note__bar">Note</div>
        <div class="sol-kit-note__body">Lorem ipsum dolor sit amet.</div>
      </div>`, c.replaceChildren(o);
	}
	let f = B("button", {
		type: "button",
		class: "sol-pal-panel__btn"
	}, "Cancel");
	f.addEventListener("click", n);
	let p = B("button", {
		type: "button",
		class: "sol-pal-panel__btn sol-pal-panel__btn--primary"
	}, "Save");
	p.addEventListener("click", () => {
		yr.setCustomMap(e, t), yr.setActiveBase("Custom"), n();
	}), r.panel.append(r.header("Custom palette"), B("div", { class: "solenoid-settings__body sol-pal-panel__body" }, i, B("div", { class: "sol-pal-editor__chrome" }, a, o), B("div", { class: "sol-pal-editor__templates" }, B("span", { class: "sol-pal-editor__templates-label" }, "Load template"), s), c), B("div", { class: "sol-pal-panel__footer" }, f, p)), u(), d();
	let m = z.subscribe(() => {
		u(), d();
	});
	li = { remove() {
		m(), r.remove();
	} }, r.panel.querySelector("input")?.focus();
}
function di() {
	li?.remove(), li = null;
}
function fi(e) {
	let t = e || (() => matchMedia("(pointer: coarse)").matches && /Android|iPhone|iPod|Mobile/i.test(navigator.userAgent) && matchMedia("(orientation: portrait)").matches), n = () => document.documentElement.classList.toggle("is-mobile", !!t());
	addEventListener("resize", n), addEventListener("orientationchange", n), n();
}
function pi(e = z.getMode()) {
	let t = {};
	for (let n of Object.keys(lt)) {
		let r = at(Nr(n), e);
		t[`--slot-${n}`] = r, t[`--slot-${n}-ink`] = et(r);
	}
	return t;
}
function mi() {
	let e = document.documentElement;
	for (let [t, n] of Object.entries(pi())) e.style.setProperty(t, n);
}
var hi = !1;
function gi({ slotRoles: e, isMobile: t } = {}) {
	e && (ci = e), hi || (hi = !0, Kr(), mi(), z.subscribe(mi), fi(t), br.subscribe(() => br.get() ? ui() : di()));
}
// src/ui/lib/dom.js
var _i = {
	bug: "<path d=\"M8 4.2c1.6 0 2.8 1.2 2.8 2.9v3.1c0 1.7-1.3 3.1-2.8 3.1s-2.8-1.4-2.8-3.1V7.1C5.2 5.4 6.4 4.2 8 4.2Z\"/><path d=\"M6.3 4.6 5.2 3M9.7 4.6 10.8 3M5.2 8H3M5.2 11H3.4M10.8 8H13M10.8 11h1.8\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.3\" stroke-linecap=\"round\"/>",
	task: "<rect x=\"3.2\" y=\"3.2\" width=\"9.6\" height=\"9.6\" rx=\"2\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/>",
	done: "<rect x=\"3.2\" y=\"3.2\" width=\"9.6\" height=\"9.6\" rx=\"2\"/><path d=\"m5.6 8.2 1.7 1.7 3.2-3.6\" fill=\"none\" stroke=\"var(--raised)\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>",
	decision: "<path d=\"M8 2.6 13.4 8 8 13.4 2.6 8Z\"/>",
	question: "<circle cx=\"8\" cy=\"8\" r=\"5.6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/><path d=\"M6.4 6.4c.1-.9.8-1.5 1.7-1.5.9 0 1.6.6 1.6 1.4 0 1.3-1.6 1.3-1.6 2.6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.4\" stroke-linecap=\"round\"/><circle cx=\"8.1\" cy=\"11\" r=\".85\"/>",
	check: "<path d=\"m3.5 8.4 2.9 2.9 6-6.6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>",
	cross: "<path d=\"m4.3 4.3 7.4 7.4m0-7.4-7.4 7.4\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\"/>",
	lock: "<rect x=\"3.6\" y=\"7.2\" width=\"8.8\" height=\"6.2\" rx=\"1.6\"/><path d=\"M5.6 7.2V5.6a2.4 2.4 0 0 1 4.8 0v1.6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\"/>",
	eye: "<path d=\"M1.8 8s2.3-4 6.2-4 6.2 4 6.2 4-2.3 4-6.2 4-6.2-4-6.2-4Z\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.4\"/><circle cx=\"8\" cy=\"8\" r=\"1.9\"/>",
	flame: "<path d=\"M8 1.8c.4 2.2 3.8 3.6 3.8 7.2a3.8 3.8 0 0 1-7.6 0c0-1.6.8-2.6 1.6-3.3.1 1.2.7 1.9 1.4 2.1C7 5.9 7.4 3.6 8 1.8Z\"/>",
	send: "<path d=\"M2.6 8 13.4 3 10.6 13 8 9.2Z\"/>",
	play: "<path d=\"M4.6 3.2v9.6L12.8 8Z\"/>",
	pause: "<rect x=\"4\" y=\"3.4\" width=\"2.8\" height=\"9.2\" rx=\".8\"/><rect x=\"9.2\" y=\"3.4\" width=\"2.8\" height=\"9.2\" rx=\".8\"/>",
	search: "<circle cx=\"7\" cy=\"7\" r=\"4.2\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\"/><path d=\"m10.2 10.2 3.4 3.4\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\"/>",
	sun: "<circle cx=\"8\" cy=\"8\" r=\"3\"/><path d=\"M8 1.5v1.6M8 12.9v1.6M1.5 8h1.6M12.9 8h1.6M3.4 3.4l1.1 1.1M11.5 11.5l1.1 1.1M3.4 12.6l1.1-1.1M11.5 4.5l1.1-1.1\" stroke=\"currentColor\" stroke-width=\"1.4\" stroke-linecap=\"round\"/>",
	moon: "<path d=\"M12.8 10.2A5.6 5.6 0 0 1 5.8 3.2a5.6 5.6 0 1 0 7 7Z\"/>",
	close: "<path d=\"m4.5 4.5 7 7m0-7-7 7\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\"/>",
	hand: "<path d=\"M5.4 8.6V4.2a.9.9 0 0 1 1.8 0v3.4-4.6a.9.9 0 0 1 1.8 0v4.6-3.8a.9.9 0 0 1 1.8 0v4.2-2.6a.9.9 0 0 1 1.8 0v3.8c0 2.6-1.8 4.4-4.3 4.4-1.6 0-2.6-.7-3.5-1.9L3.3 9.2a.9.9 0 0 1 1.4-1.1Z\"/>",
	queue: "<path d=\"M3 4.5h10M3 8h10M3 11.5h6\" stroke=\"currentColor\" stroke-width=\"1.6\" stroke-linecap=\"round\"/>",
	live: "<circle cx=\"8\" cy=\"8\" r=\"3.4\"/>",
	run: "<path d=\"M3 4.6 6.4 8 3 11.4M7.8 11.6h5\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>",
	edit: "<path d=\"M3 13l.8-3.2 6.6-6.6 2.4 2.4-6.6 6.6Z\"/>",
	file: "<path d=\"M4.2 2.4h5l2.6 2.6v8.6H4.2Z\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.4\" stroke-linejoin=\"round\"/>",
	note: "<path d=\"M3 3.4h10v7H8.4L5.4 13v-2.6H3Z\"/>",
	reserve: "<path d=\"M8 2.4 13 5v6L8 13.6 3 11V5Z\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M8 13.6V8m0 0 5-3M8 8 3 5\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.2\"/>",
	release: "<path d=\"M8 13V5.4m0 0L5 8.4m3-3 3 3M3.6 3h8.8\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>",
	join: "<circle cx=\"8\" cy=\"5.6\" r=\"2.6\"/><path d=\"M3 13.4c.6-2.6 2.6-4 5-4s4.4 1.4 5 4Z\"/>",
	conflict: "<path d=\"M8 2.2 14.2 13H1.8Z\"/><path d=\"M8 6.4v3.2\" stroke=\"var(--surface)\" stroke-width=\"1.5\" stroke-linecap=\"round\"/><circle cx=\"8\" cy=\"11.2\" r=\".85\" fill=\"var(--surface)\"/>",
	chev: "<path d=\"m4 6 4 4 4-4\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>",
	bell: "<path d=\"M8 2.4a3.6 3.6 0 0 0-3.6 3.6v2.5L3.2 10.8h9.6L11.6 8.5V6A3.6 3.6 0 0 0 8 2.4Z\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.4\" stroke-linejoin=\"round\"/><path d=\"M6.6 12.6a1.4 1.4 0 0 0 2.8 0\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.4\"/>",
	branch: "<circle cx=\"4.6\" cy=\"3.6\" r=\"1.6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.3\"/><circle cx=\"4.6\" cy=\"12.4\" r=\"1.6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.3\"/><circle cx=\"11.4\" cy=\"5.6\" r=\"1.6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.3\"/><path d=\"M4.6 5.2v5.6M11.4 7.2c0 2.6-2.4 3-4.6 3.6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.3\"/>",
	copy: "<rect x=\"5.2\" y=\"5.2\" width=\"8\" height=\"8.6\" rx=\"1.4\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.4\"/><path d=\"M3 10.6V3.8C3 3.2 3.4 2.8 4 2.8h6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.4\"/>",
	up: "<path d=\"m4 10 4-4 4 4\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>",
	inbox: "<path d=\"M2.6 9.4 4.4 3.4h7.2l1.8 6v3.4H2.6Z\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.4\" stroke-linejoin=\"round\"/><path d=\"M2.7 9.4h3.1l.9 1.5h2.6l.9-1.5h3.1\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.4\" stroke-linejoin=\"round\"/>",
	grip: "<circle cx=\"6\" cy=\"4\" r=\"1.2\"/><circle cx=\"10\" cy=\"4\" r=\"1.2\"/><circle cx=\"6\" cy=\"8\" r=\"1.2\"/><circle cx=\"10\" cy=\"8\" r=\"1.2\"/><circle cx=\"6\" cy=\"12\" r=\"1.2\"/><circle cx=\"10\" cy=\"12\" r=\"1.2\"/>",
	tidy: "<rect x=\"2.6\" y=\"2.6\" width=\"4.6\" height=\"4.6\" rx=\"1\"/><rect x=\"8.8\" y=\"2.6\" width=\"4.6\" height=\"4.6\" rx=\"1\"/><rect x=\"2.6\" y=\"8.8\" width=\"4.6\" height=\"4.6\" rx=\"1\"/><rect x=\"8.8\" y=\"8.8\" width=\"4.6\" height=\"4.6\" rx=\"1\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.2\"/>",
	fit: "<path d=\"M2.8 6V3.6c0-.4.4-.8.8-.8H6M10 2.8h2.4c.4 0 .8.4.8.8V6M13.2 10v2.4c0 .4-.4.8-.8.8H10M6 13.2H3.6c-.4 0-.8-.4-.8-.8V10\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\"/>",
	kindClaude: "<g transform=\"scale(0.6667)\"><path d=\"m4.7144 15.9555 4.7174-2.6471.079-.2307-.079-.1275h-.2307l-.7893-.0486-2.6956-.0729-2.3375-.0971-2.2646-.1214-.5707-.1215-.5343-.7042.0546-.3522.4797-.3218.686.0608 1.5179.1032 2.2767.1578 1.6514.0972 2.4468.255h.3886l.0546-.1579-.1336-.0971-.1032-.0972L6.973 9.8356l-2.55-1.6879-1.3356-.9714-.7225-.4918-.3643-.4614-.1578-1.0078.6557-.7225.8803.0607.2246.0607.8925.686 1.9064 1.4754 2.4893 1.8336.3643.3035.1457-.1032.0182-.0728-.164-.2733-1.3539-2.4467-1.445-2.4893-.6435-1.032-.17-.6194c-.0607-.255-.1032-.4674-.1032-.7285L6.287.1335 6.6997 0l.9957.1336.419.3642.6192 1.4147 1.0018 2.2282 1.5543 3.0296.4553.8985.2429.8318.091.255h.1579v-.1457l.1275-1.706.2368-2.0947.2307-2.6957.0789-.7589.3764-.9107.7468-.4918.5828.2793.4797.686-.0668.4433-.2853 1.8517-.5586 2.9021-.3643 1.9429h.2125l.2429-.2429.9835-1.3053 1.6514-2.0643.7286-.8196.85-.9046.5464-.4311h1.0321l.759 1.1293-.34 1.1657-1.0625 1.3478-.8804 1.1414-1.2628 1.7-.7893 1.36.0729.1093.1882-.0183 2.8535-.607 1.5421-.2794 1.8396-.3157.8318.3886.091.3946-.3278.8075-1.967.4857-2.3072.4614-3.4364.8136-.0425.0304.0486.0607 1.5482.1457.6618.0364h1.621l3.0175.2247.7892.522.4736.6376-.079.4857-1.2142.6193-1.6393-.3886-3.825-.9107-1.3113-.3279h-.1822v.1093l1.0929 1.0686 2.0035 1.8092 2.5075 2.3314.1275.5768-.3218.4554-.34-.0486-2.2039-1.6575-.85-.7468-1.9246-1.621h-.1275v.17l.4432.6496 2.3436 3.5214.1214 1.0807-.17.3521-.6071.2125-.6679-.1214-1.3721-1.9246L14.38 17.959l-1.1414-1.9428-.1397.079-.674 7.2552-.3156.3703-.7286.2793-.6071-.4614-.3218-.7468.3218-1.4753.3886-1.9246.3157-1.53.2853-1.9004.17-.6314-.0121-.0425-.1397.0182-1.4328 1.9672-2.1796 2.9446-1.7243 1.8456-.4128.164-.7164-.3704.0667-.6618.4008-.5889 2.386-3.0357 1.4389-1.882.929-1.0868-.0062-.1579h-.0546l-6.3385 4.1164-1.1293.1457-.4857-.4554.0608-.7467.2307-.2429 1.9064-1.3114Z\"/></g>",
	kindCodex: "<path d=\"M8 1.8 13.4 4.9v6.2L8 14.2 2.6 11.1V4.9Z\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><circle cx=\"8\" cy=\"8\" r=\"1.7\"/>",
	kindGemini: "<g transform=\"scale(0.6667)\"><path d=\"M11.04 19.32Q12 21.51 12 24q0-2.49.93-4.68.96-2.19 2.58-3.81t3.81-2.55Q21.51 12 24 12q-2.49 0-4.68-.93a12.3 12.3 0 0 1-3.81-2.58 12.3 12.3 0 0 1-2.58-3.81Q12 2.49 12 0q0 2.49-.96 4.68-.93 2.19-2.55 3.81a12.3 12.3 0 0 1-3.81 2.58Q2.49 12 0 12q2.49 0 4.68.96 2.19.93 3.81 2.55t2.55 3.81\"/></g>",
	kindAider: "<path d=\"M2.6 3.4h8.8v6.2H6.6l-2.6 2.4V9.6H2.6Z\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.4\" stroke-linejoin=\"round\"/><path d=\"M12.8 6.2h.6v6.2H12v2l-2.2-2h-2.3\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.3\" stroke-linejoin=\"round\"/>",
	dots: "<circle cx=\"3.6\" cy=\"8\" r=\"1.4\"/><circle cx=\"8\" cy=\"8\" r=\"1.4\"/><circle cx=\"12.4\" cy=\"8\" r=\"1.4\"/>",
	mail: "<rect x=\"2.4\" y=\"3.8\" width=\"11.2\" height=\"8.4\" rx=\"1.4\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.4\"/><path d=\"m2.8 4.6 5.2 4 5.2-4\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.4\"/>"
};
function V(e) {
	return String(e ?? "").replace(/[&<>"']/g, (e) => ({
		"&": "&amp;",
		"<": "&lt;",
		">": "&gt;",
		"\"": "&quot;",
		"'": "&#39;"
	})[e]);
}
function vi(e, t = "") {
	return `<svg class="ic ${t}" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">${_i[e] || ""}</svg>`;
}
function yi(e) {
	let t = String(e || "?").trim().split(/\s+/);
	return (t.length > 1 ? t[0][0] + t[1][0] : t[0].slice(0, 1)).toUpperCase();
}
function bi(e) {
	if (!e || e.id === "human" || e.kind === "human") return null;
	let t = String(e.kind || "").toLowerCase();
	return /claude/.test(t) ? "kindClaude" : /codex/.test(t) ? "kindCodex" : /gemini/.test(t) ? "kindGemini" : /aider/.test(t) ? "kindAider" : t === "worktree" ? "branch" : "run";
}
function xi(e, t, n) {
	return typeof e == "string" ? /^[a-z]{2,16}$/.test(e) ? `var(--slot-${e}${t})` : /^#[0-9a-f]{3,8}$/i.test(e) ? t ? "#1a1a1a" : e : n : n;
}
function H(t, n) {
	return n === e ? "var(--human)" : xi(t?.agents?.[n]?.color, "", "var(--text-muted)");
}
function Si(t, n) {
	return n === e ? "var(--slot-gray-ink)" : xi(t?.agents?.[n]?.color, "-ink", "#1a1a1a");
}
function Ci() {
	return parseFloat(getComputedStyle(document.documentElement).fontSize) / 16 || 1;
}
function wi(e, t, n) {
	let r = e.getPropertyValue(t).trim(), i = parseFloat(r);
	return Number.isFinite(i) ? r.endsWith("rem") ? i * parseFloat(getComputedStyle(document.documentElement).fontSize) : i : n * Ci();
}
function Ti(e, t) {
	try {
		let n = localStorage.getItem(e);
		return n === null ? t : JSON.parse(n);
	} catch {
		return t;
	}
}
function Ei(e, t) {
	try {
		localStorage.setItem(e, JSON.stringify(t));
	} catch {}
}
function Di(e) {
	let t = Math.max(0, Math.floor(e / 1e3));
	if (t < 60) return `${t}s`;
	let n = Math.floor(t / 60);
	if (n < 60) return `${n}m`;
	let r = Math.floor(n / 60);
	return r < 10 ? `${r}h ${String(n % 60).padStart(2, "0")}m` : r < 48 ? `${r}h` : `${Math.floor(r / 24)}d`;
}
function Oi(e) {
	let t = Math.max(0, Math.floor(e / 1e3)), n = Math.floor(t / 3600), r = Math.floor(t % 3600 / 60), i = String(t % 60).padStart(2, "0");
	return n ? `${n}:${String(r).padStart(2, "0")}:${i}` : `${r}:${i}`;
}
function ki(e) {
	return setInterval(() => {
		let t = e();
		for (let e of document.querySelectorAll(".timer[data-since]")) {
			let n = t - Number(e.dataset.since), r = "watch" in e.dataset ? Oi(n) : Di(n);
			e.textContent !== r && (e.textContent = r);
			let i = Number(e.dataset.over || 0), a = Number(e.dataset.warn || 0);
			e.classList.toggle("over", !!i && n >= i), e.classList.toggle("late", !!a && n >= a && !(i && n >= i));
		}
	}, 1e3);
}
var Ai = {
	search: 10,
	drawer: 20,
	popover: 30,
	menu: 40
}, ji = [], Mi = !1;
function Ni(e, t, n) {
	let r = {
		rank: e,
		isOpen: t,
		close: n
	};
	return ji.push(r), Mi || (Mi = !0, window.addEventListener("keydown", (e) => {
		if (e.key !== "Escape" || e.isComposing || e.defaultPrevented) return;
		let t = e.target, n = ji.filter((e) => e.isOpen()).sort((e, t) => t.rank - e.rank)[0];
		if (t instanceof HTMLInputElement && [
			"text",
			"search",
			""
		].includes(t.type) && t.value) t.value = "", t.dispatchEvent(new Event("input", { bubbles: !0 }));
		else if (n) n.close();
		else return;
		e.preventDefault(), e.stopImmediatePropagation();
	}, !0)), () => {
		let e = ji.indexOf(r);
		e >= 0 && ji.splice(e, 1);
	};
}
function Pi(e) {
	let t = String(e || "").split("/");
	return t.length <= 2 ? t.join("/") : t.slice(-2).join("/");
}
function Fi(e) {
	return String(e || "").replace(/(?:\/[\w.@+-]+){3,}/g, (e) => e.split("/").slice(-2).join("/"));
}
var Ii = null, Li = 0;
function Ri(e) {
	Ii = e;
}
function U(e, t = "info", { action: n } = {}) {
	let r = ++Li;
	return Ii ? Ii({
		id: r,
		text: String(e ?? ""),
		kind: t,
		action: n
	}) : () => {};
}
function zi(e, t = "Copied.") {
	let n = () => U(t), r = () => U(e);
	try {
		navigator.clipboard?.writeText ? navigator.clipboard.writeText(e).then(n, r) : r();
	} catch {
		r();
	}
}
// src/ui/lib/favicon.js
var Bi = 64;
function Vi() {
	let e = document.getElementById("favicon");
	if (!e) return;
	let t = document.createElement("canvas");
	t.width = t.height = Bi;
	let n = t.getContext("2d"), r = "", i = () => {
		let i = getComputedStyle(document.documentElement).getPropertyValue("--accent").trim();
		if (!i || i === r) return;
		r = i, n.clearRect(0, 0, Bi, Bi), n.fillStyle = i, n.textAlign = "center", n.textBaseline = "alphabetic";
		let a = 46;
		for (n.font = `900 ${a}px Allo, system-ui, sans-serif`; a > 20 && n.measureText("[Q]").width > 62;) n.font = `900 ${--a}px Allo, system-ui, sans-serif`;
		n.fillText("[Q]", Bi / 2, Bi / 2 + a * .36), e.href = t.toDataURL("image/png");
	};
	document.fonts.load("900 46px Allo").then(() => {
		r = "", i();
	}, i), new MutationObserver(i).observe(document.documentElement, {
		attributes: !0,
		attributeFilter: [
			"style",
			"class",
			"data-theme"
		]
	}), i();
}
// node_modules/preact/hooks/dist/hooks.mjs
var Hi, W, Ui, Wi, Gi = Object.is, Ki = 0, qi = [], Ji = [], G = M, Yi = G.__b, Xi = G.__r, Zi = G.diffed, Qi = G.__c, $i = G.unmount, ea = G.__;
function ta(e, t) {
	G.__h && G.__h(W, e, Ki || t), Ki = 0;
	var n = W.__H || (W.__H = {
		__: [],
		__h: []
	});
	return e >= n.__.length && n.__.push({}), n.__[e];
}
function K(e) {
	return Ki = 1, na(fa, e);
}
function na(e, t, n) {
	var r = ta(Hi++, 2);
	if (r.t = e, !r.__c && (r.__ = [n ? n(t) : fa(void 0, t), function(e) {
		var t = (r.__N || r.__)[0], n = r.t(t, e);
		Gi(t, n) || (r.__N = [n, r.__[1]], r.__c.setState({}));
	}], r.__c = W, !W.__f)) {
		W.__f = !0;
		var i = W.shouldComponentUpdate;
		W.shouldComponentUpdate = function(e, t, n) {
			var r = this.__H;
			if (!r) return !0;
			var a = !1, o = this.props != e;
			if (r.__.some(function(e) {
				e.__N && (a = !0, Gi(e.__[0], e.__N[0]) || (o = !0));
			}), i) {
				var s = i.call(this, e, t, n);
				return a ? s || o : s;
			}
			return !a || o;
		};
	}
	return r.__;
}
function q(e, t) {
	var n = ta(Hi++, 3);
	!G.__s && da(n.__H, t) && (n.__P = !0, n.__ = e, n.u = t, W.__H.__h.push(n));
}
function ra(e, t) {
	var n = ta(Hi++, 4);
	!G.__s && da(n.__H, t) && (n.__P = !1, n.__ = e, n.u = t, W.__h.push(n));
}
function J(e) {
	return Ki = 5, ia(function() {
		return { current: e };
	}, []);
}
function ia(e, t) {
	var n = ta(Hi++, 7);
	return da(n.__H, t) && (n.__ = e(), n.__H = t), n.__;
}
function aa() {
	var e;
	do {
		for (; e = Ji.shift();) try {
			la(e);
		} catch (t) {
			G.__e(t, { __: (e = e.__P) && e.__v });
		}
		for (; e = qi.shift();) {
			var t = e.__H;
			if (e.__P && t) try {
				t.__h.some(la), t.__h.some(ua), t.__h = [];
			} catch (n) {
				t.__h = [], G.__e(n, e.__v);
			}
		}
	} while (Ji.length);
}
G.__b = function(e) {
	W = null, Yi && Yi(e);
}, G.__ = function(e, t) {
	e && t.__k && t.__k.__m && (e.__m = t.__k.__m), ea && ea(e, t);
}, G.__r = function(e) {
	Xi && Xi(e), Hi = 0;
	var t = (W = e.__c).__H;
	t && (Ui == W ? W.__h = [] : (t.__h.some(la), t.__h.some(ua), Hi = 0), t.__h = [], t.__.some(function(e) {
		e.__N && (e.__ = e.__N), e.u = e.__N = void 0;
	})), Ui = W;
}, G.diffed = function(e) {
	Zi && Zi(e);
	var t = e.__c;
	t && t.__H && (t.__H.__h.length && ca(qi.push(t)), t.__H.__.some(function(e) {
		e.u && (e.__H = e.u);
	})), Ui = W = null;
}, G.__c = function(e, t) {
	t.some(function(e) {
		try {
			e.__h.some(la), e.__h = e.__h.filter(function(e) {
				return !e.__ || ua(e);
			});
		} catch (t) {
			e.__h = [function() {
				throw t;
			}];
		}
	}), Qi && Qi(e, t);
}, G.unmount = function(e) {
	$i && $i(e);
	var t, n, r = e.__c;
	r && r.__H && (r.__H.__.some(function(r) {
		try {
			if (r.__P && r.__c) {
				if (n === void 0) {
					for (n = e.__; n && (!n.__c || !n.__c.__P);) n = n.__;
					n &&= n.__c;
				}
				r.__P = n, ca(Ji.push(r));
			} else la(r);
		} catch (e) {
			t = e;
		}
	}), r.__H = void 0, t && G.__e(t, r.__v));
};
var oa = typeof requestAnimationFrame == "function";
function sa(e) {
	var t, n = function() {
		clearTimeout(r), oa && cancelAnimationFrame(t), setTimeout(e);
	}, r = setTimeout(n, 35);
	oa && (t = requestAnimationFrame(n));
}
function ca(e) {
	e != 1 && Wi == G.requestAnimationFrame || ((Wi = G.requestAnimationFrame) || sa)(aa);
}
function la(e) {
	var t = W, n = e.__c;
	typeof n == "function" && (e.__c = void 0, n()), W = t;
}
function ua(e) {
	var t = W;
	e.__c = e.__(), W = t;
}
function da(e, t) {
	return !e || e.length != t.length || t.some(function(t, n) {
		return !Gi(t, e[n]);
	});
}
function fa(e, t) {
	return typeof t == "function" ? t(e) : t;
}
// src/ui/lib/source.js
async function pa({ onBoard: e, onEvents: t, onReset: n, onStatus: r, onWorktrees: i, onVersion: a, onSessions: o }) {
	let s = new URLSearchParams(location.search).get("token"), c = s ? `?token=${encodeURIComponent(s)}` : "";
	return (document.querySelector("meta[name=\"queuebox\"][content=\"server\"]") ? await ma(c, {
		onBoard: e,
		onEvents: t,
		onReset: n,
		onStatus: r,
		onWorktrees: i,
		onVersion: a,
		onSessions: o
	}) : null) || ha({ onStatus: r });
}
async function ma(e, { onBoard: t, onEvents: n, onReset: r, onStatus: i, onWorktrees: a, onVersion: o, onSessions: s }) {
	let c, l, u = null;
	try {
		let t = await fetch(`api/board${e}`, { cache: "no-store" });
		if (!t.ok || !(t.headers.get("content-type") || "").includes("json")) return null;
		c = await t.json();
		let n = await fetch(`api/events${e}`, { cache: "no-store" });
		if (!n.ok || (u = n.headers.get("x-queuebox-offset"), l = await n.json(), !Array.isArray(l))) return null;
	} catch {
		return null;
	}
	let d = new Set(l.map((e) => e.id)), f = /* @__PURE__ */ new Map(), p = (e) => {
		for (let t of e) {
			let e = f.get(t.id);
			e && (f.delete(t.id), e());
		}
	}, m = (e) => {
		let t = e.filter((e) => !d.has(e.id));
		for (let e of t) d.add(e.id);
		t.length && n(t), p(e);
	}, h = (e, t) => {
		try {
			t(JSON.parse(e.data));
		} catch {}
	}, g = new EventSource(`api/stream${e}${u === null ? "" : `${e ? "&" : "?"}from=${encodeURIComponent(u)}`}`);
	return g.addEventListener("hello", () => i("live")), g.addEventListener("events", (e) => h(e, (e) => Array.isArray(e) && m(e))), g.addEventListener("board", (e) => h(e, t)), g.addEventListener("worktrees", (e) => h(e, a)), g.addEventListener("version", (e) => h(e, (e) => o?.(e?.v))), g.addEventListener("sessions", (e) => h(e, (e) => s?.(e))), g.addEventListener("reset", (e) => h(e, (e) => {
		let t = Array.isArray(e?.events) ? e.events : [];
		d.clear();
		for (let e of t) d.add(e.id);
		r(t), p(t);
	})), g.addEventListener("problem", (e) => h(e, (e) => i("problem", e?.message))), g.onerror = () => i("offline"), {
		mode: "live",
		board: c,
		events: l,
		async boardOp(t) {
			let n = await fetch(`api/board${e}`, {
				method: "POST",
				headers: {
					"content-type": "application/json",
					"x-queuebox": "1"
				},
				body: JSON.stringify(t)
			}), r = await n.json().catch(() => ({}));
			if (!n.ok || r.ok === !1) throw Error(r.message || r.error || `The board answered ${n.status}.`);
			return r.board;
		},
		async commit(t) {
			let n = await fetch(`api/commit${e}`, {
				method: "POST",
				headers: {
					"content-type": "application/json",
					"x-queuebox": "1"
				},
				body: JSON.stringify({ events: t })
			}), r = await n.json().catch(() => ({}));
			if (!n.ok) throw Error(r.error || `The board answered ${n.status}.`);
			let i = r.accepted || [], a = i.filter((e) => !d.has(e.id)).map((e) => new Promise((t) => f.set(e.id, t))), o;
			await Promise.race([Promise.all(a), new Promise((e) => o = setTimeout(e, 4e3))]), clearTimeout(o);
			for (let e of i) f.delete(e.id);
			return i;
		}
	};
}
async function ha({ onStatus: e }) {
	let [t, n] = await Promise.all([fetch("board.json", { cache: "no-store" }), fetch("events.json", { cache: "no-store" })]);
	if (!t.ok || !n.ok) throw Error("No board server answered, and there is no snapshot (board.json and events.json, from `qb snapshot`) beside this page.");
	let r = await t.json(), i = await n.json();
	e("snapshot");
	let a = async () => {
		throw Error("This is a snapshot of a session: it shows what happened and changes nothing.");
	};
	return {
		mode: "snapshot",
		board: r,
		events: i,
		boardOp: a,
		commit: a
	};
}
// src/ui/store.js
var ga = 12e5;
function _a(e, t, n, r) {
	let i = e?.blocks?.[n];
	if (!i || i.holder === t && r - (i.since || 0) < ga) return !0;
	for (let e = i.touches.length - 1; e >= 0; e--) {
		let n = i.touches[e];
		if (r - n.ts >= ga) break;
		if (n.agent === t) return !0;
	}
	return Object.values(e.items).some((e) => e.block === n && e.assignee === t && e.status === "doing");
}
function va(e, t) {
	let n = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Map();
	if (!t || !e) return {
		byBlock: n,
		byTree: i
	};
	let a = (t) => [...k(e, { files: [t] }).keys()][0];
	for (let o of t.list || []) {
		let t = k(e, o);
		if (i.set(o.name, t), o.main) continue;
		let s = new Set((o.conflicts || []).map(a));
		for (let [i] of t) {
			n.has(i) || n.set(i, {
				trees: [],
				conflict: null,
				clash: !1,
				clashes: []
			});
			let t = n.get(i), a = D(e, o, i), c = a.length ? a.map((t) => r(e, t)).join(", ") : o.name;
			t.trees.push({
				name: o.name,
				agents: a,
				label: c
			}), s.has(i) && (t.conflict = c);
		}
	}
	let o = (n) => {
		let r = t.list.find((e) => e.name === n);
		return r ? j(e, r) : n;
	};
	for (let e of t.clashes || []) for (let t of new Set(e.files.map(a))) {
		let r = n.get(t);
		r && (r.clash = !0, r.clashes.push({
			a: o(e.a),
			b: o(e.b),
			files: e.files
		}));
	}
	return {
		byBlock: n,
		byTree: i
	};
}
function ya() {
	let e = Ti("queuebox.lens", "work");
	return {
		issues: "work",
		branches: "changes"
	}[e] || e;
}
var ba = /* @__PURE__ */ new Set(), xa = 0, Sa = 0;
function Y() {
	xa++, Sa ||= requestAnimationFrame(() => {
		Sa = 0;
		for (let e of ba) e(xa);
	});
}
function Ca() {
	xa++, Sa &&= (cancelAnimationFrame(Sa), 0);
	for (let e of ba) e(xa);
}
function X() {
	let [, e] = K(xa);
	return q(() => (ba.add(e), () => ba.delete(e)), []), Z;
}
var wa = (e) => `${e.kind}|${e.block || ""}|${e.agent || ""}|${e.ts}`, Ta = new Set(Ti("queuebox.dismissed", [])), Ea = {
	needs: /* @__PURE__ */ new Set(),
	alerts: /* @__PURE__ */ new Set(),
	primed: !1
}, Da = null, Oa = null, ka = !1, Aa = !1, ja = typeof Notification < "u", Ma = () => ja && Notification.permission === "granted" && Ti("queuebox.notify", !1);
async function Na(e) {
	if (!e) return Ei("queuebox.notify", !1);
	let t = Notification.permission;
	if (t === "default") try {
		t = await Notification.requestPermission();
	} catch {
		t = "denied";
	}
	t === "granted" ? Ei("queuebox.notify", !0) : U("Your browser is blocking notifications for this page. Allow them in its site settings to get them.");
}
function Pa(e, t) {
	try {
		new Notification(e, {
			body: t,
			tag: `${e}|${t}`
		});
	} catch {}
}
var Z = {
	board: null,
	events: [],
	live: null,
	view: null,
	viewNow: Date.now(),
	replayTs: null,
	lens: ya(),
	activeOnly: Ti("queuebox.activeOnly", typeof matchMedia == "function" && matchMedia("(max-width: 860px)").matches),
	searchText: "",
	search: null,
	selected: null,
	listOpen: !1,
	mode: "connecting",
	connState: "connecting",
	bootError: null,
	source: null,
	byAgent: /* @__PURE__ */ new Map(),
	worktrees: null,
	wtIndex: {
		byBlock: /* @__PURE__ */ new Map(),
		conflicts: /* @__PURE__ */ new Set(),
		clashes: /* @__PURE__ */ new Map(),
		changes: /* @__PURE__ */ new Map()
	},
	focusWt: null,
	mergeRows: [],
	sessions: {},
	alertList: [],
	alertsOpen: !1,
	away: null,
	idleHidden: !1,
	inboxCount: 0,
	hoveredAgent: null,
	popover: null,
	newItemAnchor: null,
	timelineFolded: Ti("queuebox.tlFolded", !1),
	dnd: null,
	mapApi: null,
	timelineApi: null,
	tethersApi: null,
	toast: U,
	liveNow() {
		return Date.now();
	},
	eventsOf(e) {
		return Z.byAgent.get(e) || [];
	},
	nameOf(e) {
		return o(Z.live, e)?.name || e;
	},
	humanName() {
		return Z.live?.agents?.[e]?.name || "You";
	},
	isAlertDismissed(e) {
		return Ta.has(wa(e));
	},
	alertKey: wa,
	dismissAlert(e) {
		Ta.add(e);
		let t = Date.now() - 864e5;
		Ei("queuebox.dismissed", [...Ta].filter((e) => Number(e.split("|").pop()) > t)), Y();
	},
	toggleAlertsOpen() {
		Z.alertsOpen = !Z.alertsOpen, Y();
	},
	showAway(e) {
		Z.away = { since: e }, Y();
	},
	clearAway() {
		Z.away = null, Y();
	},
	hideIdleCard() {
		Z.idleHidden = !0, Y();
	},
	setHoveredAgent(e) {
		Z.hoveredAgent !== e && (Z.hoveredAgent = e, Z.tethersApi?.draw?.());
	},
	setLens(e) {
		Z.lens = e, Ei("queuebox.lens", e), document.body.dataset.lens = e, Y();
	},
	setActiveOnly(e) {
		Z.activeOnly = !!e, Ei("queuebox.activeOnly", Z.activeOnly), Z.mapApi?.refit?.(), Y();
	},
	setTimelineFolded(e) {
		Z.timelineFolded = !!e, Ei("queuebox.tlFolded", Z.timelineFolded), Z.mapApi?.refit?.(), Y();
	},
	setSearch(e) {
		Z.searchText = e;
		let t = e.trim().toLowerCase();
		if (!t || !Z.board || !Z.live) Z.search = null;
		else if (/[/.]/.test(t) && !/\s/.test(t)) {
			let e = E(Z.live.index, t);
			Z.search = {
				matches: new Set(e ? [e] : []),
				exact: !0,
				path: t
			};
		} else {
			let e = Z.board.blocks.filter((e) => `${e.name} ${e.id} ${(e.keywords || []).join(" ")} ${e.about || ""}`.toLowerCase().includes(t)).map((e) => e.id);
			Z.search = {
				matches: new Set(e),
				exact: e.length === 1
			};
		}
		Y();
	},
	select(e) {
		Z.selected = e || null, Y(), Z.mapApi?.refit?.();
	},
	selectQuiet(e) {
		Z.selected = e || null, Y();
	},
	toggleList() {
		Z.selected ? (Z.selected = null, Z.listOpen = !0) : Z.listOpen = !Z.listOpen, Y(), Z.mapApi?.refit?.();
	},
	closeList() {
		Z.listOpen = !1, Y(), Z.mapApi?.refit?.();
	},
	focus(e) {
		Z.focusWt = e && e !== Z.focusWt ? e : null, Y();
		let t = Z.worktrees?.list.find((e) => e.name === Z.focusWt);
		t?.agents?.length && document.querySelector(`.win[data-win="${CSS.escape(t.agents[0])}"]`)?.scrollIntoView({
			block: "nearest",
			behavior: "smooth"
		});
	},
	focusAgent(e) {
		let t = Z.worktrees?.list.find((t) => t.agents?.includes(e) && !t.main);
		t && Z.focusWt !== t.name && Z.focus(t.name);
		let n = document.querySelector(`.win[data-win="${CSS.escape(e)}"]`);
		n && (n.scrollIntoView({
			block: "nearest",
			behavior: "smooth"
		}), n.classList.add("flash"), setTimeout(() => n.classList.remove("flash"), 900));
	},
	replay(e) {
		Z.replayTs = e, za(), Y();
	},
	openPopover(e) {
		Z.popover && Z.popover.key === e.key ? Z.popover = null : (Z.newItemAnchor = null, Z.popover = e), Ca();
	},
	closePopover(e = !1) {
		let t = Z.popover;
		t && (Z.popover = null, Ca(), e && t.anchor && (t.trackedKey ? document.querySelector(`[data-pop="${CSS.escape(t.trackedKey)}"]`) : t.anchor)?.focus?.());
	},
	openNewItem(e) {
		Z.newItemAnchor ? Z.newItemAnchor = null : (Z.popover = null, Z.newItemAnchor = e || document.getElementById("new-item")), Ca();
	},
	closeNewItem(e = !1) {
		let t = Z.newItemAnchor;
		t && (Z.newItemAnchor = null, Ca(), e && t?.focus?.());
	},
	async commit(e, t) {
		if (Z.replayTs) return U("You’re looking at the past. Go back to Live to change the board."), !1;
		try {
			return await Z.source.commit(e), t && U(t), !0;
		} catch (e) {
			return U(e.message, "error"), !1;
		}
	},
	async boardOp(e, t) {
		try {
			let n = await Z.source.boardOp(e);
			return n && Ua(n, Z.events), t && U(t), !0;
		} catch (e) {
			return U(e.message, "error"), !1;
		}
	},
	async startAgent(e = "") {
		let t = new URLSearchParams(location.search).get("token"), n = t ? `?token=${encodeURIComponent(t)}` : "";
		try {
			let t = await fetch(`api/launch${n}`, {
				method: "POST",
				headers: {
					"content-type": "application/json",
					"x-queuebox": "1"
				},
				body: JSON.stringify({
					op: "start",
					...e ? { prompt: e } : {}
				})
			}), r = await t.json().catch(() => ({}));
			if (!t.ok || r.ok === !1) throw Error(r.message || r.error || `The board answered ${t.status}.`);
			return U(r.message || "Starting an agent…"), !0;
		} catch (e) {
			return U(e.message, "error"), !1;
		}
	},
	async wakeAgent(e) {
		let t = new URLSearchParams(location.search).get("token"), n = t ? `?token=${encodeURIComponent(t)}` : "";
		try {
			let t = await fetch(`api/wake${n}`, {
				method: "POST",
				headers: {
					"content-type": "application/json",
					"x-queuebox": "1"
				},
				body: JSON.stringify({ agent: e })
			}), i = await t.json().catch(() => ({}));
			if (!t.ok || i.ok === !1) throw Error(i.message || i.error || `The board answered ${t.status}.`);
			return U(i.message || `Woke ${r(Z.live, e)}.`), !0;
		} catch (e) {
			return U(e.message, "error"), !1;
		}
	},
	async setFinishing(e, t) {
		if (!e.length) return !1;
		let n = [];
		for (let r of e) n.push({
			type: "agent.finish",
			agent: r,
			on: !!t
		}), n.push({
			type: "msg",
			auto: !0,
			to: r,
			text: t ? "Finish what you are doing right now, commit, and stop. Do not pick up any more work from the queue." : "You can pick up work from the queue again."
		});
		return Z.commit(n, t ? e.length === 1 ? `Asked ${r(Z.live, e[0])} to finish and stop.` : "Asked all agents to finish and stop." : "Resumed.");
	},
	async moveItem(t, n) {
		let i = Z.live;
		if (!i || !t) return !1;
		let a = [], o = t.assignee || null;
		if (n === "queue") return o && (a.push({
			type: "item.update",
			item: t.id,
			assignee: null,
			status: "open"
		}), a.push({
			type: "msg",
			auto: !0,
			to: o,
			text: `Moved ${t.id} (${t.title}) back to the general queue.`
		})), t.queued || a.push({
			type: "block.queue",
			...t.block ? { block: t.block } : {},
			item: t.id
		}), Z.commit(a, `${t.id} is in Up next.`);
		if (o === n) return !0;
		if (a.push({
			type: "item.update",
			item: t.id,
			assignee: n,
			status: t.status === "doing" ? "open" : t.status
		}), t.queued && a.push({
			type: "block.unqueue",
			...t.block ? { block: t.block } : {},
			item: t.id
		}), o && o !== e && a.push({
			type: "msg",
			auto: !0,
			to: o,
			text: `Moved ${t.id} (${t.title}) to ${r(i, n)}.`
		}), t.block) {
			let e = i.blocks[t.block];
			e && e.holder === o && !_a(i, o, t.block, Date.now()) && (a.push({
				type: "block.release",
				agent: o,
				block: t.block,
				outcome: "handoff",
				note: `given to ${r(i, n)}`
			}), a.push({
				type: "block.reserve",
				agent: n,
				block: t.block,
				intent: t.title
			}));
		}
		return a.push({
			type: "msg",
			auto: !0,
			to: n,
			text: `Lined up for you: ${t.id} (${t.title})${t.block ? ` in ${Z.nameOf(t.block)} (${t.block})` : ""}.`
		}), Z.commit(a, `${t.id} is lined up for ${r(i, n)}.`);
	},
	sendItem(e, t, n) {
		if (e) {
			if (e.status === "doing") {
				let i = t === "queue" ? "General Queue" : r(Z.live, t);
				Z.openPopover({
					key: `mv:${e.id}`,
					anchor: n,
					title: `Move ${e.id}?`,
					body: `${r(Z.live, e.assignee)} is working on "${e.title}" right now. Move it to ${i}?`,
					actions: [{
						label: "Move",
						cls: "confirm",
						run: () => Z.moveItem(e, t)
					}]
				});
			} else Z.moveItem(e, t);
		}
	},
	render() {
		Ba(), Y();
	}
};
function Fa(e) {
	let t = Z.worktrees?.list.find((t) => t.name === e);
	return t ? j(Z.live, t) : e;
}
function Ia(e, t, n) {
	let i = Z.worktrees?.list.find((t) => t.name === e), a = (i?.agents || []).filter((e) => !e.startsWith("wt-"));
	return a.length ? Z.commit(a.map((e) => ({
		type: "msg",
		to: e,
		text: t
	})), `${n} ${a.map((e) => r(Z.live, e)).join(" and ")} ${a.length === 1 ? "gets" : "get"} it on the next step.`) : (zi(i ? `cd "${i.path}"` : e, `No agent on the board works in ${e}. Copied its cd command.`), Promise.resolve(!1));
}
Z.act = {
	assign(t, n) {
		let i = Z.live.blocks[t], a = [];
		return i.holder && i.holder !== n && (a.push({
			type: "block.release",
			agent: i.holder,
			block: t,
			outcome: "handoff",
			note: `given to ${r(Z.live, n)}`
		}), i.holder !== e && a.push({
			type: "msg",
			auto: !0,
			to: i.holder,
			text: `Moved ${Z.nameOf(t)} (${t}) to ${r(Z.live, n)}. Stop editing there.`
		})), a.push({
			type: "block.reserve",
			agent: n,
			block: t,
			intent: i.intent || b(Z.live, i.queued)
		}), n !== e && a.push({
			type: "msg",
			auto: !0,
			to: n,
			text: `Assigned to you: ${Z.nameOf(t)} (${t}). \`qb show ${t}\` lists its docs and open items.`
		}), Z.commit(a, n === e ? `${Z.nameOf(t)} is yours now; agents will stay out.` : `${Z.nameOf(t)} is ${r(Z.live, n)}’s now.`);
	},
	release(t) {
		let n = Z.live.blocks[t];
		if (!n?.holder) return Promise.resolve(!1);
		let r = [{
			type: "block.release",
			agent: n.holder,
			block: t,
			outcome: "parked",
			note: `released by ${Z.humanName()}`
		}];
		return n.holder !== e && r.push({
			type: "msg",
			auto: !0,
			to: n.holder,
			text: `Took ${Z.nameOf(t)} (${t}) back. Stop editing there.`
		}), Z.commit(r, `${Z.nameOf(t)} is free for anyone now.`);
	},
	queue(t) {
		let n = Z.live.blocks[t], r = [];
		return n.holder && (r.push({
			type: "block.release",
			agent: n.holder,
			block: t,
			outcome: "parked",
			note: "moved to the queue"
		}), n.holder !== e && r.push({
			type: "msg",
			auto: !0,
			to: n.holder,
			text: `Moved ${Z.nameOf(t)} (${t}) back to the queue. Stop editing there.`
		})), r.push({
			type: "block.queue",
			block: t,
			note: n.intent || ""
		}), Z.commit(r, `${Z.nameOf(t)} is up next; the next free agent picks it up.`);
	},
	unqueue: (e) => Z.commit([{
		type: "block.unqueue",
		block: e
	}], `${Z.nameOf(e)} is off the queue.`),
	queueItem: (e) => Z.commit([{
		type: "block.queue",
		...e.block ? { block: e.block } : {},
		item: e.id
	}], e.block ? `${e.id} is up next, with ${Z.nameOf(e.block)}.` : `${e.id} is up next.`),
	unqueueItem: (e) => Z.commit([{
		type: "block.unqueue",
		...e.block ? { block: e.block } : {},
		item: e.id
	}], `${e.id} is off the queue.`),
	freeze: (e, t) => Z.commit([{
		type: "block.freeze",
		block: e,
		on: t
	}], t ? `Froze ${Z.nameOf(e)}.` : `Unfroze ${Z.nameOf(e)}.`),
	addItem: (e) => Z.commit([{
		type: "item.add",
		item: e
	}], e.block ? `Filed in ${Z.nameOf(e.block)}. Thanks!` : "Filed. Thanks!"),
	queueText: (e) => Z.commit([{
		type: "item.add",
		queue: !0,
		item: {
			kind: "task",
			title: e
		}
	}], "Added to Up next. Whoever picks it up files it in the right block."),
	updateItem: (e, t, n) => Z.commit([{
		type: "item.update",
		item: e,
		...t
	}], n),
	deleteItem: (e) => Z.commit([{
		type: "item.delete",
		item: e
	}], `Deleted ${e}.`),
	answer: (e, t) => Z.commit([{
		type: "item.update",
		item: e,
		answer: t,
		status: "done"
	}], "Answer sent. It reaches the agent on its next step."),
	applySuggestion(e) {
		let { events: t } = w(Z.live, e);
		return t.length ? Z.commit(t, `Applied ${e}.`) : Promise.resolve(!1);
	},
	undoApply(e) {
		let t = Z.live.notes.find((t) => t.id === e), n = T(Z.live, t);
		return n.length ? Z.commit(n, `Undid ${t.applied.suggestion}. It waits for you as a suggestion.`) : Promise.resolve(!1);
	},
	message(e, t) {
		let n = r(Z.live, e), i = x(Z.live, e, Date.now(), Z.sessions);
		return Z.commit([{
			type: "msg",
			to: e,
			text: t
		}], i ? `Sent to ${n}.` : `Message left for ${n}. It reaches ${n} the next time it runs.`);
	},
	mergeReady(e) {
		return e.ahead ? Z.commit([{
			type: "merge.ready",
			worktree: e.name,
			branch: e.branch,
			commit: e.head,
			ahead: e.ahead,
			...e.agents?.length === 1 ? { agent: e.agents[0] } : {}
		}], `${Fa(e.name)} is in the merge queue.`) : (U(e.dirty ? "Nothing committed yet. Commit, then queue it." : `Nothing to merge: no commits ahead of ${Z.worktrees?.base || "the base"}.`), Promise.resolve(!1));
	},
	mergeUnready: (e) => Z.commit([{
		type: "merge.unready",
		worktree: e
	}], `${Fa(e)} is out of the merge queue.`),
	mergeMove(e, t) {
		let n = Object.values(Z.live.merges).filter((t) => t.status === "ready" && t.worktree !== e).sort((e, t) => e.pos - t.pos);
		if (!Z.live.merges[e] || t < 0 || t > n.length) return Promise.resolve(!1);
		let r = n[t - 1]?.pos, i = n[t]?.pos, a = r === void 0 ? (i ?? 0) - 1 : i === void 0 ? r + 1 : (r + i) / 2;
		return Z.commit([{
			type: "merge.order",
			worktree: e,
			pos: a
		}]);
	},
	copyMerge(e) {
		let t = Z.live.merges[e];
		t && zi(te(t, Z.worktrees?.base), "Copied the merge command.");
	},
	askFix(e) {
		return Ia(e, `Your branch can't merge yet: ${(Z.mergeRows.find((t) => t.entry.worktree === e)?.checks.filter((e) => e.level === "danger") || []).map((e) => `${e.text}${e.files ? ` (${e.files.slice(0, 6).join(", ")})` : ""}${e.detail ? ` (${e.detail})` : ""}`).join("; ") || "it has problems"}. Fix it, commit, and \`qb ready\` again.`, "Asked for a fix.");
	},
	askRebase(e) {
		let t = Z.worktrees?.base || "the base";
		return Ia(e, `Your branch is behind ${t}. Rebase onto ${t} (\`git rebase ${t}\`), run the tests, then \`qb ready\` again.`, "Asked for a rebase.");
	}
};
function La(e) {
	let t = /* @__PURE__ */ new Set([
		e.by,
		typeof e.agent == "string" ? e.agent : null,
		e.to && e.to !== "*" ? e.to : null
	]);
	for (let n of t) n && (Z.byAgent.has(n) || Z.byAgent.set(n, []), Z.byAgent.get(n).push(e));
}
function Ra(e) {
	let t = Z.events, n = Da;
	for ((!n || n.board !== Z.board || n.n !== t.length || e < n.ts) && (n = {
		board: Z.board,
		n: t.length,
		i: 0,
		ts: -1e400,
		state: C(Z.board, [])
	}); n.i < t.length && t[n.i].ts <= e;) a(n.state, t[n.i++]);
	return n.ts = e, Da = n, n.state;
}
function za() {
	Z.replayTs ? (Z.view = Ra(Z.replayTs), Z.viewNow = Z.replayTs) : (Da = null, Z.view = Z.live, Z.viewNow = Date.now()), Ba();
}
function Ba() {
	if (Z.view) {
		if (Z.replayTs || (Z.view = Z.live, Z.viewNow = Date.now()), Z.alertList = i(Z.view, Z.viewNow), Z.worktrees) for (let e of Z.worktrees.list) e.agents = O(Z.view, e, Z.viewNow);
		Z.wtIndex = va(Z.view, Z.worktrees), Z.mergeRows = Z.worktrees ? A(Z.view, Z.worktrees, Z.viewNow) : [], Ha();
	}
}
function Va(e) {
	let t = Object.values(Z.live.items).find((t) => t.kind === "question" && t.by === e.id && t.status === "open");
	return t ? t.title : "";
}
function Ha() {
	if (!Z.live || !Z.board) return;
	let t = Date.now(), n = Object.values(Z.live.agents).filter((n) => n.id !== e && !n.leftAt && m(Z.live, n.id, t)), r = Z.replayTs ? n.length : Z.inboxCount || n.length;
	document.title = `${r ? `(${r}) ` : ""}${Z.board.name} QueueBox`;
	let a = i(Z.live, t).filter((e) => e.kind === "trespass" || e.kind === "frozen");
	if (Ea.primed && Ma() && document.hidden) {
		for (let e of n) Ea.needs.has(e.id) || Pa(`${e.name} needs you`, e.doing || Va(e));
		for (let e of a) Ea.alerts.has(`${e.agent}|${e.block}`) || Pa("Conflict", e.text);
	}
	Ea.needs = new Set(n.map((e) => e.id)), Ea.alerts = new Set(a.map((e) => `${e.agent}|${e.block}`)), Ea.primed = !0;
}
function Ua(e, t) {
	Z.board = e, Z.events = t.slice(), Z.byAgent = /* @__PURE__ */ new Map();
	for (let e of Z.events) La(e);
	Z.live = C(e, Z.events), document.title = `${e.name} QueueBox`, za(), Y();
}
function Wa(e, t) {
	if (e > 0 && !v(Z.live).length) {
		U("The queue is clear. Nice work, everyone.");
		let e = document.querySelector(".win.upnext");
		e?.classList.remove("cheer"), e?.offsetWidth, e?.classList.add("cheer");
	}
	for (let e of t) {
		let t = Object.values(Z.live.items).filter((t) => t.block === e && t.kind !== "suggestion" && t.kind !== "note");
		t.length > 1 && t.every((e) => e.status === "done" || e.status === "wontfix") && U(`Every item in ${Z.nameOf(e)} is done.`);
	}
}
function Ga(e) {
	e && (Oa === null || Oa === e ? Oa = e : (Oa = e, ka = !0, qa()));
}
function Ka() {
	let e = document.getElementById("search");
	return [...document.querySelectorAll("input, textarea")].some((t) => t.type !== "checkbox" && t.value.trim() && t !== e) || !!document.querySelector(".popover, .solenoid-settings, .map-menu") || !!Z.dnd?.active;
}
function qa() {
	if (ka) {
		if (Ka()) Aa || (Aa = !0, U("QueueBox was updated. It reloads as soon as your draft is sent.", "info", { action: {
			label: "Reload Now",
			run: () => location.reload()
		} }));
		else {
			try {
				sessionStorage.setItem("queuebox.resume", JSON.stringify({
					selected: Z.selected || null,
					focusWt: Z.focusWt || null,
					search: Z.searchText || ""
				}));
			} catch {}
			location.reload();
		}
	}
}
function Ja() {
	let e = null;
	try {
		e = JSON.parse(sessionStorage.getItem("queuebox.resume") || "null"), sessionStorage.removeItem("queuebox.resume");
	} catch {
		return;
	}
	e && (e.search && Z.setSearch(e.search), e.focusWt && (Z.focusWt = e.focusWt), e.selected && Z.live?.blocks[e.selected] && (Z.selected = e.selected), Y());
}
async function Ya() {
	setInterval(() => {
		Z.view && !Z.replayTs && (Ba(), Y());
	}, 5e3), setInterval(qa, 3e3);
	let e = null;
	document.addEventListener("visibilitychange", () => {
		document.hidden ? e = Date.now() : e && Date.now() - e >= 18e4 && Z.showAway(e);
	});
	try {
		let e = await pa({
			onBoard: (e) => Ua(e, Z.events),
			onReset: (e) => Ua(Z.board, e),
			onEvents: (e) => {
				let t = v(Z.live).length, n = /* @__PURE__ */ new Set();
				for (let t of e) {
					let e = t.type === "block.release" && t.outcome === "landed" && !Z.replayTs && Z.live.blocks[t.block]?.holder ? Z.live.blocks[t.block].holder : null;
					Z.events.push(t), La(t), a(Z.live, t), e && U(`${r(Z.live, e)} landed ${Z.nameOf(t.block)}.`), t.type === "item.update" && t.status === "done" && Z.live.items[t.item]?.block && n.add(Z.live.items[t.item].block);
				}
				Z.replayTs || Wa(e.some((e) => e.type === "block.unqueue") ? 0 : t, n), Ba(), Y();
			},
			onWorktrees: (e) => {
				Z.worktrees = e, Ba(), Y();
			},
			onVersion: Ga,
			onSessions: (e) => {
				Z.sessions = e || {}, Y();
			},
			onStatus: (e, t) => {
				if (e === "problem") return U(t, "error");
				Z.connState = e, Y();
			}
		});
		Z.source = e, Z.mode = e.mode, Z.connState = e.mode, Ua(e.board, e.events), Ja();
	} catch (e) {
		Z.bootError = e.message, Z.connState = "offline", Y();
	}
}
function Xa(e) {
	let t = Z.events.filter((t) => t.ts >= e), n = (e) => t.filter(e).length, r = n((e) => e.type === "block.release" && e.outcome === "landed"), i = n((e) => e.type === "item.add" && e.item?.kind === "bug"), a = n((e) => e.type === "item.add" && e.item?.kind === "question"), o = n((e) => e.type === "test" && !e.ok), s = 0, l = 0;
	for (let e of t) e.type === "touch" && (s += e.add || 0, l += e.del || 0);
	let u = (e, t, n) => `${e} ${e === 1 ? t : n}`, d = [
		r && u(r, "block landed", "blocks landed"),
		(s || l) && `+${s} −${l} lines`,
		i && u(i, "bug filed", "bugs filed"),
		a && u(a, "question", "questions"),
		o && u(o, "failing test run", "failing test runs")
	].filter(Boolean);
	return `Since ${c(e)}: ${d.length ? d.join(", ") : "nothing new"}.`;
}
// src/ui/lib/dnd.js
function Za(n) {
	let r = null, i = null, a = null, o = (e) => Math.hypot(e.clientX - r.x, e.clientY - r.y), s = (e) => {
		let t = e.target.closest(".tile, [data-drag-item]");
		t && e.button === 0 && !e.target.closest("input,button,select,textarea") && (r = {
			id: t.dataset.block,
			item: t.dataset.dragItem || "",
			x: e.clientX,
			y: e.clientY,
			el: t,
			touch: e.pointerType !== "mouse",
			armed: e.pointerType === "mouse",
			dragging: !1
		}, r.touch && (r.timer = setTimeout(() => {
			if (r) {
				r.armed = !0, f(e);
				try {
					navigator.vibrate?.(8);
				} catch {}
			}
		}, 340)));
	}, c = (e) => {
		if (r) {
			if (r.dragging) m(e);
			else {
				if (r.touch && !r.armed && o(e) > 9) return y();
				!r.touch && o(e) > 5 && f(e);
			}
		}
	}, l = (e) => {
		r?.dragging && e.preventDefault();
	}, u = (e) => {
		r && (r.dragging ? g(e) : o(e) < 8 && !r.item && r.id && n.select(r.id), y());
	}, d = () => {
		r && y();
	};
	function f(e) {
		if (n.replayTs) return n.toast("You’re looking at the past. Go back to Live to move blocks."), y();
		if (r.item) {
			let t = n.view?.items?.[r.item];
			return !t || ["done", "wontfix"].includes(t.status) ? y() : p(e);
		}
		let i = n.view?.blocks?.[r.id];
		if (!i || r.id.startsWith("_") && !(r.id === t && i.queued)) return y();
		if (i.frozen) return n.toast("That block is frozen. Unfreeze it in its details, then try again."), y();
		p(e);
	}
	function p(e) {
		if (r.dragging = !0, document.getSelection()?.removeAllRanges(), i = r.el.cloneNode(!0), i.classList.add("ghost"), r.item) {
			let e = r.el.getBoundingClientRect();
			r.grab = {
				x: r.x - e.left,
				y: r.y - e.top
			}, i.style.width = `${e.width}px`, i.style.height = `${e.height}px`;
		}
		i.classList.remove("selected", "dim", "match"), i.removeAttribute("tabindex"), document.body.append(i), r.el.classList.add("dragging"), document.body.classList.add("dragging-tile"), m(e);
	}
	function m(e) {
		i.style.left = `${e.clientX - (r.grab?.x || 0)}px`, i.style.top = `${e.clientY - (r.grab?.y || 0)}px`;
		let t = h(e.clientX, e.clientY);
		(t?.el !== a?.el || t?.before !== a?.before) && (a?.el.classList.remove("drop-ok"), a?.slot?.classList.remove("drop-before"), a = t, a?.el.classList.add("drop-ok"), a?.slot?.classList.add("drop-before"));
	}
	function h(t, n) {
		i.hidden = !0;
		let a = document.elementFromPoint(t, n);
		i.hidden = !1;
		let o = a?.closest("[data-drop]");
		if (!o) return null;
		if (o.dataset.drop === "map" && r.el.closest(".map")) {
			let e = a?.closest(".district[data-district]");
			if (e && !e.dataset.district.startsWith("_")) {
				let t = a.closest(".slot[data-slot]"), n = t && t.dataset.slot !== r.id ? t.dataset.slot : null;
				return {
					kind: "map",
					el: e,
					district: e.dataset.district,
					before: n,
					slot: n ? t : null,
					onSelf: t?.dataset.slot === r.id
				};
			}
		}
		return o.dataset.drop === `agent:${e}` ? null : {
			kind: o.dataset.drop,
			el: o.closest(".win") || o
		};
	}
	function g(i) {
		let a = h(i.clientX, i.clientY);
		if (r.item) return _(a);
		let o = r.id, s = n.view?.blocks?.[o];
		if (a && s) {
			if (a.kind === "map") o === t ? n.act.unqueue(o) : s.holder ? n.act.release(o) : s.queued ? n.act.unqueue(o) : a.district && !a.onSelf && v(o, a.district, a.before);
			else if (a.kind === "queue") (!s.queued || s.holder) && n.act.queue(o);
			else if (a.kind.startsWith("agent:")) {
				let t = a.kind.slice(6);
				t !== e && s.holder !== t && n.act.assign(o, t);
			}
		}
	}
	function _(e) {
		let t = n.live?.items?.[r.item];
		e && t && (e.kind.startsWith("agent:") ? n.sendItem(t, e.kind.slice(6), e.el) : e.kind === "queue" && !t.queued && (t.assignee ? n.act.updateItem(t.id, {
			assignee: null,
			status: "open"
		}) : Promise.resolve(!0)).then((e) => {
			e !== !1 && n.act.queueItem(t);
		}));
	}
	function v(e, t, r) {
		let i = n.board.blocks, a = i.find((t) => t.id === e);
		if (!a) return;
		if (a.district === t) {
			let n = i.filter((e) => e.district === t).map((e) => e.id);
			if (r === (n[n.indexOf(e) + 1] || null)) return;
		}
		let o = n.board.districts.find((e) => e.id === t)?.name || t;
		n.boardOp({
			op: "move",
			block: e,
			district: t,
			...r ? { before: r } : {}
		}, a.district === t ? "" : `Moved ${a.name} to ${o}.`);
	}
	function y() {
		r?.timer && clearTimeout(r.timer), r?.el.classList.remove("dragging"), i?.remove(), i = null, a?.el.classList.remove("drop-ok"), a?.slot?.classList.remove("drop-before"), a = null, document.body.classList.remove("dragging-tile"), r = null;
	}
	return document.addEventListener("pointerdown", s), document.addEventListener("pointermove", c), document.addEventListener("touchmove", l, { passive: !1 }), document.addEventListener("pointerup", u), document.addEventListener("pointercancel", d), {
		get active() {
			return !!r?.dragging;
		},
		destroy() {
			y(), document.removeEventListener("pointerdown", s), document.removeEventListener("pointermove", c), document.removeEventListener("touchmove", l), document.removeEventListener("pointerup", u), document.removeEventListener("pointercancel", d);
		}
	};
}
// node_modules/preact/jsx-runtime/dist/jsxRuntime.mjs
var Qa = Symbol.for("pv"), $a = 0;
Array.isArray;
function Q(e, t, n, r, i, a) {
	t ||= {};
	var o, s, c = t;
	if ("ref" in c && typeof e != "function") for (s in c = {}, t) s == "ref" ? o = t[s] : c[s] = t[s];
	var l = {
		type: e,
		props: c,
		key: n,
		ref: o,
		__k: null,
		__: null,
		__b: 0,
		__e: null,
		__c: null,
		constructor: Qa,
		__v: --$a,
		__i: -1,
		__u: 0
	};
	return (i || a) && (l.__source = i, l.__self = a), M.vnode && M.vnode(l), l;
}
// src/ui/components/Primitives.jsx
function $({ name: e, cls: t = "" }) {
	return /* @__PURE__ */ Q("svg", {
		class: `ic${t ? ` ${t}` : ""}`,
		viewBox: "0 0 16 16",
		fill: "currentColor",
		"aria-hidden": "true",
		dangerouslySetInnerHTML: { __html: _i[e] || "" }
	});
}
function eo({ agent: e }) {
	let t = bi(e);
	return t ? /* @__PURE__ */ Q($, {
		name: t,
		cls: "face"
	}) : /* @__PURE__ */ Q(I, { children: yi(e?.name) });
}
function to({ at: e, watch: t = !1, warn: n = 0, over: r = 0, cls: i = "", now: a = Date.now() }) {
	let o = Number(e) || a, s = a - o;
	return /* @__PURE__ */ Q("span", {
		class: `timer${r && s >= r ? " over" : n && s >= n ? " late" : ""}${i ? ` ${i}` : ""}`,
		"data-since": o,
		"data-watch": t ? "" : void 0,
		"data-warn": n ? Number(n) : void 0,
		"data-over": r ? Number(r) : void 0,
		children: t ? Oi(s) : Di(s)
	});
}
function no({ className: e = "", children: t, ...n }) {
	return /* @__PURE__ */ Q("span", {
		class: "solenoid-settings__select-wrap",
		children: [/* @__PURE__ */ Q("select", {
			class: `solenoid-settings__select${e ? ` ${e}` : ""}`,
			...n,
			children: t
		}), /* @__PURE__ */ Q("svg", {
			class: "solenoid-settings__select-caret",
			width: "14",
			height: "14",
			viewBox: "0 0 24 24",
			fill: "none",
			stroke: "currentColor",
			"stroke-width": "2",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"aria-hidden": "true",
			children: /* @__PURE__ */ Q("path", { d: "m6 9 6 6 6-6" })
		})]
	});
}
// src/ui/components/Alerts.jsx
function ro() {
	let e = X(), t = (e.alertList || []).filter((t) => t.kind !== "question" && !e.isAlertDismissed(t)), n = e.viewNow, r = typeof matchMedia == "function" && matchMedia("(max-width: 860px)").matches ? 2 : 3, i = e.alertsOpen ? t : t.slice(0, r), a = e.away && !e.replayTs ? Xa(e.away.since) : "", o = (t) => {
		t.kind === "stale" && t.agent && e.focusAgent(t.agent), t.block && e.select(t.block);
	};
	return /* @__PURE__ */ Q("div", {
		class: `alerts${e.alertsOpen ? " open" : ""}`,
		id: "alerts",
		"aria-live": "polite",
		children: [
			a && /* @__PURE__ */ Q("div", {
				class: "alert away",
				children: [
					/* @__PURE__ */ Q("i", { class: "dot-muted" }),
					/* @__PURE__ */ Q("span", {
						class: "txt",
						title: a,
						children: a
					}),
					/* @__PURE__ */ Q("button", {
						class: "btn sm",
						type: "button",
						"data-away-replay": !0,
						onClick: () => {
							let t = e.away.since;
							e.clearAway(), e.timelineApi?.playFrom?.(t);
						},
						children: "Replay"
					}),
					/* @__PURE__ */ Q("button", {
						class: "icon-btn",
						type: "button",
						"data-away-close": !0,
						"aria-label": "Dismiss",
						onClick: () => e.clearAway(),
						children: /* @__PURE__ */ Q($, { name: "close" })
					})
				]
			}),
			i.map((t) => {
				let r = e.alertKey(t), i = t.severity === "high" ? "high" : "warn";
				return /* @__PURE__ */ Q("div", {
					class: `alert ${i}`,
					role: "button",
					tabIndex: 0,
					"data-alert-block": t.block || "",
					"data-alert-agent": t.agent || "",
					"data-alert-kind": t.kind,
					onClick: () => o(t),
					onKeyDown: (e) => {
						(e.key === "Enter" || e.key === " ") && (e.preventDefault(), o(t));
					},
					children: [
						/* @__PURE__ */ Q("i", { class: i === "high" ? "dot-danger" : "dot-warn" }),
						/* @__PURE__ */ Q("span", {
							class: "txt",
							title: t.text,
							children: t.text
						}),
						/* @__PURE__ */ Q(to, {
							at: t.ts,
							now: n
						}),
						/* @__PURE__ */ Q("button", {
							class: "icon-btn",
							type: "button",
							"data-alert-dismiss": r,
							"aria-label": `Dismiss: ${t.text}`,
							title: "Dismiss",
							onClick: (t) => {
								t.stopPropagation(), e.dismissAlert(r);
							},
							children: /* @__PURE__ */ Q($, { name: "close" })
						})
					]
				}, r);
			}),
			t.length > r && /* @__PURE__ */ Q("button", {
				class: "more",
				type: "button",
				"data-alert-more": !0,
				onClick: () => e.toggleAlertsOpen(),
				children: e.alertsOpen ? "Fewer" : `+${t.length - r}`
			})
		]
	});
}
// src/ui/components/Inspector.jsx
var io = {
	bug: 0,
	question: 1,
	decision: 2,
	task: 3
}, ao = {
	all: "All",
	bug: "Bugs",
	task: "Tasks",
	decision: "Your call",
	question: "Questions"
}, oo = {
	dirty: "uncommitted",
	committed: "committed",
	queued: "in merge queue"
};
function so({ text: e }) {
	return /* @__PURE__ */ Q(I, { children: String(e || "").split(/([/,])/).map((e, t) => e === "/" || e === "," ? /* @__PURE__ */ Q("span", { children: [e, /* @__PURE__ */ Q("wbr", {})] }, t) : /* @__PURE__ */ Q("span", { children: e }, t)) });
}
function co() {
	let t = X(), n = t.selected, r = t.listOpen, i = !!n || r, [a, o] = K("all"), [s, c] = K(""), [l, u] = K("kind"), [d, f] = K(60), [p, m] = K(!1), [h, _] = K(30), [v, y] = K(null), [b, x] = K("queue"), [S, C] = K("bug"), [w, T] = K(""), [E, D] = K("all"), [O, k] = K(() => /* @__PURE__ */ new Set()), [ee, A] = K(() => Ti("queuebox.itemsSeen", 0)), [te, j] = K(0);
	q(() => {
		o("all"), c(""), u("kind"), f(60), m(!1), _(30), y(null), x("queue");
	}, [n]), q(() => {
		document.body.classList.toggle("docked", i), document.body.classList.toggle("inspecting", !!n);
	}, [i, n]), q(() => Ni(Ai.drawer, () => !!(Z.selected || Z.listOpen), () => {
		Z.selected ? Z.select(null) : Z.closeList();
	}), []);
	let M = () => {
		te > ee && (A(te), Ei("queuebox.itemsSeen", te));
	};
	q(() => {
		r && !n ? j(Date.now()) : te && M();
	}, [r, n]), q(() => {
		let e = () => {
			document.hidden && M();
		};
		return window.addEventListener("pagehide", M), document.addEventListener("visibilitychange", e), () => {
			window.removeEventListener("pagehide", M), document.removeEventListener("visibilitychange", e);
		};
	}, [te, ee]);
	let N = t.view, P = t.viewNow, F = N ? Object.values(N.agents).filter((t) => t.id !== e && !t.leftAt && g(N, t.id, P) !== "stale").sort((e, t) => (g(N, e.id, P) === "idle" ? 0 : 1) - (g(N, t.id, P) === "idle" ? 0 : 1) || e.name.localeCompare(t.name)) : [];
	return /* @__PURE__ */ Q(I, { children: [/* @__PURE__ */ Q("aside", {
		class: `inspector${i ? " open" : ""}`,
		id: "inspector",
		"aria-label": n ? "Block" : "Items",
		"aria-hidden": String(!i),
		children: N && n ? /* @__PURE__ */ Q(lo, {
			id: n,
			st: N,
			now: P,
			activeAgents: F,
			kindFilter: a,
			setKindFilter: o,
			query: s,
			setQuery: c,
			sortBy: l,
			setSortBy: u,
			itemLimit: d,
			setItemLimit: f,
			doneOpen: p,
			setDoneOpen: m,
			doneLimit: h,
			setDoneLimit: _,
			openItemId: v,
			setOpenItemId: y,
			queueDest: b,
			setQueueDest: x,
			addKind: S,
			setAddKind: C,
			addTitle: w,
			setAddTitle: T
		}) : N && r ? /* @__PURE__ */ Q(fo, {
			st: N,
			now: P,
			allKind: E,
			setAllKind: D,
			allOpen: O,
			setAllOpen: k,
			seenAt: ee
		}) : null
	}), /* @__PURE__ */ Q("div", {
		class: `scrim${i ? " on" : ""}`,
		id: "scrim",
		onClick: () => {
			Z.selected ? Z.select(null) : Z.closeList();
		}
	})] });
}
function lo({ id: n, st: i, now: a, activeAgents: s, kindFilter: u, setKindFilter: d, query: f, setQuery: p, sortBy: m, setSortBy: h, itemLimit: _, setItemLimit: v, doneOpen: y, setDoneOpen: b, doneLimit: x, setDoneLimit: S, openItemId: C, setOpenItemId: w, queueDest: T, setQueueDest: E, addKind: D, setAddKind: O, addTitle: k, setAddTitle: A }) {
	let te = X(), j = i.blocks[n];
	if (!j) return null;
	let M = o(i, n) || {
		name: n,
		paths: [],
		docs: []
	}, N = n === t ? "Unclaimed" : te.board?.districts?.find((e) => e.id === M.district)?.name || M.district || "", P = Object.values(i.items).filter((e) => e.block === n && e.kind !== "suggestion" && e.kind !== "note"), F = P.filter((e) => e.status !== "done" && e.status !== "wontfix"), ne = P.filter((e) => e.status === "done" || e.status === "wontfix"), re = [...new Set(F.map((e) => e.kind))], ie = f.trim().toLowerCase(), ae = (e) => !ie || `${e.id} ${e.title} ${e.detail || ""} ${e.ref || ""}`.toLowerCase().includes(ie), oe = F.filter((e) => (u === "all" || e.kind === u) && ae(e)).sort((e, t) => m === "queue" ? +!!t.queued - !!e.queued || (t.createdAt || 0) - (e.createdAt || 0) : m === "newest" ? (t.createdAt || 0) - (e.createdAt || 0) : m === "oldest" ? (e.createdAt || 0) - (t.createdAt || 0) : (io[e.kind] ?? 9) - (io[t.kind] ?? 9) || (t.createdAt || 0) - (e.createdAt || 0)), se = oe.slice(0, _), ce = ne.filter(ae).sort((e, t) => {
		let n = e.history?.at(-1)?.ts || e.createdAt || 0;
		return (t.history?.at(-1)?.ts || t.createdAt || 0) - n;
	}), le = ce.slice(0, x), ue = te.wtIndex?.byBlock?.get(n), de = te.replayTs ? null : ee(i, te.worktrees).get(n), fe = Object.keys(j.watchers || {}), pe = l(j, a, 27e5), me = j.intent || j.queued?.note || "", he = me && !F.some((e) => e.title === me), ge = !!te.replayTs, _e = (j.touches || []).slice(-10).reverse(), ve = (j.history || []).slice(-6).reverse();
	return /* @__PURE__ */ Q(I, { children: [/* @__PURE__ */ Q("div", {
		class: "in-head",
		children: [
			N && /* @__PURE__ */ Q("div", {
				class: "in-district",
				children: N
			}),
			/* @__PURE__ */ Q("div", {
				class: "in-top",
				children: [/* @__PURE__ */ Q("h2", {
					class: "in-name",
					title: M.about || "",
					children: M.name
				}), /* @__PURE__ */ Q("button", {
					class: "icon-btn",
					type: "button",
					"aria-label": "Close",
					onClick: () => Z.select(null),
					children: /* @__PURE__ */ Q($, { name: "close" })
				})]
			}),
			/* @__PURE__ */ Q("div", {
				class: "in-state",
				children: [
					j.holder ? /* @__PURE__ */ Q("span", {
						class: "holder",
						style: {
							"--hc": H(i, j.holder),
							"--hci": Si(i, j.holder)
						},
						children: [
							/* @__PURE__ */ Q("span", {
								class: "dot",
								children: /* @__PURE__ */ Q(eo, { agent: i.agents[j.holder] })
							}),
							r(i, j.holder),
							" ",
							/* @__PURE__ */ Q(to, {
								at: j.since,
								now: a
							})
						]
					}) : j.queued ? /* @__PURE__ */ Q("span", {
						class: "holder",
						children: [
							"Up next",
							j.queued.items?.length ? `, ${j.queued.items.length} ${j.queued.items.length === 1 ? "item" : "items"}` : "",
							" ",
							/* @__PURE__ */ Q(to, {
								at: j.queued.ts,
								now: a
							})
						]
					}) : null,
					j.frozen && /* @__PURE__ */ Q("span", {
						class: "badge",
						children: "Frozen"
					}),
					j.test && /* @__PURE__ */ Q("span", {
						class: `badge ${j.test.ok ? "ok" : "danger"}`,
						title: j.test.summary || "",
						children: j.test.ok ? "Tests pass" : "Tests fail"
					})
				]
			}),
			he && /* @__PURE__ */ Q("p", {
				class: "in-intent",
				children: me
			}),
			j.frozen?.note && /* @__PURE__ */ Q("p", {
				class: "in-intent",
				children: ["Frozen: ", j.frozen.note]
			}),
			ue?.trees?.length > 0 && /* @__PURE__ */ Q("p", {
				class: "in-intent",
				children: ["Changed in: ", ue.trees.map((e) => e.label).join(", ")]
			}),
			ue?.conflict && /* @__PURE__ */ Q("p", {
				class: "in-intent",
				children: [
					"Conflicts with base (",
					ue.conflict,
					")"
				]
			}),
			ue?.clashes?.length > 0 && /* @__PURE__ */ Q("p", {
				class: "in-intent",
				children: ["Clashes: ", ue.clashes.map((e) => `${e.a} vs ${e.b}`).join("; ")]
			}),
			fe.length > 0 && /* @__PURE__ */ Q("p", {
				class: "in-intent",
				children: ["Watched by ", fe.map((e) => r(i, e)).join(", ")]
			}),
			pe.length > 0 && /* @__PURE__ */ Q("p", {
				class: "in-intent",
				children: ["Passed through: ", pe.map((e) => r(i, e)).join(", ")]
			}),
			n !== t && /* @__PURE__ */ Q("div", {
				class: "in-actions",
				children: [
					/* @__PURE__ */ Q(no, {
						id: "queue-dest",
						"aria-label": "Destination",
						disabled: ge,
						value: T,
						onChange: (e) => E(e.currentTarget.value),
						children: [
							/* @__PURE__ */ Q("option", {
								value: "queue",
								children: "General Queue"
							}),
							s.filter((e) => e.id !== j.holder).map((e) => /* @__PURE__ */ Q("option", {
								value: e.id,
								children: [
									e.name,
									", ",
									g(i, e.id, a)
								]
							}, e.id)),
							j.holder !== e && /* @__PURE__ */ Q("option", {
								value: e,
								children: "Keep Agents Out"
							})
						]
					}),
					/* @__PURE__ */ Q("button", {
						class: "btn sm",
						type: "button",
						disabled: ge,
						onClick: () => {
							T === "queue" ? j.queued && !j.holder ? Z.toast(`${M.name} is already in Up next.`) : Z.act.queue(n) : Z.act.assign(n, T);
						},
						children: "Queue"
					}),
					j.holder && /* @__PURE__ */ Q("button", {
						class: "btn sm",
						type: "button",
						disabled: ge,
						onClick: () => Z.act.release(n),
						children: "Release"
					}),
					j.queued && /* @__PURE__ */ Q("button", {
						class: "btn sm",
						type: "button",
						disabled: ge,
						onClick: () => Z.act.unqueue(n),
						children: "Unqueue"
					}),
					/* @__PURE__ */ Q("button", {
						class: "btn sm",
						type: "button",
						disabled: ge,
						onClick: () => Z.act.freeze(n, !j.frozen),
						children: j.frozen ? "Unfreeze" : "Freeze"
					})
				]
			})
		]
	}), /* @__PURE__ */ Q("div", {
		class: "in-body",
		children: [
			/* @__PURE__ */ Q("div", {
				class: "in-sec",
				children: [
					/* @__PURE__ */ Q("h3", { children: ["Items ", /* @__PURE__ */ Q("span", {
						class: "num",
						children: F.length
					})] }),
					re.length > 1 && /* @__PURE__ */ Q("div", {
						class: "chips",
						role: "group",
						"aria-label": "Filter by kind",
						children: ["all", ...re].map((e) => /* @__PURE__ */ Q("button", {
							type: "button",
							class: `chip${u === e ? " on" : ""}`,
							"aria-pressed": String(u === e),
							onClick: () => d(e),
							children: ao[e] || e
						}, e))
					}),
					F.length + ne.length > 12 && /* @__PURE__ */ Q("div", {
						class: "in-find",
						children: [/* @__PURE__ */ Q("input", {
							type: "search",
							class: "field",
							"data-f": "q",
							placeholder: "Filter items",
							"aria-label": "Filter items",
							value: f,
							onInput: (e) => p(e.currentTarget.value)
						}), /* @__PURE__ */ Q(no, {
							"data-f": "sort",
							"aria-label": "Sort items",
							value: m,
							onChange: (e) => h(e.currentTarget.value),
							children: [
								/* @__PURE__ */ Q("option", {
									value: "kind",
									children: "By kind"
								}),
								/* @__PURE__ */ Q("option", {
									value: "queue",
									children: "Queued first"
								}),
								/* @__PURE__ */ Q("option", {
									value: "newest",
									children: "Newest"
								}),
								/* @__PURE__ */ Q("option", {
									value: "oldest",
									children: "Oldest"
								})
							]
						})]
					}),
					/* @__PURE__ */ Q("ul", {
						class: "items",
						children: se.map((e) => /* @__PURE__ */ Q(uo, {
							it: e,
							st: i,
							open: C === e.id,
							onToggle: () => w(C === e.id ? null : e.id),
							activeAgents: s,
							replay: ge
						}, e.id))
					}),
					(oe.length > _ || ie) && /* @__PURE__ */ Q("div", {
						class: "in-more",
						children: [/* @__PURE__ */ Q("span", { children: [
							"Showing ",
							se.length.toLocaleString(),
							" of ",
							oe.length.toLocaleString()
						] }), oe.length > se.length && /* @__PURE__ */ Q("button", {
							class: "btn sm",
							type: "button",
							onClick: () => v((e) => e + 100),
							children: "Show More"
						})]
					}),
					ne.length > 0 && /* @__PURE__ */ Q("div", {
						class: "in-done",
						children: [/* @__PURE__ */ Q("button", {
							type: "button",
							class: "in-done-head",
							"aria-expanded": String(y),
							onClick: () => b(!y),
							children: [
								/* @__PURE__ */ Q($, { name: "chev" }),
								/* @__PURE__ */ Q("span", { children: "Done" }),
								/* @__PURE__ */ Q("span", {
									class: "num",
									children: ie ? `${ce.length} of ${ne.length}` : String(ne.length)
								})
							]
						}), y && /* @__PURE__ */ Q(I, { children: [/* @__PURE__ */ Q("ul", {
							class: "items",
							children: le.map((e) => /* @__PURE__ */ Q(uo, {
								it: e,
								st: i,
								open: C === e.id,
								onToggle: () => w(C === e.id ? null : e.id),
								activeAgents: s,
								replay: ge
							}, e.id))
						}), ce.length > le.length && /* @__PURE__ */ Q("div", {
							class: "in-more",
							children: [/* @__PURE__ */ Q("span", { children: [
								"Showing ",
								le.length.toLocaleString(),
								" of ",
								ce.length.toLocaleString()
							] }), /* @__PURE__ */ Q("button", {
								class: "btn sm",
								type: "button",
								onClick: () => S((e) => e + 100),
								children: "Show More"
							})]
						})] })]
					})
				]
			}),
			de && /* @__PURE__ */ Q("div", {
				class: "in-sec in-changes",
				children: [/* @__PURE__ */ Q("h3", { children: [
					"Changes",
					" ",
					/* @__PURE__ */ Q("span", {
						class: "num",
						children: [
							"+",
							de.add,
							" −",
							de.del
						]
					})
				] }), de.agents.map((e, t) => /* @__PURE__ */ Q("div", { children: [/* @__PURE__ */ Q("div", {
					class: "chg-who",
					style: { "--sc": e.agent ? H(i, e.agent) : "var(--text-dim)" },
					children: [
						/* @__PURE__ */ Q("i", { class: `chg-dot ${e.stage}` }),
						/* @__PURE__ */ Q("span", { children: e.agent ? r(i, e.agent) : e.worktree }),
						/* @__PURE__ */ Q("span", {
							class: "num",
							children: oo[e.stage] || e.stage
						}),
						/* @__PURE__ */ Q("span", {
							class: "num",
							children: [
								"+",
								e.add,
								" −",
								e.del
							]
						})
					]
				}), /* @__PURE__ */ Q("ul", {
					class: "chg-files",
					children: (e.files || []).map((e) => {
						let t = de.overlap.includes(e);
						return /* @__PURE__ */ Q("li", {
							class: t ? "overlap" : "",
							children: [/* @__PURE__ */ Q("span", { children: Pi(e) }), t && /* @__PURE__ */ Q("span", {
								class: "chg-flag",
								children: "overlaps"
							})]
						}, e);
					})
				})] }, e.agent || t))]
			}),
			!ge && /* @__PURE__ */ Q("div", {
				class: "in-sec",
				children: /* @__PURE__ */ Q("form", {
					class: "add-item",
					onSubmit: async (e) => {
						e.preventDefault();
						let t = k.trim();
						t && await Z.act.addItem({
							kind: D,
							title: t,
							block: n
						}) && A("");
					},
					children: [
						/* @__PURE__ */ Q(no, {
							id: "add-kind",
							"aria-label": "Kind",
							value: D,
							onChange: (e) => O(e.currentTarget.value),
							children: [/* @__PURE__ */ Q("option", {
								value: "bug",
								children: "Bug"
							}), /* @__PURE__ */ Q("option", {
								value: "task",
								children: "Task"
							})]
						}),
						/* @__PURE__ */ Q("input", {
							id: "add-title",
							class: "field",
							type: "text",
							placeholder: "Add a bug or task",
							"aria-label": "Item title",
							value: k,
							onInput: (e) => A(e.currentTarget.value)
						}),
						/* @__PURE__ */ Q("button", {
							class: "btn sm",
							type: "submit",
							disabled: !k.trim(),
							children: "Add"
						})
					]
				})
			}),
			(_e.length > 0 || ve.length > 0) && /* @__PURE__ */ Q("div", {
				class: "in-sec",
				children: [_e.length > 0 && /* @__PURE__ */ Q(I, { children: [/* @__PURE__ */ Q("h3", { children: "Activity" }), /* @__PURE__ */ Q("ul", {
					class: "act-list",
					children: _e.map((e, t) => /* @__PURE__ */ Q("li", { children: [
						/* @__PURE__ */ Q("time", { children: c(e.ts) }),
						/* @__PURE__ */ Q("i", { style: { "--fc": H(i, e.agent) } }),
						/* @__PURE__ */ Q("span", {
							class: "t",
							children: [
								r(i, e.agent),
								", ",
								Pi(e.file)
							]
						})
					] }, t))
				})] }), ve.length > 0 && /* @__PURE__ */ Q(I, { children: [/* @__PURE__ */ Q("h3", { children: "Reserved by" }), /* @__PURE__ */ Q("ul", {
					class: "act-list",
					children: ve.map((e, t) => /* @__PURE__ */ Q("li", { children: [
						/* @__PURE__ */ Q("time", { children: c(e.from) }),
						/* @__PURE__ */ Q("i", { style: { "--fc": H(i, e.agent) } }),
						/* @__PURE__ */ Q("span", {
							class: "t",
							children: [
								r(i, e.agent),
								", ",
								Di(e.to - e.from),
								", ",
								e.outcome,
								e.intent ? `: ${e.intent}` : ""
							]
						})
					] }, t))
				})] })]
			}),
			(M.docs?.length > 0 || M.paths?.length > 0 || n === t && i.unmapped?.sample?.length > 0) && /* @__PURE__ */ Q("div", {
				class: "in-sec",
				children: [M.docs?.length > 0 && /* @__PURE__ */ Q(I, { children: [/* @__PURE__ */ Q("h3", { children: "Docs" }), /* @__PURE__ */ Q("ul", {
					class: "paths",
					children: M.docs.map((e) => /* @__PURE__ */ Q("li", { children: /* @__PURE__ */ Q(so, { text: e }) }, e))
				})] }), (M.paths?.length > 0 || n === t && i.unmapped?.sample?.length > 0) && /* @__PURE__ */ Q(I, { children: [/* @__PURE__ */ Q("h3", { children: "Paths" }), /* @__PURE__ */ Q("ul", {
					class: "paths",
					children: (n === t ? i.unmapped?.sample || [] : M.paths || []).map((e) => /* @__PURE__ */ Q("li", { children: /* @__PURE__ */ Q(so, { text: e }) }, e))
				})] })]
			})
		]
	})] });
}
function uo({ it: e, st: t, open: n, onToggle: i, activeAgents: a, replay: o }) {
	let [s, c] = K(""), l = e.status === "done" || e.status === "wontfix", u = !l && e.kind !== "question" && !o, d = s || a[0]?.id || "";
	return /* @__PURE__ */ Q("li", {
		class: `item k-${e.kind} s-${e.status}${e.queued ? " queued" : ""}${n ? " open" : ""}`,
		"data-drag-item": l ? void 0 : e.id,
		children: [/* @__PURE__ */ Q("div", {
			class: "it-row",
			children: [
				/* @__PURE__ */ Q("span", {
					class: "it-ic",
					children: /* @__PURE__ */ Q($, { name: e.kind })
				}),
				/* @__PURE__ */ Q("span", {
					class: "it-title",
					title: e.title,
					children: [
						/* @__PURE__ */ Q("span", {
							class: "it-id",
							children: e.id
						}),
						" ",
						e.title
					]
				}),
				u ? /* @__PURE__ */ Q("button", {
					type: "button",
					class: "btn sm",
					"aria-pressed": String(!!e.queued),
					onClick: () => e.queued ? Z.act.unqueueItem(e) : Z.act.queueItem(e),
					children: e.queued ? "Unqueue" : "Queue"
				}) : /* @__PURE__ */ Q("span", {
					class: "it-status",
					children: e.status
				}),
				/* @__PURE__ */ Q("button", {
					type: "button",
					class: "it-more",
					"aria-expanded": String(n),
					onClick: i,
					children: n ? "Less" : "More"
				})
			]
		}), n && /* @__PURE__ */ Q("div", {
			class: "it-extra",
			children: [
				e.answer && /* @__PURE__ */ Q("p", {
					class: "it-answer",
					children: ["Answer: ", e.answer]
				}),
				e.detail && /* @__PURE__ */ Q("p", {
					class: "it-detail",
					children: e.detail
				}),
				/* @__PURE__ */ Q("p", {
					class: "it-meta",
					children: [e.source === "import" ? `From backlog${e.group ? `: ${e.group}` : ""}` : e.by ? `Filed by ${r(t, e.by)}` : "", e.ref ? ` · ${e.ref}` : ""]
				}),
				!l && !o && a.length > 0 && /* @__PURE__ */ Q("div", {
					class: "it-look",
					children: [/* @__PURE__ */ Q(no, {
						"aria-label": "Agent to look into this",
						value: d,
						onChange: (e) => c(e.currentTarget.value),
						children: a.map((e) => /* @__PURE__ */ Q("option", {
							value: e.id,
							children: e.name
						}, e.id))
					}), /* @__PURE__ */ Q("button", {
						type: "button",
						class: "btn sm",
						onClick: () => {
							d && Z.act.message(d, `Look into ${e.id} (${e.title})${e.block ? ` in ${Z.nameOf(e.block)} (${e.block})` : ""} — read-only investigation, report what you find without editing.`);
						},
						children: "Look Into"
					})]
				}),
				!o && /* @__PURE__ */ Q("div", {
					class: "it-acts",
					children: [l ? /* @__PURE__ */ Q("button", {
						type: "button",
						class: "btn sm",
						onClick: () => Z.act.updateItem(e.id, { status: "open" }, `Reopened ${e.id}.`),
						children: "Reopen"
					}) : /* @__PURE__ */ Q(I, { children: [/* @__PURE__ */ Q("button", {
						type: "button",
						class: "btn sm",
						onClick: () => Z.act.updateItem(e.id, { status: "done" }, `Marked ${e.id} done.`),
						children: "Done"
					}), /* @__PURE__ */ Q("button", {
						type: "button",
						class: "btn sm",
						onClick: () => Z.act.updateItem(e.id, { status: "wontfix" }, `Marked ${e.id} won't fix.`),
						children: "Won't Fix"
					})] }), /* @__PURE__ */ Q("button", {
						type: "button",
						class: "btn sm danger",
						onClick: (t) => Z.openPopover({
							key: `del:${e.id}`,
							anchor: t.currentTarget,
							title: `Delete ${e.id}?`,
							body: `Remove "${e.title}" from the board?`,
							actions: [{
								label: "Delete",
								cls: "danger",
								run: () => Z.act.deleteItem(e.id)
							}]
						}),
						children: "Delete"
					})]
				})
			]
		})]
	});
}
function fo({ st: e, allKind: t, setAllKind: n, allOpen: r, setAllOpen: i, seenAt: a }) {
	let s = Object.values(e.items).filter((e) => e.status !== "done" && e.status !== "wontfix" && e.kind !== "suggestion" && e.kind !== "note").sort((e, t) => (t.createdAt || 0) - (e.createdAt || 0)), c = [...new Set(s.map((e) => e.kind))], l = s.filter((e) => t === "all" || e.kind === t).slice(0, 200), u = (e) => {
		let t = new Set(r);
		t.has(e) ? t.delete(e) : t.add(e), i(t);
	};
	return /* @__PURE__ */ Q("div", {
		class: "in-all",
		children: [
			/* @__PURE__ */ Q("div", {
				class: "in-all-top",
				children: [
					/* @__PURE__ */ Q("span", {
						class: "disc plain",
						children: /* @__PURE__ */ Q($, { name: "task" })
					}),
					/* @__PURE__ */ Q("div", {
						class: "win-name",
						children: "Items"
					}),
					/* @__PURE__ */ Q("span", {
						class: "win-count",
						children: s.length
					}),
					/* @__PURE__ */ Q("button", {
						class: "icon-btn",
						type: "button",
						"aria-label": "Close",
						onClick: () => Z.closeList(),
						children: /* @__PURE__ */ Q($, { name: "close" })
					})
				]
			}),
			/* @__PURE__ */ Q("div", {
				class: "in-all-bar",
				children: [c.length >= 2 && /* @__PURE__ */ Q("div", {
					class: "chips",
					role: "group",
					"aria-label": "Filter by kind",
					children: ["all", ...c].map((e) => /* @__PURE__ */ Q("button", {
						type: "button",
						class: `chip${t === e ? " on" : ""}`,
						"aria-pressed": String(t === e),
						onClick: () => n(e),
						children: ao[e] || e
					}, e))
				}), /* @__PURE__ */ Q("button", {
					class: "btn sm",
					type: "button",
					onClick: (e) => Z.openNewItem(e.currentTarget),
					children: "New Item"
				})]
			}),
			/* @__PURE__ */ Q("ul", {
				class: "items",
				children: l.map((t) => {
					let n = r.has(t.id), i = a > 0 && (t.createdAt || 0) > a, s = t.block ? o(e, t.block)?.name || t.block : "";
					return /* @__PURE__ */ Q("li", {
						class: `item wide k-${t.kind} s-${t.status}${t.queued ? " queued" : ""}${n ? " open" : ""}${i ? " fresh" : ""}`,
						"data-drag-item": t.id,
						children: [/* @__PURE__ */ Q("div", {
							class: "it-row",
							children: [
								/* @__PURE__ */ Q("span", {
									class: "it-ic",
									children: /* @__PURE__ */ Q($, { name: t.kind })
								}),
								/* @__PURE__ */ Q("span", {
									class: "it-title",
									title: t.title,
									children: [
										/* @__PURE__ */ Q("span", {
											class: "it-id",
											children: t.id
										}),
										" ",
										t.title
									]
								}),
								s && /* @__PURE__ */ Q("button", {
									type: "button",
									class: "q-block",
									onClick: () => Z.select(t.block),
									children: s
								}),
								/* @__PURE__ */ Q("button", {
									type: "button",
									class: "it-more",
									"aria-expanded": String(n),
									onClick: () => u(t.id),
									children: n ? "Less" : "More"
								})
							]
						}), n && /* @__PURE__ */ Q("div", {
							class: "it-extra",
							children: [t.detail && /* @__PURE__ */ Q("p", {
								class: "it-detail",
								children: t.detail
							}), t.answer && /* @__PURE__ */ Q("p", {
								class: "it-answer",
								children: ["Answer: ", t.answer]
							})]
						})]
					}, t.id);
				})
			}),
			/* @__PURE__ */ Q("p", {
				class: "in-hint",
				children: s.length > 200 ? `Showing newest 200 of ${s.length.toLocaleString()} open items. Open a block for its full list.` : "Click a block name to inspect it, or drag an item onto an agent."
			})
		]
	});
}
// src/ui/components/BlockTile.jsx
var po = 36e5, mo = /* @__PURE__ */ new Map();
function ho(e, t, n, r, i) {
	let a = e.blocks[t];
	if (!a) return !1;
	if (a.holder || a.queued || a.frozen || i || r === t || a.test && !a.test.ok && n - a.test.ts < 6 * po) return !0;
	let o = a.touches[a.touches.length - 1];
	if (o && n - o.ts < 18e5) return !0;
	let s = p(e, t);
	return s.bug + s.decision + s.question > 0;
}
function go({ id: e, inTray: t = !1, order: n, onContextMenu: r }) {
	let i = X(), a = J(null), s = i.view, c = i.viewNow, d = s?.blocks?.[e], f = o(s, e) || { name: e };
	if (ra(() => {
		let n = a.current;
		if (!n) return;
		let r = mo.get(e), o = n.getBoundingClientRect();
		if (r && r.inTray !== t && r.rect.width && o.width && !i.replayTs && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
			let e = n.closest(".map") && i.mapApi?.zoom || 1, t = (r.rect.left - o.left) / e, a = (r.rect.top - o.top) / e;
			if (Math.abs(t) >= 1 || Math.abs(a) >= 1) {
				n.style.zIndex = "20";
				let e = n.animate([{
					transform: `translate(${t}px, ${a}px) scale(${r.rect.width / o.width}, ${r.rect.height / o.height})`,
					transformOrigin: "0 0"
				}, {
					transform: "none",
					transformOrigin: "0 0"
				}], {
					duration: 560,
					easing: "cubic-bezier(.2,.75,.15,1)"
				});
				e.onfinish = e.oncancel = () => {
					n.style.zIndex = "";
				}, i.tethersApi?.follow?.(620);
			}
		}
		return () => {
			a.current && mo.set(e, {
				rect: a.current.getBoundingClientRect(),
				inTray: t
			});
		};
	}, [e, t]), !d) return null;
	let m = i.lens, h = i.search, _ = p(s, e), v = u(d, c), y = i.wtIndex?.byBlock?.get(e), b = (i.alertList || []).some((t) => (t.kind === "trespass" || t.kind === "frozen") && t.block === e), x = !!(y && (y.conflict || y.clash)), C = (m === "changes" && !i.replayTs ? ee(s, i.worktrees) : null)?.get(e) || null, w = Object.keys(d.watchers || {}), T = S(d, c, po), E = m === "heat" ? l(d, c, 27e5).slice(0, 4) : [], O = d.touches[d.touches.length - 1], k = !!(O && c - O.ts < 18e4 && O.agent && g(s, O.agent, c) === "working"), A = i.focusWt ? i.wtIndex?.byTree?.get(i.focusWt) : null, te = i.focusWt ? i.worktrees?.list.find((e) => e.name === i.focusWt) : null, j = 0, M = "";
	if (m === "heat" && T && (j = v >= 2 ? 36 : v >= .8 ? 26 : v > .15 ? 16 : 0, M = H(s, T)), A?.has(e) && te?.agents?.length) {
		let t = D(s, te, e);
		M = t.length === 1 ? H(s, t[0]) : "var(--text-dim)", j = 26;
	}
	let N = h ? h.matches.has(e) : !1, P = !A || A.has(e), F = !!h && !N || !P, ne = !!h && N && h.exact, re = [
		"tile",
		j > 0 && "tinted",
		d.frozen && "frozen",
		(b || x) && "conflict",
		i.selected === e && "selected",
		F && "dim",
		ne && "match",
		m === "changes" && !C && "unchanged"
	].filter(Boolean).join(" "), ie = {
		"--feet": String(E.length),
		"--tc": T && m === "heat" ? H(s, T) : "var(--text-muted)",
		"--lv": `${Math.round(j)}%`,
		"--lc": M || "var(--surface)",
		...n === void 0 ? {} : { order: n }
	};
	return /* @__PURE__ */ Q("div", {
		ref: a,
		class: re,
		"data-block": e,
		tabIndex: 0,
		role: "button",
		title: f.name,
		style: ie,
		onContextMenu: (t) => {
			r && (t.preventDefault(), r(e, t.clientX, t.clientY, t.currentTarget));
		},
		onKeyDown: (t) => {
			if (t.key === "Enter" || t.key === " ") t.preventDefault(), i.select(e);
			else if ((t.key === "ContextMenu" || t.key === "F10" && t.shiftKey) && r) {
				t.preventDefault();
				let n = t.currentTarget.getBoundingClientRect();
				r(e, n.left + 8, n.bottom + 4, t.currentTarget);
			}
		},
		children: [
			/* @__PURE__ */ Q("div", {
				class: "tile-name",
				children: f.name
			}),
			/* @__PURE__ */ Q("div", {
				class: "tile-badges",
				children: [
					b && /* @__PURE__ */ Q("span", {
						class: "badge danger",
						title: "Edited by an agent that hasn't reserved it",
						children: /* @__PURE__ */ Q($, { name: "conflict" })
					}),
					x ? /* @__PURE__ */ Q("span", {
						class: "badge danger",
						title: "Will conflict at merge",
						children: [/* @__PURE__ */ Q($, { name: "branch" }), y.trees.length]
					}) : y && y.trees.length >= 2 ? /* @__PURE__ */ Q("span", {
						class: "badge",
						title: "Changed in several worktrees",
						children: [/* @__PURE__ */ Q($, { name: "branch" }), y.trees.length]
					}) : null,
					d.test && !d.test.ok && c - d.test.ts < 6 * po && /* @__PURE__ */ Q("span", {
						class: "badge danger",
						title: "Tests fail",
						children: /* @__PURE__ */ Q($, { name: "cross" })
					}),
					_.bug > 0 && /* @__PURE__ */ Q("span", {
						class: "badge danger",
						title: "Open bugs",
						children: [/* @__PURE__ */ Q($, { name: "bug" }), _.bug]
					}),
					_.decision + _.question > 0 && /* @__PURE__ */ Q("span", {
						class: "badge you",
						title: "Your call",
						children: [/* @__PURE__ */ Q($, { name: "decision" }), _.decision + _.question]
					}),
					_.task > 0 && /* @__PURE__ */ Q("span", {
						class: "badge",
						title: "Open tasks",
						children: [/* @__PURE__ */ Q($, { name: "task" }), _.task]
					}),
					d.frozen && /* @__PURE__ */ Q("span", {
						class: "badge",
						title: "Frozen",
						children: /* @__PURE__ */ Q($, { name: "lock" })
					}),
					w.length > 0 && /* @__PURE__ */ Q("span", {
						class: "badge",
						title: "Watched",
						children: [/* @__PURE__ */ Q($, { name: "eye" }), w.length]
					}),
					C && /* @__PURE__ */ Q(I, { children: [/* @__PURE__ */ Q("span", {
						class: "badge chg-total",
						children: [
							"+",
							C.add,
							" −",
							C.del
						]
					}), C.overlap.length > 0 && /* @__PURE__ */ Q("span", {
						class: "badge danger",
						children: [
							C.overlap.length,
							" ",
							C.overlap.length === 1 ? "file overlaps" : "files overlap"
						]
					})] }),
					t && d.holder && /* @__PURE__ */ Q(to, {
						at: d.since,
						warn: 2 * po,
						cls: "badge",
						now: c
					}),
					t && !d.holder && d.queued && /* @__PURE__ */ Q(to, {
						at: d.queued.ts,
						cls: "badge",
						now: c
					})
				]
			}),
			/* @__PURE__ */ Q("div", {
				class: "feet",
				children: E.map((e) => /* @__PURE__ */ Q("i", {
					style: {
						"--fc": H(s, e),
						"--fci": Si(s, e)
					},
					title: "Passed through",
					children: /* @__PURE__ */ Q(eo, { agent: s.agents[e] })
				}, e))
			}),
			/* @__PURE__ */ Q("span", {
				class: "pulse",
				hidden: !k
			}),
			m === "changes" && C && /* @__PURE__ */ Q("div", {
				class: `chg-bar${C.overlap.length ? " overlap" : ""}`,
				"aria-hidden": "true",
				children: C.agents.map((e, t) => /* @__PURE__ */ Q("i", {
					class: `seg ${e.stage}`,
					style: {
						flexGrow: Math.max(1, e.add + e.del),
						"--sc": e.agent ? H(s, e.agent) : "var(--text-dim)"
					}
				}, e.agent || t))
			})
		]
	});
}
function _o({ id: e }) {
	let t = X(), n = t.view, r = t.viewNow, i = n?.blocks?.[e], a = o(n, e) || { name: e };
	if (!i) return null;
	let s = !!(i.holder || i.queued?.whole), c = i.holder ? n.agents[i.holder] : null, l = i.holder ? f(n, i.holder, r) : !1, u = [
		"socket",
		i.holder ? "held" : s ? "queued" : "",
		l && "stale",
		t.selected === e && "selected"
	].filter(Boolean).join(" "), d = i.holder ? {
		"--sc": H(n, i.holder),
		"--sci": Si(n, i.holder)
	} : void 0;
	return /* @__PURE__ */ Q("div", {
		class: u,
		"data-socket": e,
		hidden: !s,
		title: i.holder ? "Reserved" : "Up next",
		style: d,
		onClick: () => t.select(e),
		children: [/* @__PURE__ */ Q("div", {
			class: "sk-name",
			children: a.name
		}), /* @__PURE__ */ Q("div", {
			class: "sk-foot",
			children: [/* @__PURE__ */ Q("span", {
				class: "sk-who",
				children: i.holder ? /* @__PURE__ */ Q(I, { children: [/* @__PURE__ */ Q("span", {
					class: "dot",
					children: /* @__PURE__ */ Q(eo, { agent: c })
				}), /* @__PURE__ */ Q("span", {
					class: "sk-agent",
					children: c?.name || ""
				})] }) : /* @__PURE__ */ Q("span", {
					class: "sk-agent",
					children: "Next"
				})
			}), /* @__PURE__ */ Q("span", {
				class: "sk-time",
				children: i.holder ? /* @__PURE__ */ Q(to, {
					at: i.since,
					warn: 2 * po,
					now: r
				}) : i.queued ? /* @__PURE__ */ Q(to, {
					at: i.queued.ts,
					now: r
				}) : null
			})]
		})]
	});
}
// src/ui/components/Popover.jsx
var vo = /* @__PURE__ */ new Map(), yo = {
	kind: "bug",
	title: "",
	detail: "",
	block: ""
}, bo = {
	bug: "Bug",
	task: "Task",
	decision: "Your call",
	question: "Question",
	note: "Note",
	suggestion: "Suggestion"
};
function xo(e, t) {
	let n = t.block ? o(e, t.block)?.name || t.block : "", i = [
		`${bo[t.kind] || t.kind}, ${t.status}`,
		n ? `in ${n}` : "in no block",
		t.assignee ? `${r(e, t.assignee)} has it` : t.queued ? "in the General Queue" : "",
		t.source === "import" ? `from the backlog${t.group ? `: ${t.group}` : ""}` : t.by ? `filed by ${r(e, t.by)}` : ""
	].filter(Boolean), a = (t.history || []).slice(-5).reverse().map((t) => `<li><span class="pop-meta">${V(c(t.ts))}</span> ${V(r(e, t.by))}: ${V(t.status)}${t.note ? `, ${V(t.note)}` : ""}</li>`);
	return [
		`<p class="pop-text pop-title">${V(t.title)}</p>`,
		`<p class="pop-meta">${i.map(V).join(" · ")}</p>`,
		t.detail ? `<p class="pop-text">${V(t.detail)}</p>` : "",
		t.answer ? `<p class="pop-label">Answer</p><p class="pop-text">${V(t.answer)}</p>` : "",
		t.ref ? `<p class="pop-meta">${V(t.ref)}</p>` : "",
		a.length ? `<p class="pop-label">Lately</p><ul class="pop-list">${a.join("")}</ul>` : ""
	].join("");
}
var So = "2.0.0", Co = "https://github.com/bubba8587/QueueBox", wo = [
	["The map", "Every block of the repository, grouped in districts. A reserved block shows whose it is; its badges count open bugs and tasks, failing tests and conflicts. Right-click a tile or a district for Details, Split or Dissolve; drag a district by its name to place it."],
	["Needs you", "What waits on you: a question to answer, a permission an agent asked for in its terminal, a suggestion to apply, a branch ready to merge. Each row has its own button."],
	["Up next", "The queue. The next free agent takes the top; under each item, who the board would hand it to and why. Start an agent here launches one to take it."],
	["Agent windows", "One per agent: its state, what it is doing this second, Now (what it is on) and Lined up (what it was given). Read opens what it said last, Wake hands an idle agent its work, Message writes to it."],
	["Items", "Every open bug, task and question, across blocks. A block’s details list its own, with a filter and Done."],
	["The timeline", "Who held which block when. Scrub it to replay the board at any moment; Live comes back."]
], To = [
	"Drag a tile into an agent’s window to give it the block, or into Up next to queue it.",
	"Send an item on from its row: pick where it goes (the General Queue, or one agent) and press Queue.",
	"Escape backs out one step: the menu, the popover, the drawer, the search."
], Eo = [
	["?", "This help"],
	["/", "Find a block or a file path"],
	["N", "File a new item"],
	["T", "Tidy the map"],
	["Ctrl+,", "Settings"],
	["Shift+F10", "A tile’s menu, from the keyboard"],
	["Esc", "Back out one step"]
];
function Do(e) {
	let t = [
		"<p class=\"pop-text\">QueueBox is a live map of who is working where in this repository: agents reserve blocks, you see the whole team at once and direct the work.</p>",
		...wo.map(([e, t]) => `<p class="pop-text"><b>${V(e)}.</b> ${V(t)}</p>`),
		`<p class="pop-meta">What you can do</p>${To.map((e) => `<p class="pop-text">${V(e)}</p>`).join("")}`,
		`<p class="pop-meta">Keys</p><p class="pop-text">${Eo.map(([e, t]) => `<kbd>${V(e)}</kbd> ${V(t)}`).join("<br>")}</p>`,
		`<p class="pop-meta">More</p><p class="pop-text">In the terminal, <code>qb help</code> lists every command and <code>qb doctor</code> checks the setup. The <a href="${Co}#readme" target="_blank" rel="noopener">README</a> says how it works; questions and bugs go to <a href="${Co}/issues" target="_blank" rel="noopener">its issues</a>.</p>`,
		`<p class="pop-meta">About</p><p class="pop-text">QueueBox ${V(So)}, an alpha, under the MIT licence. <a href="${Co}" target="_blank" rel="noopener">${V(Co.replace("https://", ""))}</a>. The font is Allo by Josh Puckett (SIL OFL 1.1).</p>`
	].join("");
	Z.openPopover({
		key: "help",
		anchor: e,
		title: "QueueBox help",
		html: t,
		actions: [],
		closeLabel: "Close"
	});
}
function Oo() {
	let e = X().popover, t = J(null), n = J(null), [r, i] = K(""), [a, o] = K(!1);
	q(() => {
		e && (i(vo.get(e.key) ?? e.value ?? ""), o(!1));
	}, [e?.key]);
	let s = () => {
		let n = t.current;
		if (!n || !e) return;
		let r = e.trackedKey ? document.querySelector(`[data-pop="${CSS.escape(e.trackedKey)}"]`) : e.anchor;
		if (e.trackedKey && !r) {
			Z.closePopover(!1);
			return;
		}
		let i = document.getElementById("side"), a = i?.getBoundingClientRect(), o = n.offsetWidth || 340, s = n.offsetHeight || 200, c = 8;
		a && a.width > 0 && (c = a.left > innerWidth / 2 ? a.left - 8 - o : a.right + 8, (c < 8 || c + o > innerWidth - 8) && (c = Math.max(8, Math.min(innerWidth - o - 8, a.left))));
		let l = (r?.closest?.(".ib-item, .ib-row") || r || i)?.getBoundingClientRect?.(), u = Math.max(8, Math.min(innerHeight - s - 8, l ? l.top : 64));
		n.style.left = `${Math.round(c)}px`, n.style.top = `${Math.round(u)}px`;
	};
	if (ra(() => {
		if (e) return s(), e.field && n.current?.focus(), window.addEventListener("resize", s), () => window.removeEventListener("resize", s);
	}, [e]), q(() => {
		if (!e) return;
		let n = (n) => {
			t.current?.contains(n.target) || (e.trackedKey ? document.querySelector(`[data-pop="${CSS.escape(e.trackedKey)}"]`) : e.anchor)?.contains?.(n.target) || Z.closePopover(!1);
		};
		document.addEventListener("pointerdown", n, !0);
		let r = Ni(Ai.popover, () => !!Z.popover, () => Z.closePopover(!0));
		return () => {
			document.removeEventListener("pointerdown", n, !0), r();
		};
	}, [e]), !e) return null;
	let c = async (t, n) => {
		if (!a) {
			o(!0);
			try {
				let i = n === void 0 ? r : n;
				await t.run(i) !== !1 && (vo.delete(e.key), Z.closePopover(!0));
			} finally {
				o(!1);
			}
		}
	};
	return /* @__PURE__ */ Q("div", {
		ref: t,
		class: "popover",
		role: "dialog",
		"aria-modal": "false",
		"aria-label": e.title || "Dialog",
		style: {
			position: "fixed",
			zIndex: 60
		},
		children: [
			e.title && /* @__PURE__ */ Q("div", {
				class: "pop-head",
				children: [/* @__PURE__ */ Q("div", {
					class: "pop-title",
					children: e.title
				}), /* @__PURE__ */ Q("button", {
					class: "icon-btn",
					type: "button",
					"aria-label": "Close",
					onClick: () => Z.closePopover(!0),
					children: /* @__PURE__ */ Q($, { name: "close" })
				})]
			}),
			/* @__PURE__ */ Q("div", {
				class: "pop-body",
				children: [
					e.body && /* @__PURE__ */ Q("p", {
						class: "pop-text",
						children: e.body
					}),
					e.html && /* @__PURE__ */ Q("div", { dangerouslySetInnerHTML: { __html: e.html } }),
					e.quick && e.quick.length > 0 && /* @__PURE__ */ Q("div", {
						class: "chips",
						role: "group",
						"aria-label": "Quick replies",
						children: e.quick.map((t) => /* @__PURE__ */ Q("button", {
							type: "button",
							class: "chip",
							onClick: () => {
								i(t), vo.set(e.key, t), e.actions?.[0] && c(e.actions[0], t);
							},
							children: t
						}, t))
					}),
					e.field && /* @__PURE__ */ Q("textarea", {
						ref: n,
						class: "field",
						rows: e.rows || 3,
						placeholder: e.placeholder || "",
						"aria-label": e.fieldLabel || e.title || "Reply",
						value: r,
						onInput: (t) => {
							let n = t.currentTarget.value;
							i(n), vo.set(e.key, n);
						},
						onKeyDown: (t) => {
							t.key === "Enter" && (t.ctrlKey || t.metaKey) && e.actions?.[0] && (t.preventDefault(), c(e.actions[0]));
						}
					})
				]
			}),
			/* @__PURE__ */ Q("div", {
				class: "pop-foot",
				children: [(e.actions || []).map((e, t) => /* @__PURE__ */ Q("button", {
					type: "button",
					class: `btn sm${e.cls ? ` ${e.cls}` : ""}`,
					disabled: a,
					onClick: () => c(e),
					children: e.label
				}, t)), /* @__PURE__ */ Q("button", {
					class: "btn sm",
					type: "button",
					onClick: () => Z.closePopover(!0),
					children: e.closeLabel || (e.actions?.length ? "Cancel" : "Close")
				})]
			})
		]
	});
}
function ko(e, t) {
	if (!e || !t) return "";
	let n = t.toLowerCase().split(/[^a-z0-9_-]+/).filter((e) => e.length >= 3);
	if (!n.length) return "";
	let r = null, i = 0, a = !1;
	for (let t of e.blocks || []) {
		if (t.id.startsWith("_")) continue;
		let e = `${t.id} ${t.name} ${(t.keywords || []).join(" ")}`.toLowerCase(), o = 0;
		for (let t of n) e.includes(t) && o++;
		o > i ? (i = o, r = t.id, a = !1) : o > 0 && o === i && (a = !0);
	}
	return i > 0 && !a ? r : "";
}
function Ao() {
	let e = X(), n = e.newItemAnchor, r = J(null), i = J(null), [a, o] = K(yo.kind), [s, c] = K(yo.title), [l, u] = K(yo.detail), [d, f] = K(yo.block), [p, m] = K(!1);
	if (q(() => {
		if (!n) return;
		let r = e.selected && e.selected !== t && !e.selected.startsWith("_") ? e.selected : yo.block || e.board?.blocks?.find((e) => !e.id.startsWith("_"))?.id || "";
		o(yo.kind), c(yo.title), u(yo.detail), f(r), m(!!e.selected && !e.selected.startsWith("_"));
	}, [n]), ra(() => {
		if (!n || !r.current) return;
		let e = r.current, t = n.getBoundingClientRect(), a = e.offsetWidth || 340, o = Math.max(8, Math.min(innerWidth - a - 8, t.right - a));
		e.style.left = `${Math.round(o)}px`, e.style.top = `${Math.round(t.bottom + 6)}px`, i.current?.focus();
	}, [n]), q(() => {
		if (!n) return;
		let e = (e) => {
			r.current?.contains(e.target) || n.contains?.(e.target) || Z.closeNewItem(!1);
		};
		document.addEventListener("pointerdown", e, !0);
		let t = Ni(Ai.popover, () => !!Z.newItemAnchor, () => Z.closeNewItem(!0));
		return () => {
			document.removeEventListener("pointerdown", e, !0), t();
		};
	}, [n]), !n || !e.board) return null;
	let h = (e.board.blocks || []).filter((e) => !e.id.startsWith("_")), g = async (e) => {
		e?.preventDefault();
		let t = s.trim();
		t && await Z.act.addItem({
			kind: a,
			title: t,
			...l.trim() ? { detail: l.trim() } : {},
			...d ? { block: d } : {}
		}) && (yo.title = "", yo.detail = "", c(""), u(""), Z.closeNewItem(!0));
	};
	return /* @__PURE__ */ Q("form", {
		ref: r,
		class: "popover new-item",
		role: "dialog",
		"aria-modal": "false",
		"aria-label": "New Item",
		style: {
			position: "fixed",
			zIndex: 60
		},
		onSubmit: g,
		children: [
			/* @__PURE__ */ Q("div", {
				class: "pop-head",
				children: [/* @__PURE__ */ Q("div", {
					class: "pop-title",
					children: "New item"
				}), /* @__PURE__ */ Q("button", {
					class: "icon-btn",
					type: "button",
					"aria-label": "Close",
					onClick: () => Z.closeNewItem(!0),
					children: /* @__PURE__ */ Q($, { name: "close" })
				})]
			}),
			/* @__PURE__ */ Q("div", {
				class: "pop-body",
				children: [
					/* @__PURE__ */ Q("div", {
						class: "ni-row",
						children: [/* @__PURE__ */ Q(no, {
							"aria-label": "Kind",
							value: a,
							onChange: (e) => {
								let t = e.currentTarget.value;
								o(t), yo.kind = t;
							},
							children: [/* @__PURE__ */ Q("option", {
								value: "bug",
								children: "Bug"
							}), /* @__PURE__ */ Q("option", {
								value: "task",
								children: "Task"
							})]
						}), /* @__PURE__ */ Q(no, {
							"aria-label": "Block",
							value: d,
							onChange: (e) => {
								let t = e.currentTarget.value;
								f(t), yo.block = t, m(!0);
							},
							children: [/* @__PURE__ */ Q("option", {
								value: "",
								children: "No block yet"
							}), h.map((e) => /* @__PURE__ */ Q("option", {
								value: e.id,
								children: e.name
							}, e.id))]
						})]
					}),
					/* @__PURE__ */ Q("input", {
						ref: i,
						class: "field",
						type: "text",
						placeholder: "What needs fixing or doing?",
						"aria-label": "Title",
						value: s,
						onInput: (t) => {
							let n = t.currentTarget.value;
							if (c(n), yo.title = n, !p) {
								let t = ko(e.board, n);
								t && (f(t), yo.block = t);
							}
						}
					}),
					/* @__PURE__ */ Q("textarea", {
						class: "field",
						rows: 3,
						placeholder: "Details (optional)",
						"aria-label": "Details",
						value: l,
						onInput: (e) => {
							let t = e.currentTarget.value;
							u(t), yo.detail = t;
						},
						onKeyDown: (e) => {
							e.key === "Enter" && (e.ctrlKey || e.metaKey) && (e.preventDefault(), g());
						}
					})
				]
			}),
			/* @__PURE__ */ Q("div", {
				class: "pop-foot",
				children: [/* @__PURE__ */ Q("button", {
					class: "btn sm confirm",
					type: "submit",
					disabled: !s.trim(),
					children: "Add"
				}), /* @__PURE__ */ Q("button", {
					class: "btn sm",
					type: "button",
					onClick: () => Z.closeNewItem(!0),
					children: "Cancel"
				})]
			})
		]
	});
}
// src/ui/components/Toasts.jsx
var jo = 6500;
function Mo({ inMap: e = !0 }) {
	let [t, n] = K([]), r = J(/* @__PURE__ */ new Map()), i = (e) => {
		clearTimeout(r.current.get(e)), r.current.delete(e), n((t) => t.map((t) => t.id === e ? {
			...t,
			out: !0
		} : t)), setTimeout(() => {
			n((t) => t.filter((t) => t.id !== e));
		}, 300);
	}, a = (e) => {
		clearTimeout(r.current.get(e)), r.current.set(e, setTimeout(() => i(e), jo));
	};
	return q(() => (Ri((e) => (n((t) => [...t, {
		...e,
		out: !1
	}]), a(e.id), () => i(e.id))), () => {
		Ri(null);
		for (let e of r.current.values()) clearTimeout(e);
		r.current.clear();
	}), []), t.length ? /* @__PURE__ */ Q("div", {
		class: `toasts${e ? " in-map" : ""}`,
		role: "status",
		"aria-live": "polite",
		children: t.map((e) => /* @__PURE__ */ Q("div", {
			class: `toast ${e.kind}${e.out ? " out" : ""}`,
			onPointerEnter: () => clearTimeout(r.current.get(e.id)),
			onPointerLeave: () => a(e.id),
			onClick: () => i(e.id),
			children: [
				/* @__PURE__ */ Q("span", {
					class: "toast-text",
					children: e.text
				}),
				e.action && /* @__PURE__ */ Q("button", {
					class: "btn sm toast-act",
					type: "button",
					onClick: (t) => {
						t.stopPropagation(), e.action.run(), i(e.id);
					},
					children: e.action.label
				}),
				/* @__PURE__ */ Q("button", {
					class: "toast-close",
					type: "button",
					"aria-label": "Dismiss",
					title: "Dismiss",
					onClick: (t) => {
						t.stopPropagation(), i(e.id);
					},
					children: /* @__PURE__ */ Q($, { name: "close" })
				})
			]
		}, e.id))
	}) : null;
}
// src/ui/components/WorktreeBar.jsx
var No = {
	vscode: ["VS Code", "vscode://file"],
	cursor: ["Cursor", "cursor://file"],
	zed: ["Zed", "zed://file"]
}, Po = {
	ok: "dot-ok",
	info: "dot-ok",
	warn: "dot-warn",
	danger: "dot-danger"
};
function Fo() {
	let e = X(), [t, n] = K(() => Ti("queuebox.editor", "vscode")), r = e.worktrees, i = e.view, a = e.viewNow;
	if (!r || r.list.length < 2 || !i) return /* @__PURE__ */ Q("div", {
		class: "wt-bar",
		id: "wt-bar",
		hidden: !0
	});
	let o = e.mergeRows || [], s = new Map(o.map((e) => [e.entry.worktree, e])), c = o.filter((e) => e.entry.status === "ready").map((e) => e.entry.worktree), l = new Set((r.clashes || []).flatMap((e) => [e.a, e.b])), u = r.list.find((t) => t.name === e.focusWt) || null, d = Object.hasOwn(No, t) ? t : Object.keys(No)[0];
	return /* @__PURE__ */ Q("div", {
		class: "wt-bar",
		id: "wt-bar",
		children: [/* @__PURE__ */ Q("div", {
			class: "wt-tabs",
			role: "tablist",
			"aria-label": "Worktrees",
			children: [/* @__PURE__ */ Q("button", {
				type: "button",
				class: "wt-tab all",
				"data-wt": "",
				"aria-pressed": String(!e.focusWt),
				onClick: () => e.focus(null),
				children: "All"
			}), r.list.map((t) => {
				let n = t.agents || [], a = n.length === 1 ? {
					"--ac": H(i, n[0]),
					"--aci": Si(i, n[0])
				} : void 0, o = [t.ahead ? `↑${t.ahead}` : "", t.behind ? `↓${t.behind}` : ""].filter(Boolean).join(" "), s = c.indexOf(t.name), u = t.conflicts?.length ? `Conflicts with ${r.base}` : l.has(t.name) ? "Conflicts with another branch" : "", d = j(i, t);
				return /* @__PURE__ */ Q("button", {
					type: "button",
					class: "wt-tab",
					"data-wt": t.name,
					"aria-pressed": String(e.focusWt === t.name),
					style: a,
					onClick: () => e.focus(t.name),
					children: [
						n.length ? n.slice(0, 3).map((e) => /* @__PURE__ */ Q("span", {
							class: "disc",
							style: {
								"--ac": H(i, e),
								"--aci": Si(i, e)
							},
							children: /* @__PURE__ */ Q(eo, { agent: i.agents[e] })
						}, e)) : /* @__PURE__ */ Q("span", {
							class: "disc plain",
							children: /* @__PURE__ */ Q($, { name: "branch" })
						}),
						/* @__PURE__ */ Q("span", {
							class: "wt-name",
							children: d
						}),
						o && /* @__PURE__ */ Q("span", {
							class: "wt-meta",
							children: o
						}),
						t.dirty && /* @__PURE__ */ Q("i", {
							class: "wt-dirty",
							title: "Uncommitted work"
						}),
						u && /* @__PURE__ */ Q("span", {
							class: "wt-conflict",
							title: u,
							children: /* @__PURE__ */ Q($, { name: "conflict" })
						}),
						s >= 0 && /* @__PURE__ */ Q("span", {
							class: "wt-q",
							title: "Place in the merge queue",
							children: ["#", s + 1]
						})
					]
				}, t.name);
			})]
		}), u && (() => {
			let t = s.get(u.name), i = t && t.entry.status === "ready";
			return /* @__PURE__ */ Q("div", {
				class: "wt-detail",
				children: [
					/* @__PURE__ */ Q("code", {
						class: "wt-path",
						"data-copy-path": !0,
						title: "Copy the path",
						onClick: () => zi(u.path, "Copied the path."),
						children: u.path
					}),
					/* @__PURE__ */ Q("span", {
						class: "wt-branch",
						children: [/* @__PURE__ */ Q($, { name: "branch" }), u.branch || ""]
					}),
					u.add || u.del ? /* @__PURE__ */ Q("span", {
						class: "num",
						title: `Lines changed against ${r.base}`,
						children: [
							"+",
							u.add,
							" −",
							u.del
						]
					}) : null,
					u.lastCommit && /* @__PURE__ */ Q("span", {
						class: "wt-last",
						title: u.lastCommit.subject,
						children: /* @__PURE__ */ Q(to, {
							at: u.lastCommit.ts,
							now: a
						})
					}),
					/* @__PURE__ */ Q("span", { class: "spacer" }),
					!u.main && (i ? /* @__PURE__ */ Q(I, { children: [/* @__PURE__ */ Q("span", {
						class: "wt-verdict",
						children: [/* @__PURE__ */ Q("i", { class: Po[t.level] }), t.verdict]
					}), /* @__PURE__ */ Q("button", {
						class: "btn",
						type: "button",
						"data-unready": !0,
						onClick: () => e.act.mergeUnready(u.name),
						children: "Unqueue"
					})] }) : /* @__PURE__ */ Q("button", {
						class: "btn",
						type: "button",
						"data-ready": !0,
						onClick: () => e.act.mergeReady(u),
						children: "Queue Merge"
					})),
					/* @__PURE__ */ Q("button", {
						class: "btn",
						type: "button",
						"data-start": !0,
						title: "Start a Claude Code session here that takes the next queued work",
						onClick: () => e.startAgent(u.name),
						children: "Start an agent here"
					}),
					/* @__PURE__ */ Q("button", {
						class: "btn",
						type: "button",
						"data-copy-cd": !0,
						onClick: () => zi(`cd "${u.path}"`, "Copied the cd command."),
						children: [/* @__PURE__ */ Q($, { name: "copy" }), "cd"]
					}),
					/* @__PURE__ */ Q("span", {
						class: "wt-open",
						children: [/* @__PURE__ */ Q(no, {
							id: "wt-editor",
							"aria-label": "Editor",
							value: d,
							onChange: (e) => {
								let t = e.currentTarget.value;
								n(t), Ei("queuebox.editor", t);
							},
							children: Object.entries(No).map(([e, [t]]) => /* @__PURE__ */ Q("option", {
								value: e,
								children: t
							}, e))
						}), /* @__PURE__ */ Q("a", {
							class: "btn",
							href: `${No[d][1]}${encodeURI(u.path)}`,
							children: "Open"
						})]
					})
				]
			});
		})()]
	});
}
function Io() {
	let t = X(), n = J(null), r = J(!1), i = J(null), [a, o] = K(null), s = t.worktrees, c = t.view, l = t.viewNow, u = t.mergeRows || [];
	if (!s || !c || !u.length) return /* @__PURE__ */ Q("div", {
		class: "merge-host",
		hidden: !0
	});
	let d = u.filter((e) => e.entry.status === "ready"), f = d.map((e) => e.entry.worktree), p = (e, i) => {
		if (i.key !== "ArrowUp" && i.key !== "ArrowDown" || (i.preventDefault(), r.current)) return;
		let a = f.indexOf(e), o = i.key === "ArrowUp" ? a - 1 : a + 1;
		o < 0 || o >= f.length || (r.current = !0, t.act.mergeMove(e, o).finally(() => {
			r.current = !1, n.current?.querySelector(`.mq-grip[data-name="${CSS.escape(e)}"]`)?.focus();
		}));
	};
	return /* @__PURE__ */ Q("div", {
		class: "merge-host",
		ref: n,
		children: /* @__PURE__ */ Q("section", {
			class: "win mq",
			"data-win": "merge",
			children: [/* @__PURE__ */ Q("div", {
				class: "win-head",
				children: [
					/* @__PURE__ */ Q("span", {
						class: "disc plain",
						children: /* @__PURE__ */ Q($, { name: "branch" })
					}),
					/* @__PURE__ */ Q("div", {
						class: "win-name",
						children: "Merge queue"
					}),
					/* @__PURE__ */ Q("span", {
						class: "win-count",
						title: "The branch these merge into",
						children: s.base
					})
				]
			}), /* @__PURE__ */ Q("ol", {
				class: "mq-list",
				children: u.map((n) => {
					let r = n.entry.status === "ready", s = d.indexOf(n), u = n.entry.agent && c.agents[n.entry.agent] ? n.entry.agent : n.wt?.agents?.length === 1 ? n.wt.agents[0] : null, m = u && u !== e ? {
						"--ac": H(c, u),
						"--aci": Si(c, u)
					} : void 0, h = n.checks.map((e) => `${e.text}${e.files ? `: ${e.files.slice(0, 4).join(", ")}${e.files.length > 4 ? ", …" : ""}` : ""}`).join("\n"), g = r && d.length > 1, _ = a?.name === n.entry.worktree ? a.pos === "bottom" ? " over-bottom" : " over-top" : "", v = n.entry.worktree;
					return /* @__PURE__ */ Q("li", {
						class: `mq-row lvl-${r ? n.level : "done"}${t.focusWt === v ? " focus" : ""}${_}`,
						"data-mq": v,
						draggable: g || void 0,
						style: m,
						onClick: (e) => {
							e.target.closest("button, .mq-grip") || t.focus(v);
						},
						onDragStart: (e) => {
							g && (i.current = v, e.dataTransfer.effectAllowed = "move", e.dataTransfer.setData("text/plain", v));
						},
						onDragOver: (e) => {
							if (!i.current || !g) return;
							if (e.preventDefault(), i.current === v) {
								o(null);
								return;
							}
							let t = e.currentTarget.getBoundingClientRect(), n = e.clientY > t.top + t.height / 2 ? "bottom" : "top";
							o({
								name: v,
								pos: n
							});
						},
						onDrop: (e) => {
							if (!i.current || !g) return;
							e.preventDefault();
							let n = i.current, r = f.filter((e) => e !== n).indexOf(v);
							a?.name === v && a.pos === "bottom" && r++, o(null), i.current = null, v !== n && r >= 0 && t.act.mergeMove(n, r);
						},
						onDragEnd: () => {
							i.current = null, o(null);
						},
						children: [
							g ? /* @__PURE__ */ Q("button", {
								class: "mq-grip",
								type: "button",
								"data-name": v,
								"aria-label": `Reorder ${n.label}`,
								title: "Drag, or use the arrow keys",
								onKeyDown: (e) => p(v, e),
								children: /* @__PURE__ */ Q($, { name: "grip" })
							}) : /* @__PURE__ */ Q("span", {}),
							/* @__PURE__ */ Q("span", {
								class: "mq-pos",
								children: r ? s + 1 : /* @__PURE__ */ Q($, { name: "check" })
							}),
							/* @__PURE__ */ Q("span", {
								class: "disc",
								children: yi(n.label)
							}),
							/* @__PURE__ */ Q("span", {
								class: "mq-name",
								title: n.entry.branch || v,
								children: n.label
							}),
							/* @__PURE__ */ Q("span", {
								class: "mq-verdict",
								children: r ? /* @__PURE__ */ Q(I, { children: [/* @__PURE__ */ Q("i", { class: Po[n.level] }), /* @__PURE__ */ Q("span", { children: n.verdict })] }) : /* @__PURE__ */ Q("span", { children: ["Merged ", /* @__PURE__ */ Q(to, {
									at: n.entry.landedAt,
									now: l
								})] })
							}),
							!r || t.replayTs ? /* @__PURE__ */ Q("span", {}) : n.level === "danger" ? /* @__PURE__ */ Q("button", {
								class: "btn sm",
								type: "button",
								"data-mq-act": "fix",
								onClick: () => t.act.askFix(v),
								children: "Ask To Fix"
							}) : n.checks.some((e) => e.action === "rebase") ? /* @__PURE__ */ Q("button", {
								class: "btn sm",
								type: "button",
								"data-mq-act": "rebase",
								onClick: () => t.act.askRebase(v),
								children: "Rebase"
							}) : s === 0 && n.level === "ok" ? /* @__PURE__ */ Q("button", {
								class: "btn sm confirm",
								type: "button",
								"data-mq-act": "merge",
								title: "Copy the merge command",
								onClick: () => t.act.copyMerge(v),
								children: "Merge"
							}) : /* @__PURE__ */ Q("span", {}),
							r && h && /* @__PURE__ */ Q("div", {
								class: "mq-why",
								children: h
							})
						]
					}, v);
				})
			})]
		})
	});
}
// src/ui/components/MapCanvas.jsx
var Lo = .2, Ro = 2.5, zo = .1, Bo = 1.4, Vo = 12, Ho = 36e5, Uo = ".wt-bar, .map-ctrl, .map-mini, .district-label, button, input, select, textarea, a, [contenteditable]", Wo = (e) => Number.isFinite(e) ? Math.max(Lo, Math.min(Ro, e)) : 1, Go = (e) => Wo(Math.round(Wo(e) / zo + 1e-9) * zo), Ko = () => typeof matchMedia == "function" && matchMedia("(max-width: 860px)").matches;
function qo(e) {
	let t = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaMode === 2 ? e.deltaY * 400 : e.deltaY;
	return Math.max(-.24, Math.min(.24, -t * .0028));
}
function Jo(e, t = Vo) {
	let n = [...e].sort((e, t) => (e.rank ?? 0) - (t.rank ?? 0) || e.x + e.y - (t.x + t.y)), r = [];
	for (let e of n) {
		for (let n = 0; n < 1e3; n++) {
			let n = null, i = 0;
			for (let a of r) {
				let r = Math.min(e.x + e.w + t, a.x + a.w + t) - Math.max(e.x, a.x), o = Math.min(e.y + e.h + t, a.y + a.h + t) - Math.max(e.y, a.y);
				r > 0 && o > 0 && r * o > i && (i = r * o, n = a);
			}
			if (!n) break;
			let a = n.x + n.w + t - e.x, o = n.y + n.h + t - e.y;
			a <= o ? e.x += a : e.y += o;
		}
		r.push(e);
	}
	return e;
}
function Yo(e) {
	if (!e) return {
		list: [],
		roots: []
	};
	let n = [...e.districts || []];
	!n.some((e) => e.id === "_unmapped") && e.blocks?.some((e) => e.id === t) && n.push({
		id: "_unmapped",
		name: "Unmapped files"
	});
	let r = /* @__PURE__ */ new Map(), i = n.map((e) => {
		let t = {
			...e,
			own: [],
			blocks: [],
			kids: [],
			up: null,
			depth: 0
		};
		return r.set(e.id, t), t;
	});
	for (let e of i) e.parent && r.has(e.parent) && (e.up = r.get(e.parent), e.up.kids.push(e));
	for (let e of i) for (let t = e.up; t; t = t.up) e.depth++;
	for (let t of e.blocks || []) {
		let e = r.get(t.district) || r.get("_unmapped") || i[0];
		if (e) {
			e.own.push(t.id);
			for (let n = e; n; n = n.up) n.blocks.push(t.id);
		}
	}
	return {
		list: i,
		roots: i.filter((e) => !e.up),
		byId: r
	};
}
function Xo({ onRegisterTileMenu: n }) {
	let r = X(), i = J(null), a = J(null), o = J(null), s = J(null), [c, l] = K(() => new Set(Ti("queuebox.collapsed", []))), [f, m] = K(null), [h, _] = K(0), v = J(Ti("queuebox.pan", {})), y = J({
		x: Number(v.current.x) || 0,
		y: Number(v.current.y) || 0,
		zoom: Number.isFinite(Number(v.current.zoom)) ? Wo(Number(v.current.zoom)) : NaN,
		fitted: v.current.fitted !== !1,
		rawZoom: NaN,
		lastZoom: NaN
	}), b = J(null), x = J(null), C = J([]), w = J([]), T = J({
		scale: 1,
		ox: 0,
		oy: 0
	}), E = J(""), O = J(0), k = r.view, ee = r.viewNow, A = r.board, { list: te, roots: j } = Yo(A), M = /* @__PURE__ */ new Map();
	if (k) for (let e of A?.blocks || []) {
		let t = k.blocks[e.id], n = !!(t?.holder || t?.queued?.whole), i = r.wtIndex?.byBlock?.get(e.id);
		M.set(e.id, !!r.activeOnly && !ho(k, e.id, ee, r.selected, i) && !n);
	}
	let N = (e) => {
		l((t) => {
			let n = new Set(t);
			return n.has(e) ? n.delete(e) : n.add(e), Ei("queuebox.collapsed", [...n]), E.current = "", n;
		});
	}, P = (e) => e ? JSON.parse(JSON.stringify(e)) : null, F = () => b.current || A?.layout?.districts || null, ne = (e) => {
		C.current.push(e), C.current.length > 20 && C.current.shift(), w.current.length = 0;
	}, re = async (e, t) => (b.current = null, await Z.boardOp({
		op: "layout",
		districts: e
	}) ? (E.current = "", _((e) => e + 1), t && U(t), !0) : !1), ie = async () => {
		if (!C.current.length) return;
		let e = C.current.pop();
		w.current.push(P(F())), await re(e, "Undone.") || w.current.pop();
	}, ae = async () => {
		if (!w.current.length) return;
		let e = w.current.pop();
		C.current.push(P(F())), await re(e, "Redone.") || C.current.pop();
	}, oe = async () => {
		let e = P(F());
		!e || !Object.keys(e).length ? me() : (ne(e), await re(null) && (me(), U("Tidied the map.", "info", { action: {
			label: "Undo",
			run: () => ie()
		} })));
	}, se = () => {
		let e = y.current;
		Ei("queuebox.pan", {
			x: Math.round(e.x),
			y: Math.round(e.y),
			zoom: e.zoom,
			fitted: e.fitted
		});
	}, ce = () => {
		let e = o.current, t = i.current, n = a.current, r = y.current;
		if (!e || !t || !n || Ko() || !Number.isFinite(r.zoom) || r.zoom <= 0) {
			e && (e.hidden = !0);
			return;
		}
		let s = n.getBoundingClientRect(), c = [...n.querySelectorAll(".district:not([hidden])")].filter((e) => e.offsetParent);
		if (!c.length) {
			e.hidden = !0;
			return;
		}
		let l = (e) => {
			let t = e.getBoundingClientRect();
			return {
				x: (t.left - s.left) / r.zoom,
				y: (t.top - s.top) / r.zoom,
				w: t.width / r.zoom,
				h: t.height / r.zoom
			};
		}, u = c.map((e) => ({
			el: e,
			id: e.dataset.district,
			...l(e)
		})), d = 12 * Ci(), f = Math.max(...u.map((e) => e.x + e.w)) + d, p = Math.max(...u.map((e) => e.y + e.h)) + d, m = t.querySelector(".wt-bar:not([hidden])")?.offsetHeight || 0, h = t.clientWidth, g = t.clientHeight - m, _ = r.x >= -1 && r.y >= -1 && r.x + f * r.zoom <= h + 1 && r.y + p * r.zoom <= g + 1;
		if (e.hidden = _, _) return;
		let v = {
			x: -r.x / r.zoom,
			y: -r.y / r.zoom,
			w: h / r.zoom,
			h: g / r.zoom
		}, b = Math.min(0, v.x), x = Math.min(0, v.y), S = Math.max(f, v.x + v.w), C = Math.max(p, v.y + v.h), w = 168 * Ci(), E = 104 * Ci(), D = Math.min(w / (S - b), E / (C - x)), O = (w - (S - b) * D) / 2 - b * D, k = (E - (C - x) * D) / 2 - x * D;
		T.current = {
			scale: D,
			ox: O,
			oy: k
		}, e.style.width = `${Math.round(w)}px`, e.style.height = `${Math.round(E)}px`;
		let ee = (e) => `left:${(O + e.x * D).toFixed(1)}px;top:${(k + e.y * D).toFixed(1)}px;width:${Math.max(1, e.w * D).toFixed(1)}px;height:${Math.max(1, e.h * D).toFixed(1)}px`, A = [];
		for (let e of u) if (A.push(`<i class="mm-d" style="${ee(e)}"></i>`), !e.el.classList.contains("collapsed")) for (let t of e.el.querySelectorAll(":scope > .district-grid > .slot:not([hidden])")) {
			if (!t.offsetParent) continue;
			let e = t.dataset.slot, n = Z.view?.blocks?.[e]?.holder, r = n ? H(Z.view, n) : "";
			A.push(`<i class="mm-t${n ? " held" : ""}" style="${ee(l(t))}${r ? `;--mc:${r}` : ""}"></i>`);
		}
		A.push(`<div class="mm-view" style="left:${O + v.x * D}px;top:${k + v.y * D}px;width:${v.w * D}px;height:${v.h * D}px"></div>`), e.innerHTML = A.join("");
	}, le = () => {
		let e = a.current, t = i.current;
		if (!e || !t || Ko()) return;
		let n = y.current, r = t.querySelector(".wt-bar:not([hidden])")?.offsetHeight || 0;
		e.style.transform = `translate(${n.x}px, ${n.y}px) scale(${n.zoom})`;
		let o = 24 * Ci() * n.zoom;
		t.style.backgroundSize = `${o}px ${o}px`, t.style.backgroundPosition = `${n.x}px ${r + n.y}px`, t.dispatchEvent(new CustomEvent("map:pan")), ce();
	}, ue = () => {
		let e = a.current;
		if (!e) return {
			w: 100,
			h: 100
		};
		let t = 0, n = 0;
		for (let r of e.querySelectorAll(":scope > .shelf > .district:not([hidden]), :scope > .district:not([hidden])")) t = Math.max(t, r.offsetLeft + r.offsetWidth), n = Math.max(n, r.offsetTop + r.offsetHeight);
		let r = 12 * Ci();
		return {
			w: Math.max(60, t + r),
			h: Math.max(60, n + r)
		};
	}, de = () => {
		let e = i.current;
		if (!e || Ko()) return;
		let { w: t, h: n } = ue(), r = e.querySelector(".wt-bar:not([hidden])")?.offsetHeight || 0, a = Math.max(60, e.clientWidth), o = Math.max(60, e.clientHeight - r), s = y.current;
		s.zoom = Wo(Math.min(a / t, o / n, 1.5) * .97), s.fitted = !0, s.x = (a - t * s.zoom) / 2, s.y = (o - n * s.zoom) / 2, le(), se();
	}, fe = (e, t, n) => {
		let r = a.current;
		if (!r || Ko()) return;
		let i = y.current, o = Wo(e);
		if (!Number.isFinite(i.zoom) || Math.abs(o - i.zoom) < 1e-4) return;
		let s = r.getBoundingClientRect(), c = (t - s.left) / i.zoom, l = (n - s.top) / i.zoom;
		i.x += c * (i.zoom - o), i.y += l * (i.zoom - o), i.zoom = o, i.fitted = !1, le(), clearTimeout(O.current), O.current = setTimeout(se, 250);
	}, pe = (e) => {
		let t = i.current;
		if (!t) return;
		let n = t.getBoundingClientRect(), r = t.querySelector(".wt-bar:not([hidden])")?.offsetHeight || 0;
		fe((y.current.zoom || 1) * e, n.left + n.width / 2, n.top + r + (n.height - r) / 2);
	}, me = () => {
		E.current = "", he(), de();
	}, he = () => {
		let e = i.current, t = a.current;
		if (!e || !t || !A) return;
		let n = e.querySelector(".wt-bar:not([hidden])")?.offsetHeight || 0, r = /* @__PURE__ */ new Map();
		for (let e of t.querySelectorAll(".district[data-district]")) r.set(e.dataset.district, e);
		let o = (e) => {
			let t = e.blocks.filter((e) => !M.get(e)).length;
			return c.has(e.id) ? Math.min(1, t) : t;
		}, s = F(), l = te.map(o), u = `${e.clientWidth}x${e.clientHeight}x${n}x${l.join(",")}x${[...c].join(",")}x${s ? JSON.stringify(s) : ""}`;
		if (u === E.current) return;
		E.current = u;
		let d = j.filter((e) => o(e) > 0);
		t.classList.remove("free"), t.style.width = "", t.style.height = "";
		for (let e of r.values()) e.style.left = "", e.style.top = "";
		let f = (e, t) => {
			let n = r.get(e.id)?.querySelector(":scope > .district-grid");
			n && n.style.setProperty("--cols", String(t));
		}, p = () => {
			for (let e of [...te].sort((e, t) => e.depth - t.depth)) {
				if (!e.up) continue;
				let t = r.get(e.up.id)?.querySelector(":scope > .district-grid");
				f(e, t?.style.getPropertyValue("--cols") || "3");
			}
		};
		if (Ko()) {
			for (let e of te) f(e, 2);
			t.style.transform = "", e.style.backgroundSize = "", e.style.backgroundPosition = "";
			return;
		}
		let m = getComputedStyle(document.documentElement), h = Ci(), g = wi(m, "--unit-w", 128), _ = wi(m, "--unit-h", 44), v = wi(m, "--gap", 6), b = 18 * h, S = 34 * h, C = 12 * h, w = Math.max(120, e.clientWidth - 24 * h), T = d.map(o), D = T.length, O = (e, t) => {
			let n = Math.ceil(e / t);
			return n * g + (n - 1) * v + b;
		}, k = (e) => e * _ + (e - 1) * v + S, ee = Math.min(12, Math.max(1, ...T)), N = Array(D + 1).fill(null);
		N[D] = { h: 0 };
		for (let e = D - 1; e >= 0; e--) {
			for (let t = 1; t <= ee; t++) {
				let n = -C;
				for (let r = e; r < D && (n += C + O(T[r], t), !(n > w && (r > e || Math.ceil(T[r] / t) > 1))); r++) {
					let n = k(Math.max(...T.slice(e, r + 1).map((e) => Math.ceil(e / Math.ceil(e / t))))) + (r + 1 < D ? C : 0) + N[r + 1].h;
					(!N[e] || n < N[e].h - .5) && (N[e] = {
						h: n,
						end: r,
						R: t
					});
				}
			}
			if (!N[e]) {
				let t = Math.max(1, T[e]);
				N[e] = {
					h: k(t) + (e + 1 < D ? C : 0) + N[e + 1].h,
					end: e,
					R: t
				};
			}
		}
		let P = [];
		for (let e = 0; e < D;) {
			let { end: t, R: n } = N[e], r = d.slice(e, t + 1);
			r.forEach((t, r) => f(t, Math.max(1, Math.ceil(T[e + r] / n)))), P.push(r), e = t + 1;
		}
		for (let e of d) s?.[e.id]?.cols && f(e, s[e.id].cols);
		if (p(), s && Object.keys(s).length) {
			let e = 0, n = /* @__PURE__ */ new Map();
			for (let t of P) {
				let i = 0, a = 0;
				for (let o of t) {
					let t = r.get(o.id);
					t && (n.set(o.id, {
						x: i,
						y: e
					}), i += t.offsetWidth + C, a = Math.max(a, t.offsetHeight));
				}
				e += a + C;
			}
			let i = d.map((e) => {
				let t = r.get(e.id);
				if (!t) return null;
				let i = s[e.id], a = n.get(e.id) || {
					x: 0,
					y: 0
				};
				return {
					d: e,
					el: t,
					x: i ? i.x * h : a.x,
					y: i ? i.y * h : a.y,
					w: t.offsetWidth,
					h: t.offsetHeight,
					rank: e.id === x.current ? 0 : i ? 1 : 2
				};
			}).filter(Boolean);
			Jo(i, Vo * h), t.classList.add("free");
			let a = 0, o = 0;
			for (let e of i) e.el.style.left = `${e.x}px`, e.el.style.top = `${e.y}px`, a = Math.max(a, e.x + e.w), o = Math.max(o, e.y + e.h);
			t.style.width = `${a + 12 * h}px`, t.style.height = `${o + 12 * h}px`;
		} else {
			t.classList.add("free");
			let e = 12 * h, n = 0;
			for (let t of P) {
				let i = 12 * h, a = 0;
				for (let n of t) {
					let t = r.get(n.id);
					t && (t.style.left = `${i}px`, t.style.top = `${e}px`, i += t.offsetWidth + C, a = Math.max(a, t.offsetHeight));
				}
				n = Math.max(n, i - C), e += a + C;
			}
			t.style.width = `${n + 12 * h}px`, t.style.height = `${Math.max(0, e - C) + 12 * h}px`;
		}
		let ne = y.current;
		Number.isFinite(ne.zoom) && !ne.fitted ? le() : de();
	};
	ra(() => {
		he();
	}), q(() => {
		Z.mapApi = {
			refit() {
				E.current = "", requestAnimationFrame(() => he());
			},
			fitCamera: me,
			zoomBy: pe,
			tidy: oe,
			undo: ie,
			redo: ae,
			get zoom() {
				return Ko() || !Number.isFinite(y.current.zoom) ? 1 : y.current.zoom;
			}
		};
		let e = () => {
			E.current = "", he();
		};
		return window.addEventListener("resize", e), () => {
			Z.mapApi = null, window.removeEventListener("resize", e);
		};
	}, [
		A,
		c,
		r.activeOnly
	]);
	let ge = (e = !1) => {
		m((t) => (e && t?.returnTo && t.returnTo.focus?.(), null));
	}, I = (e, n, i, a) => {
		if (!k?.blocks?.[e]) return;
		let o = k.blocks[e], s = [{
			label: "Details",
			run: () => Z.select(e)
		}];
		!r.replayTs && e !== t && (o.holder && s.push({
			label: "Release",
			run: () => Z.act.release(e)
		}), o.queued ? s.push({
			label: "Unqueue",
			run: () => Z.act.unqueue(e)
		}) : s.push({
			label: "Queue",
			run: () => Z.act.queue(e)
		}), s.push({
			label: o.frozen ? "Unfreeze" : "Freeze",
			run: () => Z.act.freeze(e, !o.frozen)
		}), s.push({ sep: !0 }), s.push({
			label: "Split Block…",
			run: () => Z.openPopover({
				key: `split:${e}`,
				anchor: a,
				title: `Split ${Z.nameOf(e)}`,
				body: "Name the new block (paths can be adjusted in board.json).",
				field: !0,
				rows: 1,
				placeholder: "New block name",
				actions: [{
					label: "Split",
					cls: "confirm",
					run: (t) => t.trim() ? Z.boardOp({
						op: "split",
						block: e,
						name: t.trim()
					}, `Split ${Z.nameOf(e)}.`) : !1
				}]
			})
		}), s.push({
			label: "Dissolve Block",
			run: () => Z.openPopover({
				key: `dissolve:${e}`,
				anchor: a,
				title: `Dissolve ${Z.nameOf(e)}?`,
				body: "Remove this block from the board? Its files become unmapped.",
				actions: [{
					label: "Dissolve",
					cls: "danger",
					run: () => Z.boardOp({
						op: "dissolve",
						block: e
					}, `Dissolved ${Z.nameOf(e)}.`)
				}]
			})
		})), m({
			x: n,
			y: i,
			items: s,
			returnTo: a
		});
	};
	q(() => {
		n?.(I);
	}), q(() => {
		if (!f) return;
		let e = (e) => {
			s.current?.contains(e.target) || ge(!1);
		};
		document.addEventListener("pointerdown", e, !0);
		let t = Ni(Ai.menu, () => !!f, () => ge(!0));
		return () => {
			document.removeEventListener("pointerdown", e, !0), t();
		};
	}, [f]), q(() => {
		let e = i.current;
		if (!e) return;
		let t = null, n = !1, r = !1, o = /* @__PURE__ */ new Map(), s = null, c = 0, l = () => {
			let [e, t] = [...o.values()];
			return {
				x: (e.x + t.x) / 2,
				y: (e.y + t.y) / 2,
				d: Math.hypot(e.x - t.x, e.y - t.y) || 1
			};
		}, u = (e) => {
			if (e.code === "Space" && !Ko() && !e.target.closest?.("input, textarea, select, button, a, [contenteditable], [role=\"button\"], [role=\"menuitem\"]")) {
				e.preventDefault(), n = !0;
				return;
			}
			if (!(e.ctrlKey || e.metaKey) || e.altKey || Ko() || e.target.closest?.("input, textarea, select, [contenteditable]")) return;
			let t = e.key.toLowerCase();
			t === "z" && !e.shiftKey && C.current.length ? (e.preventDefault(), ie()) : (t === "z" && e.shiftKey || t === "y") && w.current.length && (e.preventDefault(), ae());
		}, d = (e) => {
			e.code === "Space" && (n = !1);
		}, f = () => {
			n = !1;
		}, p = (r) => {
			if (r.pointerType === "touch" && !Ko()) {
				if (o.set(r.pointerId, {
					x: r.clientX,
					y: r.clientY
				}), o.size === 2 && Number.isFinite(y.current.zoom)) {
					t = null, e.classList.remove("panning"), document.dispatchEvent(new PointerEvent("pointercancel"));
					let n = l(), r = a.current.getBoundingClientRect(), i = y.current;
					s = {
						z0: i.zoom,
						m0: n,
						left: r.left - i.x,
						top: r.top - i.y,
						ox: n.x - r.left,
						oy: n.y - r.top
					}, ge(!1);
				}
			} else if (n && !Ko() && !t && r.button === 0 && !r.target.closest(".wt-bar, .map-ctrl")) {
				r.stopPropagation(), r.preventDefault();
				let e = y.current;
				t = {
					id: r.pointerId,
					x: r.clientX,
					y: r.clientY,
					px: e.x,
					py: e.y,
					panning: !1,
					slop: 4
				};
			}
		}, m = (e) => {
			if (Ko() || t || e.target.closest(Uo)) return;
			let n = !!e.target.closest(".tile");
			if (e.pointerType === "mouse" ? !(e.button === 1 || e.button === 0 && !n) : !e.isPrimary) return;
			let r = y.current;
			t = {
				id: e.pointerId,
				x: e.clientX,
				y: e.clientY,
				px: r.x,
				py: r.y,
				panning: !1,
				slop: e.pointerType === "mouse" ? 4 : 9
			};
		}, h = (n) => {
			if (o.has(n.pointerId) && (o.set(n.pointerId, {
				x: n.clientX,
				y: n.clientY
			}), s && o.size === 2)) {
				let e = l(), t = Wo(s.z0 * (e.d / s.m0.d)), n = y.current;
				n.x = e.x - s.left - s.ox * (t / s.z0), n.y = e.y - s.top - s.oy * (t / s.z0), n.zoom = t, n.fitted = !1, le();
				return;
			}
			if (!t || n.pointerId !== t.id || s) return;
			if (Z.dnd?.active) return g();
			let r = n.clientX - t.x, i = n.clientY - t.y;
			if (!t.panning) {
				if (Math.hypot(r, i) < t.slop) return;
				t.panning = !0, ge(!1), e.classList.add("panning");
				try {
					e.setPointerCapture(n.pointerId);
				} catch {}
			}
			let a = y.current;
			a.fitted = !1, a.x = t.px + r, a.y = t.py + i, le();
		}, g = (n) => {
			n && o.delete(n.pointerId) && s && (s = null, c = Date.now(), se()), !t || n && n.pointerId !== t.id || (t.panning && (r = !0, setTimeout(() => r = !1, 0), se()), e.classList.remove("panning"), t = null);
		}, _ = (e) => {
			(Date.now() - c <= 400 || r) && (r = !1, e.stopPropagation(), e.preventDefault());
		}, v = (e) => {
			e.button === 1 && !Ko() && e.preventDefault();
		}, b = (e) => {
			if (Ko() || e.target.closest(".wt-bar")) return;
			e.preventDefault();
			let t = y.current;
			Number.isFinite(t.zoom) && (t.zoom !== t.lastZoom && (t.rawZoom = t.zoom), t.rawZoom = Wo(t.rawZoom * (1 + qo(e))), t.lastZoom = Go(t.rawZoom), fe(t.lastZoom, e.clientX, e.clientY));
		};
		return document.addEventListener("keydown", u), document.addEventListener("keyup", d), window.addEventListener("blur", f), e.addEventListener("pointerdown", p, !0), e.addEventListener("pointerdown", m), e.addEventListener("pointermove", h), e.addEventListener("pointerup", g), e.addEventListener("pointercancel", g), e.addEventListener("lostpointercapture", g), e.addEventListener("click", _, !0), e.addEventListener("mousedown", v), e.addEventListener("wheel", b, { passive: !1 }), () => {
			document.removeEventListener("keydown", u), document.removeEventListener("keyup", d), window.removeEventListener("blur", f), e.removeEventListener("pointerdown", p, !0), e.removeEventListener("pointerdown", m), e.removeEventListener("pointermove", h), e.removeEventListener("pointerup", g), e.removeEventListener("pointercancel", g), e.removeEventListener("lostpointercapture", g), e.removeEventListener("click", _, !0), e.removeEventListener("mousedown", v), e.removeEventListener("wheel", b);
		};
	}, []);
	let _e = (e, t) => {
		if (Ko() || t.button !== 0 || r.replayTs || e.up || e.id.startsWith("_")) return;
		let n = a.current, i = t.currentTarget.closest(".district");
		if (!n || !i) return;
		t.stopPropagation();
		let o = t.clientX, s = t.clientY, c = i.offsetLeft, l = i.offsetTop, u = !1, d = P(F()), f = () => {
			let e = { ...F() || {} }, t = Ci();
			for (let r of n.querySelectorAll(":scope > .district:not([hidden])")) {
				let n = r.dataset.district, i = r.querySelector(":scope > .district-grid");
				e[n] = {
					x: Math.round(r.offsetLeft / t),
					y: Math.round(r.offsetTop / t),
					cols: Number(i?.style.getPropertyValue("--cols")) || 1
				};
			}
			return e;
		}, p = (e) => {
			let t = y.current.zoom || 1, n = (e.clientX - o) / t, r = (e.clientY - s) / t;
			!u && Math.hypot(n, r) < 4 || (u = !0, i.classList.add("lifting"), i.style.left = `${Math.max(0, c + n)}px`, i.style.top = `${Math.max(0, l + r)}px`);
		}, m = async () => {
			if (window.removeEventListener("pointermove", p), window.removeEventListener("pointerup", m), window.removeEventListener("pointercancel", m), i.classList.remove("lifting"), !u) return;
			x.current = e.id;
			let t = f();
			b.current = t, ne(d), await re(t), x.current = null;
		};
		window.addEventListener("pointermove", p), window.addEventListener("pointerup", m), window.addEventListener("pointercancel", m);
	}, ve = (e) => {
		let t = o.current, n = i.current;
		if (!t || !n) return;
		let r = t.getBoundingClientRect(), { ox: a, oy: s, scale: c } = T.current, l = (e.clientX - r.left - a) / c, u = (e.clientY - r.top - s) / c, d = n.querySelector(".wt-bar:not([hidden])")?.offsetHeight || 0, f = y.current;
		f.x = n.clientWidth / 2 - l * f.zoom, f.y = (n.clientHeight - d) / 2 - u * f.zoom, f.fitted = !1, le(), clearTimeout(O.current), O.current = setTimeout(se, 250);
	}, ye = (() => {
		if (!k || r.mode !== "live" || r.replayTs) return null;
		let t = Object.values(k.agents).filter((t) => t.id !== e && !t.leftAt && g(k, t.id, ee) !== "stale");
		if (!t.every((e) => d(k, e.id, ee))) return Z.idleHidden &&= !1, null;
		if (r.idleHidden) return null;
		let n = !t.length && !r.events.some((e) => e.type === "agent.join"), i = n ? "Welcome to QueueBox. Start an agent, file a first item, or open Help to see how the board works." : t.length ? "All agents are idle! Want to get something done?" : "No agents on the board yet. Want to start one?";
		return {
			fresh: n,
			hasAgents: t.length > 0,
			words: i
		};
	})(), be = (e) => {
		let t = c.has(e.id), n = e.blocks.filter((e) => !M.get(e)).length === 0, i = null;
		if (t && k) {
			i = {
				n: 0,
				conflict: 0,
				fail: 0,
				bug: 0,
				calls: 0,
				task: 0,
				frozen: 0,
				queued: 0,
				holders: /* @__PURE__ */ new Set(),
				match: !1,
				any: !1,
				selected: !1,
				lv: 0,
				lc: ""
			};
			let t = new Set((r.alertList || []).filter((e) => e.kind === "trespass" || e.kind === "frozen").map((e) => e.block)), n = r.focusWt ? r.wtIndex?.byTree?.get(r.focusWt) : null, a = r.focusWt ? r.worktrees?.list.find((e) => e.name === r.focusWt) : null;
			for (let o of e.blocks) {
				let e = k.blocks[o];
				if (!e) continue;
				let s = p(k, o), c = r.wtIndex?.byBlock?.get(o), l = c && (c.conflict || c.clash);
				i.n++, (t.has(o) || l) && i.conflict++, e.test && !e.test.ok && ee - e.test.ts < 6 * Ho && i.fail++, i.bug += s.bug, i.calls += s.decision + s.question, i.task += s.task, e.frozen && i.frozen++, e.queued && !e.holder && i.queued++, e.holder && i.holders.add(e.holder);
				let d = r.search ? r.search.matches.has(o) : !1, f = !n || n.has(o);
				r.search && d && (i.match = !0), r.search && !d || !f || (i.any = !0), r.selected === o && (i.selected = !0);
				let m = S(e, ee, Ho), h = 0, g = "";
				if (r.lens === "heat" && m) {
					let t = u(e, ee);
					h = t >= 2 ? 36 : t >= .8 ? 26 : t > .15 ? 16 : 0, g = H(k, m);
				}
				if (n?.has(o) && a?.agents?.length) {
					let e = D(k, a, o);
					g = e.length === 1 ? H(k, e[0]) : "var(--text-dim)", h = 26;
				}
				h > i.lv && (i.lv = h, i.lc = g);
			}
		}
		return /* @__PURE__ */ Q("section", {
			class: `district${e.up ? " nested" : ""}${t ? " collapsed" : ""}`,
			"data-district": e.id,
			hidden: n,
			children: [
				/* @__PURE__ */ Q("div", {
					class: "district-head",
					onContextMenu: (n) => {
						n.preventDefault(), m({
							x: n.clientX,
							y: n.clientY,
							returnTo: n.currentTarget,
							items: [{
								label: t ? "Expand District" : "Collapse District",
								run: () => N(e.id)
							}]
						});
					},
					children: [/* @__PURE__ */ Q("span", {
						class: "district-label",
						onPointerDown: (t) => _e(e, t),
						children: e.name
					}), /* @__PURE__ */ Q("button", {
						class: "icon-btn district-fold",
						type: "button",
						"aria-expanded": String(!t),
						"aria-label": `${t ? "Expand" : "Collapse"} ${e.name}`,
						title: t ? "Expand" : "Collapse to one card",
						onClick: () => N(e.id),
						children: /* @__PURE__ */ Q($, { name: "chev" })
					})]
				}),
				t && i && /* @__PURE__ */ Q("div", {
					class: `dsum${i.conflict ? " conflict" : ""}${i.selected ? " selected" : ""}${i.any ? "" : " dim"}${i.match ? " match" : ""}`,
					style: {
						"--lv": `${Math.round(i.lv)}%`,
						"--lc": i.lc || "var(--surface)"
					},
					title: "Collapsed district",
					onClick: () => N(e.id),
					children: [
						/* @__PURE__ */ Q("div", {
							class: "tile-name",
							children: e.name
						}),
						/* @__PURE__ */ Q("div", {
							class: "tile-badges",
							children: [
								/* @__PURE__ */ Q("span", {
									class: "badge",
									children: [i.n, " blocks"]
								}),
								i.conflict > 0 && /* @__PURE__ */ Q("span", {
									class: "badge danger",
									title: "Conflicts",
									children: [/* @__PURE__ */ Q($, { name: "conflict" }), i.conflict]
								}),
								i.fail > 0 && /* @__PURE__ */ Q("span", {
									class: "badge danger",
									title: "Failing tests",
									children: [/* @__PURE__ */ Q($, { name: "cross" }), i.fail]
								}),
								i.bug > 0 && /* @__PURE__ */ Q("span", {
									class: "badge danger",
									title: "Open bugs",
									children: [/* @__PURE__ */ Q($, { name: "bug" }), i.bug]
								}),
								i.calls > 0 && /* @__PURE__ */ Q("span", {
									class: "badge you",
									title: "Your call",
									children: [/* @__PURE__ */ Q($, { name: "decision" }), i.calls]
								}),
								i.task > 0 && /* @__PURE__ */ Q("span", {
									class: "badge",
									title: "Open tasks",
									children: [/* @__PURE__ */ Q($, { name: "task" }), i.task]
								}),
								i.queued > 0 && /* @__PURE__ */ Q("span", {
									class: "badge",
									title: "Up next",
									children: [/* @__PURE__ */ Q($, { name: "queue" }), i.queued]
								}),
								i.frozen > 0 && /* @__PURE__ */ Q("span", {
									class: "badge",
									title: "Frozen",
									children: [/* @__PURE__ */ Q($, { name: "lock" }), i.frozen]
								})
							]
						}),
						/* @__PURE__ */ Q("div", {
							class: "feet",
							children: [...i.holders].slice(0, 4).map((e) => /* @__PURE__ */ Q("i", {
								style: {
									"--fc": H(k, e),
									"--fci": Si(k, e)
								},
								title: "Reserves a block here",
								children: /* @__PURE__ */ Q(eo, { agent: k.agents[e] })
							}, e))
						})
					]
				}),
				/* @__PURE__ */ Q("div", {
					class: "district-grid",
					hidden: t,
					children: [e.own.map((e) => {
						let t = k?.blocks?.[e], n = !!(t?.holder || t?.queued?.whole);
						return /* @__PURE__ */ Q("div", {
							class: "slot",
							"data-slot": e,
							hidden: !!M.get(e),
							children: [/* @__PURE__ */ Q(_o, { id: e }), !n && /* @__PURE__ */ Q(go, {
								id: e,
								inTray: !1,
								onContextMenu: I
							})]
						}, e);
					}), e.kids.map(be)]
				})
			]
		}, e.id);
	};
	return /* @__PURE__ */ Q("main", {
		class: "map-wrap",
		id: "map-wrap",
		"data-drop": "map",
		"aria-label": "Blocks",
		ref: i,
		children: [
			/* @__PURE__ */ Q(Fo, {}),
			/* @__PURE__ */ Q("div", {
				class: "map",
				id: "map",
				ref: a,
				"data-lv": h,
				children: r.bootError ? /* @__PURE__ */ Q("p", {
					class: "boot",
					children: ["The board didn't load: ", r.bootError]
				}) : !A || !k ? /* @__PURE__ */ Q("p", {
					class: "boot",
					children: "Loading"
				}) : j.map(be)
			}),
			ye && /* @__PURE__ */ Q("div", {
				class: "idle-card",
				role: "status",
				children: [/* @__PURE__ */ Q("p", { children: ye.words }), /* @__PURE__ */ Q("div", {
					class: "idle-acts",
					children: [
						ye.fresh && /* @__PURE__ */ Q("button", {
							class: "btn sm",
							type: "button",
							onClick: (e) => Do(document.querySelector("button[aria-label=\"Help\"]") || e.currentTarget),
							children: "Help"
						}),
						(ye.hasAgents || ye.fresh) && /* @__PURE__ */ Q("button", {
							class: "btn sm",
							type: "button",
							onClick: () => Z.openNewItem(document.getElementById("new-item")),
							children: "New Item"
						}),
						/* @__PURE__ */ Q("button", {
							class: "btn sm confirm",
							type: "button",
							title: "Start a Claude Code session in the main checkout that takes the next queued work",
							onClick: () => Z.startAgent(""),
							children: "Start an Agent"
						}),
						/* @__PURE__ */ Q("button", {
							class: "icon-btn",
							type: "button",
							"aria-label": "Hide this",
							title: "Hide",
							onClick: () => Z.hideIdleCard(),
							children: /* @__PURE__ */ Q($, { name: "close" })
						})
					]
				})]
			}),
			/* @__PURE__ */ Q("div", {
				class: "map-mini",
				ref: o,
				hidden: !0,
				"aria-hidden": "true",
				onPointerDown: (e) => {
					if (e.button !== 0) return;
					e.preventDefault();
					let t = e.currentTarget;
					t.setPointerCapture?.(e.pointerId), ve(e);
					let n = (e) => ve(e), r = () => {
						t.removeEventListener("pointermove", n), t.removeEventListener("pointerup", r), t.removeEventListener("pointercancel", r);
					};
					t.addEventListener("pointermove", n), t.addEventListener("pointerup", r), t.addEventListener("pointercancel", r);
				}
			}),
			/* @__PURE__ */ Q("div", {
				class: "map-ctrl",
				children: [
					/* @__PURE__ */ Q("button", {
						class: "icon-btn map-tidy",
						type: "button",
						title: "Tidy: pack the districts again (T)",
						"aria-label": "Tidy the map",
						onClick: oe,
						children: /* @__PURE__ */ Q($, { name: "tidy" })
					}),
					/* @__PURE__ */ Q("button", {
						class: "icon-btn map-zoom",
						type: "button",
						title: "Zoom out",
						"aria-label": "Zoom out",
						onClick: () => pe(1 / Bo),
						children: /* @__PURE__ */ Q("svg", {
							class: "ic",
							viewBox: "0 0 16 16",
							"aria-hidden": "true",
							children: /* @__PURE__ */ Q("path", {
								d: "M3.5 8h9",
								fill: "none",
								stroke: "currentColor",
								"stroke-width": "1.5",
								"stroke-linecap": "round"
							})
						})
					}),
					/* @__PURE__ */ Q("button", {
						class: "icon-btn map-zoom",
						type: "button",
						title: "Zoom in",
						"aria-label": "Zoom in",
						onClick: () => pe(Bo),
						children: /* @__PURE__ */ Q("svg", {
							class: "ic",
							viewBox: "0 0 16 16",
							"aria-hidden": "true",
							children: /* @__PURE__ */ Q("path", {
								d: "M3.5 8h9M8 3.5v9",
								fill: "none",
								stroke: "currentColor",
								"stroke-width": "1.5",
								"stroke-linecap": "round"
							})
						})
					}),
					/* @__PURE__ */ Q("button", {
						class: "icon-btn map-fit",
						type: "button",
						title: "Fit the map",
						"aria-label": "Fit the map",
						onClick: me,
						children: /* @__PURE__ */ Q($, { name: "fit" })
					})
				]
			}),
			f && /* @__PURE__ */ Q("div", {
				ref: s,
				class: "map-menu",
				role: "menu",
				style: {
					position: "fixed",
					left: `${Math.min(f.x, innerWidth - 180)}px`,
					top: `${Math.min(f.y, innerHeight - 200)}px`,
					zIndex: 70
				},
				children: f.items.map((e, t) => e.sep ? /* @__PURE__ */ Q("div", { class: "menubar-sep" }, t) : /* @__PURE__ */ Q("button", {
					type: "button",
					role: "menuitem",
					class: "menubar-opt",
					onClick: () => {
						ge(!1), e.run();
					},
					children: /* @__PURE__ */ Q("span", {
						class: "menubar-label",
						children: e.label
					})
				}, t))
			}),
			/* @__PURE__ */ Q(Mo, { inMap: !Ko() })
		]
	});
}
// src/ui/components/MenuBar.jsx
function Zo({ onOpenSettings: e, onOpenHelp: t }) {
	let n = X(), [r, i] = K(null), a = J(null), o = J(null);
	o.current = r;
	let s = [
		{
			label: n.board?.name || "Board",
			items: [
				{
					label: "Start an Agent",
					run: () => n.startAgent("")
				},
				{
					label: "New Item…",
					shortcut: "N",
					run: () => n.openNewItem(document.getElementById("new-item"))
				},
				{
					label: "Items",
					checked: () => n.listOpen && !n.selected,
					run: () => n.toggleList()
				},
				{ sep: !0 },
				{
					label: "Settings…",
					shortcut: "Ctrl+,",
					run: () => e()
				}
			]
		},
		{
			label: "Edit",
			items: [
				{
					label: "Undo Layout",
					shortcut: "Ctrl+Z",
					run: () => n.mapApi?.undo?.()
				},
				{
					label: "Redo Layout",
					shortcut: "Ctrl+Shift+Z",
					run: () => n.mapApi?.redo?.()
				},
				{ sep: !0 },
				{
					label: "Find a Block or File",
					shortcut: "/",
					run: () => document.getElementById("search")?.focus()
				}
			]
		},
		{
			label: "View",
			items: [
				{
					label: "Work",
					checked: () => n.lens === "work",
					run: () => n.setLens("work")
				},
				{
					label: "Heat",
					checked: () => n.lens === "heat",
					run: () => n.setLens("heat")
				},
				{
					label: "Changes",
					checked: () => n.lens === "changes",
					run: () => n.setLens("changes")
				},
				{ sep: !0 },
				{
					label: "Active Blocks Only",
					checked: () => !!n.activeOnly,
					run: () => n.setActiveOnly(!n.activeOnly)
				},
				{
					label: "Timeline",
					checked: () => !n.timelineFolded,
					run: () => n.setTimelineFolded(!n.timelineFolded)
				},
				{ sep: !0 },
				{
					label: "Fit the Map",
					run: () => n.mapApi?.fitCamera?.()
				},
				{
					label: "Zoom In",
					run: () => n.mapApi?.zoomBy?.(1.4)
				},
				{
					label: "Zoom Out",
					run: () => n.mapApi?.zoomBy?.(1 / 1.4)
				},
				{
					label: "Tidy",
					shortcut: "T",
					run: () => n.mapApi?.tidy?.()
				}
			]
		},
		{
			label: "Help",
			items: [{
				label: "QueueBox Help",
				run: () => t(a.current?.querySelector(".menubar-top[data-i=\"3\"]"))
			}]
		}
	];
	return q(() => {
		let e = (e) => {
			o.current !== null && !a.current?.contains(e.target) && i(null);
		};
		document.addEventListener("pointerdown", e, !0);
		let t = Ni(Ai.menu, () => o.current !== null, () => {
			let e = o.current;
			i(null), a.current?.querySelector(`.menubar-top[data-i="${e}"]`)?.focus();
		});
		return () => {
			document.removeEventListener("pointerdown", e, !0), t();
		};
	}, []), q(() => {
		r !== null && a.current?.querySelector(".menubar-opt")?.focus();
	}, [r]), /* @__PURE__ */ Q("nav", {
		class: "menubar",
		id: "menubar",
		"aria-label": "Menus",
		ref: a,
		onKeyDown: (e) => {
			if (r === null || e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
			e.preventDefault();
			let t = [...a.current?.querySelectorAll(".menubar-opt") || []];
			t[(t.indexOf(document.activeElement) + (e.key === "ArrowDown" ? 1 : t.length - 1)) % t.length]?.focus();
		},
		children: s.map((e, t) => /* @__PURE__ */ Q("div", {
			class: "menubar-item",
			children: [/* @__PURE__ */ Q("button", {
				type: "button",
				class: `menubar-top${r === t ? " open" : ""}`,
				"data-i": t,
				"aria-haspopup": "menu",
				"aria-expanded": String(r === t),
				onClick: () => i(r === t ? null : t),
				onPointerOver: () => r !== null && r !== t && i(t),
				children: e.label
			}), r === t && /* @__PURE__ */ Q("div", {
				class: "menubar-drop",
				role: "menu",
				children: e.items.map((e, t) => e.sep ? /* @__PURE__ */ Q("div", { class: "menubar-sep" }, t) : /* @__PURE__ */ Q("button", {
					type: "button",
					role: "menuitem",
					class: "menubar-opt",
					"data-j": t,
					onClick: () => {
						i(null), e.run();
					},
					children: [
						/* @__PURE__ */ Q("span", {
							class: "menubar-check",
							children: e.checked?.() ? "✓" : ""
						}),
						/* @__PURE__ */ Q("span", {
							class: "menubar-label",
							children: e.label
						}),
						e.shortcut && /* @__PURE__ */ Q("span", {
							class: "menubar-key",
							children: e.shortcut
						})
					]
				}, t))
			})]
		}, t))
	});
}
// src/ui/components/SideColumn.jsx
var Qo = {
	question: 0,
	permission: 0,
	review: 1,
	working: 2,
	quiet: 2,
	blocked: 3,
	stale: 4,
	idle: 5,
	done: 6,
	gone: 7
}, $o = {
	working: "Working",
	question: "Question",
	permission: "Permission",
	review: "Review",
	blocked: "Blocked",
	quiet: "Quiet",
	stale: "Gone quiet",
	idle: "Idle",
	done: "Done",
	gone: "Left"
}, es = 6e4, ts = 5 * es, ns = 4 * es, rs = 5, is = 3, as = 5, os = 10 * es;
function ss(e, t, n) {
	let r = g(e, t.id, n), i = _(e, t.id, n);
	return r === "waiting" && (r = h(e, t.id).length ? "question" : "permission"), r === "review" && (r = "idle"), r === "working" && n - t.lastSeen > ts && (r = "quiet", i = t.lastSeen), {
		p: r,
		since: i
	};
}
function cs(e, t, n, r) {
	let i = [];
	for (let a = t.length - 1; a >= 0 && i.length < r; a--) {
		let r = t[a];
		if (r.ts > n) continue;
		let o = ls(e, r);
		if (!o) continue;
		let s = i[i.length - 1];
		s && s.k === o.k && s.text === o.text || i.push(o);
	}
	return i;
}
function ls(e, t) {
	let n = (t) => o(e, t)?.name || t;
	switch (t.type) {
		case "block.reserve": return {
			ts: t.ts,
			k: "reserve",
			icon: t.mode === "watch" ? "eye" : "reserve",
			text: `${t.mode === "watch" ? "Watching" : "Took"} ${n(t.block)}${typeof t.agent == "string" && t.agent !== t.by ? ` from ${r(e, t.by)}` : ""}`
		};
		case "block.release": return {
			ts: t.ts,
			k: "release",
			icon: "release",
			text: `${t.outcome === "landed" ? "Landed" : "Released"} ${n(t.block)}`
		};
		case "touch": return t.op === "run" ? {
			ts: t.ts,
			k: "run",
			icon: "run",
			text: t.cmd || "Ran a command"
		} : {
			ts: t.ts,
			k: "edit",
			icon: t.op === "read" ? "file" : "edit",
			text: (t.files || []).map((e) => e.split("/").pop()).join(", ")
		};
		case "test": return {
			ts: t.ts,
			k: t.ok ? "test-ok" : "test-fail",
			icon: t.ok ? "check" : "cross",
			text: t.summary || (t.ok ? "Tests pass" : "Tests fail")
		};
		case "item.add": return {
			ts: t.ts,
			k: t.item.kind === "question" ? "ask" : t.item.kind === "bug" ? "bug" : "task",
			icon: t.item.kind === "question" ? "question" : t.item.kind === "bug" ? "bug" : "task",
			text: t.item.title
		};
		case "item.update": return t.answer ? {
			ts: t.ts,
			k: "ask",
			icon: "question",
			text: t.answer
		} : t.status === "done" ? {
			ts: t.ts,
			k: "task",
			icon: "done",
			text: e.items[t.item]?.title || t.item
		} : null;
		case "merge.ready": return {
			ts: t.ts,
			k: "release",
			icon: "branch",
			text: "Ready to merge"
		};
		case "note": return {
			ts: t.ts,
			k: "note",
			icon: "note",
			text: t.text
		};
		case "msg": return t.auto ? null : {
			ts: t.ts,
			k: "note",
			icon: "mail",
			text: t.text
		};
		case "agent.join": return {
			ts: t.ts,
			k: "join",
			icon: "join",
			text: "Joined"
		};
		case "agent.leave": return {
			ts: t.ts,
			k: "join",
			icon: "join",
			text: "Left"
		};
		default: return null;
	}
}
function us(t, n) {
	let r = Object.values(t.agents).filter((r) => r.id !== e && !r.leftAt && d(t, r.id, n));
	if (!r.length) return [];
	let i = Object.values(t.agents).filter((t) => t.id !== e && !t.leftAt && !r.includes(t)).map((e) => ({
		agent: e,
		lined: Object.values(t.items).filter((t) => t.assignee === e.id && (t.status === "open" || t.status === "blocked"))
	})).filter((e) => e.lined.length > 0).sort((e, t) => t.lined.length - e.lined.length), a = [];
	for (let e of r) {
		let t = i.find((e) => e.lined.length > 0);
		if (!t) break;
		let n = t.lined.pop();
		a.push({
			item: n,
			from: t.agent.id,
			to: e.id
		});
	}
	return a;
}
function ds({ onTileMenu: t }) {
	let n = X(), [r, i] = K(() => /* @__PURE__ */ new Set()), a = n.view, o = n.viewNow;
	if (!a) return /* @__PURE__ */ Q("aside", {
		class: "side",
		id: "side",
		"aria-label": "Agents"
	});
	let s = Object.values(a.agents).filter((t) => t.id !== e && (t.held.length || (t.leftAt ? t.joinedAt && o - t.leftAt < 10 * es : o - t.lastSeen < 216e5))).map((e) => ({
		a: e,
		...ss(a, e, o)
	})).sort((e, t) => (Qo[e.p] ?? 9) - (Qo[t.p] ?? 9) || (e.a.joinedAt || 0) - (t.a.joinedAt || 0)), c = s.filter((e) => !e.a.leftAt && e.p !== "stale" && e.p !== "gone").map((e) => e.a.id), l = s.length >= rs, u = a.agents[e], d = (e) => {
		i((t) => {
			let n = new Set(t);
			return n.add(e), n;
		}), setTimeout(() => {
			document.getElementById(`msg-${e}`)?.focus();
		}, 20);
	}, f = (e, t) => {
		let n = a.agents[t];
		n?.last && Z.openPopover({
			key: `l:${t}`,
			trackedKey: `l:${t}`,
			anchor: e,
			title: `${n.name} said`,
			body: n.last,
			actions: [],
			closeLabel: "Close"
		});
	};
	return /* @__PURE__ */ Q("aside", {
		class: `side${l ? " roster" : ""}`,
		id: "side",
		"aria-label": "Agents",
		children: [
			/* @__PURE__ */ Q(fs, {
				st: a,
				now: o,
				visibleAgents: s,
				onReadLast: f,
				onOpenMessage: d
			}),
			/* @__PURE__ */ Q(ps, {
				st: a,
				now: o,
				visibleAgents: s,
				onTileMenu: t
			}),
			/* @__PURE__ */ Q("section", {
				class: "win you",
				"data-win": "human",
				hidden: !u?.held?.length,
				style: {
					"--ac": "var(--human)",
					"--aci": "var(--slot-gray-ink)"
				},
				children: [/* @__PURE__ */ Q("div", {
					class: "win-head",
					children: [/* @__PURE__ */ Q("span", {
						class: "disc",
						children: /* @__PURE__ */ Q(eo, { agent: u })
					}), /* @__PURE__ */ Q("div", {
						class: "win-name",
						children: u?.name || "You"
					})]
				}), /* @__PURE__ */ Q("div", {
					class: "win-body",
					children: /* @__PURE__ */ Q("div", {
						class: "tray",
						"data-label": "Yours, agents stay out",
						children: (u?.held || []).slice().sort((e, t) => (a.blocks[e]?.since || 0) - (a.blocks[t]?.since || 0)).map((e) => /* @__PURE__ */ Q(go, {
							id: e,
							inTray: !0,
							onContextMenu: t
						}, e))
					})
				})]
			}),
			/* @__PURE__ */ Q(Io, {}),
			/* @__PURE__ */ Q("div", {
				class: "agents",
				children: s.map(({ a: e, p: n, since: s }) => /* @__PURE__ */ Q(ms, {
					a: e,
					p: n,
					since: s,
					st: a,
					now: o,
					activeAgentIds: c,
					isOpen: r.has(e.id),
					onToggleOpen: () => i((t) => {
						let n = new Set(t);
						return n.has(e.id) ? n.delete(e.id) : n.add(e.id), n;
					}),
					onReadLast: f,
					onOpenMessage: d,
					onTileMenu: t
				}, e.id))
			}),
			/* @__PURE__ */ Q("div", {
				class: "side-empty",
				hidden: s.length > 0 || n.mode === "snapshot",
				children: [
					"No agents yet. Start Claude Code in this repository and it shows up here by itself; any other agent joins with",
					" ",
					/* @__PURE__ */ Q("code", { children: "qb join" }),
					"."
				]
			})
		]
	});
}
function fs({ st: e, now: t, visibleAgents: n, onReadLast: i, onOpenMessage: a }) {
	let o = X(), c = [];
	for (let { a: t, p: r, since: l } of n) if (r === "question") for (let n of h(e, t.id)) c.push({
		key: `q:${n.id}`,
		agent: t,
		text: n.title,
		since: n.createdAt || l,
		warn: 5 * es,
		over: 15 * es,
		acts: /* @__PURE__ */ Q("button", {
			class: "btn sm confirm",
			type: "button",
			"data-act": "open",
			"data-arg": n.id,
			"data-pop": `q:${n.id}`,
			"aria-haspopup": "dialog",
			"aria-expanded": String(o.popover?.key === `q:${n.id}`),
			onClick: (e) => Z.openPopover({
				key: `q:${n.id}`,
				trackedKey: `q:${n.id}`,
				anchor: e.currentTarget,
				title: `${t.name} asks`,
				body: n.title + (n.detail ? `\n\n${n.detail}` : ""),
				field: !0,
				placeholder: "Your answer",
				quick: [
					"yes",
					"nah",
					"NO WAY",
					"IDK",
					"IDC"
				],
				actions: [{
					label: "Reply",
					cls: "confirm",
					run: (e) => e.trim() ? Z.act.answer(n.id, e.trim()) : !1
				}]
			}),
			children: "Answer"
		})
	});
	else if (r === "blocked") {
		let n = s(e, t.id);
		if (n.length) for (let e of n) {
			let n = [...e.history || []].reverse().find((e) => e.status === "blocked")?.note;
			c.push({
				key: `k:${t.id}:${e.id}`,
				agent: t,
				text: n || e.title,
				since: e.updatedAt || l,
				warn: 5 * es,
				over: 15 * es,
				acts: /* @__PURE__ */ Q(I, { children: [e.block && /* @__PURE__ */ Q("button", {
					class: "btn sm",
					type: "button",
					"data-act": "block",
					"data-arg": e.block,
					onClick: () => Z.select(e.block),
					children: "Show"
				}), /* @__PURE__ */ Q("button", {
					class: "icon-btn",
					type: "button",
					"data-act": "message",
					"data-arg": t.id,
					"aria-label": `Message ${t.name}`,
					title: "Message",
					onClick: () => a(t.id),
					children: /* @__PURE__ */ Q($, { name: "mail" })
				})] })
			});
		}
		else c.push({
			key: `k:${t.id}`,
			agent: t,
			text: t.doing || "Blocked",
			since: l,
			warn: 5 * es,
			over: 15 * es,
			acts: /* @__PURE__ */ Q("button", {
				class: "icon-btn",
				type: "button",
				"data-act": "message",
				"data-arg": t.id,
				"aria-label": `Message ${t.name}`,
				title: "Message",
				onClick: () => a(t.id),
				children: /* @__PURE__ */ Q($, { name: "mail" })
			})
		});
	} else r === "permission" && c.push({
		key: `p:${t.id}`,
		agent: t,
		text: t.doing || "Waiting for permission",
		since: l,
		warn: 5 * es,
		over: 15 * es,
		acts: /* @__PURE__ */ Q(I, { children: [t.last && /* @__PURE__ */ Q("button", {
			class: "btn sm",
			type: "button",
			"data-act": "read",
			"data-arg": t.id,
			"data-pop": `l:${t.id}`,
			onClick: (e) => i(e.currentTarget, t.id),
			children: "Read"
		}), /* @__PURE__ */ Q("button", {
			class: "icon-btn",
			type: "button",
			"data-act": "message",
			"data-arg": t.id,
			"aria-label": `Message ${t.name}`,
			title: "Message",
			onClick: () => a(t.id),
			children: /* @__PURE__ */ Q($, { name: "mail" })
		})] })
	});
	let l = (o.mergeRows || []).find((e) => e.entry.status === "ready");
	if (l && !o.replayTs) {
		let e = l.entry.worktree;
		l.level === "ok" ? c.push({
			key: `m:${e}`,
			plainIcon: "branch",
			who: l.label,
			text: "Ready to merge",
			acts: /* @__PURE__ */ Q("button", {
				class: "btn sm confirm",
				type: "button",
				"data-act": "merge",
				"data-arg": e,
				onClick: () => Z.act.copyMerge(e),
				children: "Merge"
			})
		}) : l.level === "danger" ? c.push({
			key: `f:${e}`,
			plainIcon: "branch",
			dangerDisc: !0,
			who: l.label,
			text: l.verdict,
			acts: /* @__PURE__ */ Q("button", {
				class: "btn sm",
				type: "button",
				"data-act": "fix",
				"data-arg": e,
				onClick: () => Z.act.askFix(e),
				children: "Ask To Fix"
			})
		}) : l.checks?.[0]?.action === "rebase" && c.push({
			key: `b:${e}`,
			plainIcon: "branch",
			who: l.label,
			text: l.verdict,
			acts: /* @__PURE__ */ Q("button", {
				class: "btn sm",
				type: "button",
				"data-act": "rebase",
				"data-arg": e,
				onClick: () => Z.act.askRebase(e),
				children: "Rebase"
			})
		});
	}
	for (let n of e.notes || []) {
		if (!n.applied || t - n.ts > os) continue;
		let r = e.items[n.applied.suggestion];
		r && !(r.history || []).some((e) => e.ts > n.ts) && c.push({
			key: `a:${n.id}`,
			quiet: !0,
			plainIcon: "check",
			who: "Auto-applied",
			text: n.text || r.title,
			acts: /* @__PURE__ */ Q("button", {
				class: "btn sm",
				type: "button",
				"data-act": "undo-apply",
				"data-arg": n.id,
				onClick: () => Z.act.undoApply(n.id),
				children: "Undo"
			})
		});
	}
	for (let t of Object.values(e.items)) t.kind === "suggestion" && t.status === "open" && c.push({
		key: `s:${t.id}`,
		agent: e.agents[t.by],
		who: r(e, t.by),
		text: `suggests: ${t.title}`,
		acts: /* @__PURE__ */ Q("button", {
			class: "btn sm",
			type: "button",
			"data-act": "suggestion",
			"data-arg": t.id,
			"data-pop": `s:${t.id}`,
			onClick: (n) => Z.openPopover({
				key: `s:${t.id}`,
				trackedKey: `s:${t.id}`,
				anchor: n.currentTarget,
				title: `${r(e, t.by)} suggests`,
				html: xo(e, t),
				actions: [{
					label: "Apply",
					cls: "confirm",
					run: () => Z.act.applySuggestion(t.id)
				}, {
					label: "Dismiss",
					run: () => Z.act.updateItem(t.id, { status: "wontfix" }, `Dismissed ${t.id}.`)
				}]
			}),
			children: "Review"
		})
	});
	let u = c.filter((e) => !e.quiet).length;
	return q(() => {
		Z.inboxCount = u;
	}, [u]), /* @__PURE__ */ Q("section", {
		class: "win inbox",
		"data-win": "inbox",
		hidden: c.length === 0,
		children: [/* @__PURE__ */ Q("div", {
			class: "win-head",
			children: [
				/* @__PURE__ */ Q("span", {
					class: "disc plain",
					children: /* @__PURE__ */ Q($, { name: "inbox" })
				}),
				/* @__PURE__ */ Q("div", {
					class: "win-name",
					children: "Needs you"
				}),
				/* @__PURE__ */ Q("span", {
					class: "win-count",
					children: u || ""
				})
			]
		}), /* @__PURE__ */ Q("div", {
			class: "ib-list",
			children: c.map((n) => /* @__PURE__ */ Q("div", {
				class: "ib",
				"data-key": n.key,
				children: /* @__PURE__ */ Q("div", {
					class: `ib-row${n.quiet ? " ib-quiet" : ""}`,
					children: [
						n.agent ? /* @__PURE__ */ Q("span", {
							class: "disc",
							style: {
								"--ac": H(e, n.agent.id),
								"--aci": Si(e, n.agent.id)
							},
							children: /* @__PURE__ */ Q(eo, { agent: n.agent })
						}) : /* @__PURE__ */ Q("span", {
							class: `disc plain${n.dangerDisc ? " danger" : ""}`,
							children: /* @__PURE__ */ Q($, { name: n.plainIcon || "inbox" })
						}),
						/* @__PURE__ */ Q("span", {
							class: "ib-who",
							children: n.who || n.agent?.name || ""
						}),
						/* @__PURE__ */ Q("span", {
							class: "ib-text",
							title: n.text,
							children: n.text
						}),
						n.since && /* @__PURE__ */ Q(to, {
							at: n.since,
							warn: n.warn,
							over: n.over,
							now: t
						}),
						/* @__PURE__ */ Q("span", {
							class: "ib-acts",
							children: n.acts
						})
					]
				})
			}, n.key))
		})]
	});
}
function ps({ st: t, now: n, visibleAgents: i, onTileMenu: a }) {
	let s = X(), [c, l] = K(() => /* @__PURE__ */ new Set()), [u, f] = K(""), p = v(t).filter((e) => e.kind === "item" || !t.blocks[e.block]?.holder), m = (() => {
		if (s.replayTs) return /* @__PURE__ */ new Map();
		let r = Object.values(t.agents).filter((r) => r.id === e || r.leftAt || r.finishing || !d(t, r.id, n) ? !1 : s.sessions?.[r.id]?.kind !== "interactive"), i = y(t, r.map((e) => e.id), n, { waitMin: t.board?.waitForContext || 0 });
		return new Map([...i.map((e) => [e.entry.key, e]), ...(i.waiting || []).map((e) => [e.entry.key, {
			...e,
			waits: !0
		}])]);
	})(), h = /* @__PURE__ */ new Map(), g = /* @__PURE__ */ new Map();
	p.forEach((e, n) => {
		if (e.kind !== "item") return;
		let r = t.items[e.item];
		if (!r?.block) return;
		let i = (h.get(r.block) || 0) + 1;
		h.set(r.block, i), i === 4 ? g.set(r.block, {
			at: n,
			count: 1
		}) : i > 4 && g.get(r.block).count++;
	});
	let _ = i.filter((e) => !e.a.leftAt && e.p !== "gone" && e.p !== "stale").map((e) => e.a), b = _.length > 0 && _.every((e) => e.finishing), x = s.replayTs ? [] : us(t, n), S = !s.replayTs && (x.length > 0 || _.length > 0), C = /* @__PURE__ */ new Map();
	return /* @__PURE__ */ Q("section", {
		class: `win upnext${p.length > 0 ? " has-queue" : ""}`,
		"data-drop": "queue",
		"data-win": "queue",
		"aria-label": "Up next",
		children: [/* @__PURE__ */ Q("div", {
			class: "win-head",
			children: [
				/* @__PURE__ */ Q("span", {
					class: "disc plain",
					children: /* @__PURE__ */ Q($, { name: "queue" })
				}),
				/* @__PURE__ */ Q("div", {
					class: "win-name",
					children: "Up next"
				}),
				/* @__PURE__ */ Q("span", {
					class: "win-count",
					children: p.length || ""
				}),
				/* @__PURE__ */ Q("button", {
					class: "btn sm",
					type: "button",
					disabled: !!s.replayTs,
					title: "Start a Claude Code session in the main checkout that takes the next queued work",
					onClick: () => Z.startAgent(""),
					children: "Start an Agent"
				}),
				S && /* @__PURE__ */ Q("button", {
					class: "icon-btn",
					type: "button",
					"data-pop": "upnext-more",
					"aria-label": "More queue actions",
					onClick: (e) => {
						let n = [];
						x.length > 0 && n.push({
							label: "Even Out",
							run: () => (Z.openPopover({
								key: "even-out",
								anchor: e.currentTarget,
								title: "Even out lined-up work",
								html: `<ul class="pop-list">${x.map((e) => `<li><b>${V(r(t, e.to))}</b> takes ${V(e.item.id)} (${V(e.item.title)}) from ${V(r(t, e.from))}</li>`).join("")}</ul>`,
								actions: [{
									label: "Apply",
									cls: "confirm",
									run: async () => {
										for (let e of x) await Z.moveItem(e.item, e.to);
										return !0;
									}
								}]
							}), !1)
						}), _.length > 0 && n.push({
							label: b ? "Resume All" : "Finish All",
							run: () => Z.setFinishing(_.map((e) => e.id), !b)
						}), Z.openPopover({
							key: "upnext-more",
							trackedKey: "upnext-more",
							anchor: e.currentTarget,
							title: "Queue actions",
							actions: n
						});
					},
					children: /* @__PURE__ */ Q($, { name: "dots" })
				})
			]
		}), /* @__PURE__ */ Q("div", {
			class: "win-body",
			children: [
				/* @__PURE__ */ Q("div", {
					class: "tray",
					"data-drop": "queue",
					children: [p.map((e, n) => {
						if (e.kind === "block") return /* @__PURE__ */ Q(go, {
							id: e.block,
							inTray: !0,
							order: n,
							onContextMenu: a
						}, `blk:${e.block}`);
						let i = t.items[e.item];
						if (!i) return null;
						let l = !1;
						if (i.block) {
							let e = (C.get(i.block) || 0) + 1;
							C.set(i.block, e), e > is && !c.has(i.block) && (l = !0);
						}
						let u = m.get(e.key), d = u ? `${u.waits ? "Waiting for " : "Next: "}${r(t, u.agent)}${u.reason ? ` — ${u.reason}` : ""}` : "", f = i.block ? o(t, i.block)?.name || i.block : "";
						return /* @__PURE__ */ Q("div", {
							class: "q-item",
							"data-drag-item": i.id,
							style: { order: n },
							hidden: l,
							children: [
								/* @__PURE__ */ Q("span", {
									class: "it-ic",
									children: /* @__PURE__ */ Q($, { name: i.kind })
								}),
								/* @__PURE__ */ Q("span", {
									class: "q-id",
									children: i.id
								}),
								/* @__PURE__ */ Q("span", {
									class: "q-title",
									title: i.title,
									children: i.title
								}),
								/* @__PURE__ */ Q("button", {
									class: "q-open icon-btn",
									type: "button",
									"data-q": "open",
									"aria-label": `Details for ${i.id}`,
									onClick: (e) => Z.openPopover({
										key: `it:${i.id}`,
										anchor: e.currentTarget,
										title: i.id,
										html: xo(t, i),
										actions: [],
										closeLabel: "Close"
									}),
									children: /* @__PURE__ */ Q($, { name: "dots" })
								}),
								f ? /* @__PURE__ */ Q("button", {
									class: "q-block",
									type: "button",
									"data-q": "show",
									onClick: () => Z.select(i.block),
									children: f
								}) : /* @__PURE__ */ Q("span", {
									class: "q-noblock",
									children: "No block yet"
								}),
								!s.replayTs && /* @__PURE__ */ Q("button", {
									class: "icon-btn",
									type: "button",
									"data-q": "unqueue",
									"aria-label": `Unqueue ${i.id}`,
									title: "Unqueue",
									onClick: () => Z.act.unqueueItem(i),
									children: /* @__PURE__ */ Q($, { name: "close" })
								}),
								d && /* @__PURE__ */ Q("div", {
									class: "q-why",
									children: d
								})
							]
						}, `it:${i.id}`);
					}), [...g.entries()].map(([e, n]) => {
						let r = c.has(e), i = o(t, e)?.name || e;
						return /* @__PURE__ */ Q("button", {
							type: "button",
							class: "btn sm q-more",
							style: { order: r ? 1e6 + n.at : n.at },
							onClick: () => {
								let t = new Set(c);
								r ? t.delete(e) : t.add(e), l(t);
							},
							children: r ? `Fold ${i}` : `${n.count} more in ${i}`
						}, `fold:${e}`);
					})]
				}),
				/* @__PURE__ */ Q("p", {
					class: "upnext-empty",
					children: "Drag a block here, or type a task below, for the next free agent."
				}),
				!s.replayTs && /* @__PURE__ */ Q("form", {
					class: "msg upnext-ask",
					onSubmit: async (e) => {
						e.preventDefault();
						let t = u.trim();
						t && await Z.act.queueText(t) && f("");
					},
					children: [/* @__PURE__ */ Q("input", {
						class: "field",
						type: "text",
						placeholder: "Anything for the team",
						"aria-label": "Add to Up next",
						value: u,
						onInput: (e) => f(e.currentTarget.value)
					}), /* @__PURE__ */ Q("button", {
						class: "icon-btn",
						type: "submit",
						"aria-label": "Add to Up next",
						disabled: !u.trim(),
						children: /* @__PURE__ */ Q($, { name: "send" })
					})]
				})
			]
		})]
	});
}
function ms({ a: e, p: t, since: i, st: a, now: s, activeAgentIds: l, isOpen: u, onToggleOpen: d, onReadLast: f, onOpenMessage: p, onTileMenu: m }) {
	let h = X(), [g, _] = K(!1), [v, y] = K(""), [b, S] = K({}), C = h.worktrees?.list.find((t) => !t.main && t.agents?.length === 1 && t.agents[0] === e.id), w = C ? C.add : e.added || 0, T = C ? C.del : e.removed || 0, E = !h.replayTs && [
		"review",
		"idle",
		"stale",
		"quiet"
	].includes(t) && h.sessions?.[e.id]?.kind !== "interactive", D = (e.held || []).filter((t) => _a(a, e.id, t, s)).sort((e, t) => (a.blocks[e]?.since || 0) - (a.blocks[t]?.since || 0)), O = (e.held || []).filter((t) => !_a(a, e.id, t, s)).sort((e, t) => (a.blocks[e]?.since || 0) - (a.blocks[t]?.since || 0)), k = Object.values(a.items).filter((t) => t.assignee === e.id && t.status !== "done" && t.status !== "wontfix" && t.kind !== "suggestion" && t.kind !== "note"), ee = k.filter((e) => e.status === "doing").sort((e, t) => (e.createdAt || 0) - (t.createdAt || 0)), A = k.filter((e) => e.status === "open" || e.status === "blocked").sort((e, t) => (e.createdAt || 0) - (t.createdAt || 0)), te = O.length + A.length, j = n(a, e.id, s), M = e.doing || (e.lastRun && s - e.lastRun.ts < 10 * es ? e.lastRun.cmd : ""), N = t !== "gone" && M && M !== e.task ? Fi(M) : "", P = Object.values(e.subs || {}).filter((e) => !e.endedAt || s - e.endedAt < ns), F = (a.messages || []).filter((t) => t.to === e.id && !t.readAt).length, ne = x(a, e.id, s, h.sessions), re = u ? cs(a, Z.eventsOf(e.id), s, 5) : [], ie = [
		"win",
		t === "gone" && "gone",
		[
			"question",
			"permission",
			"blocked"
		].includes(t) && "needs",
		t === "idle" && "idle-free",
		e.finishing && "finishing",
		u && "open"
	].filter(Boolean).join(" "), ae = async () => {
		let t = [];
		for (let e of A) t.push({
			type: "item.update",
			item: e.id,
			assignee: null,
			status: "open"
		}), t.push({
			type: "block.queue",
			...e.block ? { block: e.block } : {},
			item: e.id
		});
		for (let n of O) t.push({
			type: "block.release",
			agent: e.id,
			block: n,
			outcome: "parked",
			note: "returned lined up work"
		});
		t.length && (t.push({
			type: "msg",
			auto: !0,
			to: e.id,
			text: "Returned your lined-up items and blocks to Up next."
		}), await Z.commit(t, `Returned ${e.name}’s lined-up work to Up next.`));
	}, oe = e.finishing ? t === "idle" || t === "gone" ? "Stopped" : "Finishing" : $o[t] || t;
	return /* @__PURE__ */ Q("section", {
		class: ie,
		"data-win": e.id,
		"data-drop": `agent:${e.id}`,
		style: {
			"--ac": H(a, e.id),
			"--aci": Si(a, e.id)
		},
		children: [/* @__PURE__ */ Q("div", {
			class: "win-head",
			children: [
				/* @__PURE__ */ Q("span", {
					class: "disc",
					children: /* @__PURE__ */ Q(eo, { agent: e })
				}),
				/* @__PURE__ */ Q("div", {
					class: "win-name",
					children: e.name
				}),
				w || T ? /* @__PURE__ */ Q("span", {
					class: "win-lines",
					children: [
						"+",
						w,
						" −",
						T
					]
				}) : null,
				/* @__PURE__ */ Q("span", {
					class: `state ${t}`,
					children: t === "working" && !e.finishing ? /* @__PURE__ */ Q(to, {
						at: i,
						watch: !0,
						now: s
					}) : /* @__PURE__ */ Q(I, { children: [
						oe,
						" ",
						/* @__PURE__ */ Q(to, {
							at: i,
							now: s
						})
					] })
				}),
				/* @__PURE__ */ Q("div", {
					class: "win-act",
					children: [
						e.last && /* @__PURE__ */ Q("button", {
							class: "icon-btn",
							type: "button",
							"data-act": "read",
							"data-pop": `l:${e.id}`,
							"aria-label": `Read what ${e.name} said last`,
							title: "Read last message",
							onClick: (t) => f(t.currentTarget, e.id),
							children: /* @__PURE__ */ Q($, { name: "note" })
						}),
						E && /* @__PURE__ */ Q("button", {
							class: "icon-btn",
							type: "button",
							"aria-label": `Wake ${e.name}`,
							title: "Wake",
							onClick: () => Z.wakeAgent(e.id),
							children: /* @__PURE__ */ Q($, { name: "play" })
						}),
						/* @__PURE__ */ Q("button", {
							class: "icon-btn",
							type: "button",
							"aria-label": `Message ${e.name}`,
							title: "Message",
							onClick: () => p(e.id),
							children: /* @__PURE__ */ Q($, { name: "mail" })
						}),
						/* @__PURE__ */ Q("button", {
							class: "icon-btn win-more",
							type: "button",
							"aria-label": `Details for ${e.name}`,
							"aria-expanded": String(u),
							onClick: d,
							children: /* @__PURE__ */ Q($, { name: "chev" })
						})
					]
				})
			]
		}), /* @__PURE__ */ Q("div", {
			class: "win-body",
			children: [
				e.task && /* @__PURE__ */ Q("div", {
					class: "win-task",
					children: e.task
				}),
				(j || N) && /* @__PURE__ */ Q("div", {
					class: "win-doing",
					children: [j && /* @__PURE__ */ Q("span", {
						class: "act-tag",
						children: j
					}), N && /* @__PURE__ */ Q("span", {
						class: "win-doing-text",
						children: N
					})]
				}),
				P.length > 0 && /* @__PURE__ */ Q("ul", {
					class: "subs",
					"aria-label": "Subagents",
					children: P.map((e, t) => {
						let n = !!e.endedAt;
						return /* @__PURE__ */ Q("li", {
							style: { opacity: n ? Math.max(.35, 1 - (s - e.endedAt) / ns) : 1 },
							children: [
								/* @__PURE__ */ Q("span", { children: e.name || e.role || "subagent" }),
								" ",
								n ? /* @__PURE__ */ Q("span", {
									class: "num",
									children: [
										e.ok === !1 ? "failed" : "done",
										" · ",
										Di((e.endedAt || s) - (e.startedAt || s))
									]
								}) : /* @__PURE__ */ Q(to, {
									at: e.startedAt || s,
									watch: !0,
									now: s
								})
							]
						}, e.id || t);
					})
				}),
				(D.length > 0 || ee.length > 0) && /* @__PURE__ */ Q("div", {
					class: "tray",
					"data-drop": `agent:${e.id}`,
					"data-label": "Now",
					children: [D.map((e) => /* @__PURE__ */ Q(go, {
						id: e,
						inTray: !0,
						onContextMenu: m
					}, e)), ee.map((e, t) => /* @__PURE__ */ Q("div", {
						class: "q-item",
						"data-drag-item": e.id,
						style: { order: 1e3 + t },
						children: [
							/* @__PURE__ */ Q("span", {
								class: "it-ic",
								children: /* @__PURE__ */ Q($, { name: e.kind })
							}),
							/* @__PURE__ */ Q("span", {
								class: "q-id",
								children: e.id
							}),
							/* @__PURE__ */ Q("span", {
								class: "q-title",
								title: e.title,
								children: e.title
							})
						]
					}, e.id))]
				}),
				(O.length > 0 || A.length > 0) && /* @__PURE__ */ Q("div", {
					class: "tray",
					"data-drop": `agent:${e.id}`,
					"data-label": "Lined up",
					children: [
						O.map((e) => /* @__PURE__ */ Q(go, {
							id: e,
							inTray: !0,
							onContextMenu: m
						}, e)),
						A.map((t, n) => {
							let i = !g && n >= as, s = b[t.id] || "queue", c = t.block ? o(a, t.block)?.name || t.block : "";
							return /* @__PURE__ */ Q("div", {
								class: "q-item",
								"data-drag-item": t.id,
								style: { order: 1e3 + n },
								hidden: i,
								children: [
									/* @__PURE__ */ Q("span", {
										class: "it-ic",
										children: /* @__PURE__ */ Q($, { name: t.kind })
									}),
									/* @__PURE__ */ Q("span", {
										class: "q-id",
										children: t.id
									}),
									/* @__PURE__ */ Q("span", {
										class: "q-title",
										title: t.title,
										children: t.title
									}),
									c && /* @__PURE__ */ Q("button", {
										class: "q-block",
										type: "button",
										onClick: () => Z.select(t.block),
										children: c
									}),
									!h.replayTs && /* @__PURE__ */ Q(I, { children: [/* @__PURE__ */ Q(no, {
										className: "q-dest",
										"aria-label": `Move ${t.id} to`,
										value: s,
										onChange: (e) => S((n) => ({
											...n,
											[t.id]: e.currentTarget.value
										})),
										children: [/* @__PURE__ */ Q("option", {
											value: "queue",
											children: "General Queue"
										}), l.filter((t) => t !== e.id).map((e) => /* @__PURE__ */ Q("option", {
											value: e,
											children: r(a, e)
										}, e))]
									}), /* @__PURE__ */ Q("button", {
										class: "btn sm q-send",
										type: "button",
										onClick: (e) => Z.sendItem(t, s, e.currentTarget),
										children: "Queue"
									})] })
								]
							}, t.id);
						}),
						A.length > as && /* @__PURE__ */ Q("button", {
							type: "button",
							class: "btn sm q-more",
							style: { order: 99999 },
							onClick: () => _(!g),
							children: g ? "Show fewer" : `${A.length - as} more lined up`
						})
					]
				}),
				!h.replayTs && te > 0 && /* @__PURE__ */ Q("button", {
					class: "btn sm win-return",
					type: "button",
					onClick: ae,
					children: "Return Lined Up"
				}),
				/* @__PURE__ */ Q("div", {
					class: "win-details",
					hidden: !u,
					children: [
						/* @__PURE__ */ Q("div", {
							class: "win-acts",
							children: [/* @__PURE__ */ Q("button", {
								class: "btn sm",
								type: "button",
								disabled: !!h.replayTs || t === "gone",
								onClick: () => Z.act.message(e.id, "Give me a brief status report: what you have done, what you are on now, and anything blocking you."),
								children: "Report"
							}), /* @__PURE__ */ Q("button", {
								class: "btn sm",
								type: "button",
								disabled: !!h.replayTs || t === "gone",
								onClick: () => Z.setFinishing([e.id], !e.finishing),
								children: e.finishing ? "Resume" : "Finish And Stop"
							})]
						}),
						re.length > 0 && /* @__PURE__ */ Q("ul", {
							class: "feed",
							children: re.map((e, t) => /* @__PURE__ */ Q("li", {
								class: `f-${e.k}`,
								children: [
									/* @__PURE__ */ Q($, { name: e.icon }),
									/* @__PURE__ */ Q("span", {
										class: "f-text",
										children: e.text
									}),
									/* @__PURE__ */ Q("time", { children: c(e.ts) })
								]
							}, t))
						}),
						/* @__PURE__ */ Q("form", {
							class: "msg",
							onSubmit: async (t) => {
								t.preventDefault();
								let n = v.trim();
								n && await Z.act.message(e.id, n) && y("");
							},
							children: [
								/* @__PURE__ */ Q("input", {
									id: `msg-${e.id}`,
									class: "field",
									type: "text",
									placeholder: `Message ${e.name}`,
									"aria-label": `Message ${e.name}`,
									disabled: !!h.replayTs,
									value: v,
									onInput: (e) => y(e.currentTarget.value)
								}),
								F > 0 && /* @__PURE__ */ Q("span", {
									class: "unread",
									children: [
										F,
										" unread",
										ne ? "" : `, delivered when ${e.name} next runs`
									]
								}),
								/* @__PURE__ */ Q("button", {
									class: "icon-btn",
									type: "submit",
									"aria-label": `Send to ${e.name}`,
									disabled: !!h.replayTs || !v.trim(),
									children: /* @__PURE__ */ Q($, { name: "send" })
								})
							]
						})
					]
				})
			]
		})]
	});
}
// src/ui/components/Tethers.jsx
function hs() {
	let e = J(null);
	return q(() => {
		let t = e.current;
		if (!t) return;
		let n = 0, r = null, i = 0, a = 0;
		function o() {
			if (n = 0, !t || getComputedStyle(t).display === "none") return;
			let e = Z.view;
			if (!e) return;
			let i = document.getElementById("map-wrap"), a = document.getElementById("side");
			if (!i || !a) return;
			let o = Z.viewNow, s = i.getBoundingClientRect(), c = a.getBoundingClientRect(), l = [];
			for (let t of Object.values(e.blocks)) {
				if (!t.holder || t.holder !== r) continue;
				let n = document.querySelector(`.socket[data-socket="${CSS.escape(t.id)}"]`), i = document.querySelector(`.tray .tile[data-block="${CSS.escape(t.id)}"]`);
				if (!n || !i) continue;
				let a = null;
				for (let e = n.closest(".district.collapsed"); e; e = e.parentElement?.closest(".district.collapsed")) a = e;
				let u = a?.querySelector(":scope > .dsum") || n;
				if (u === n && n.hidden) continue;
				let d = u.getBoundingClientRect(), f = i.getBoundingClientRect();
				if (!d.width || !f.width) continue;
				let p = d.right - 3, m = d.top + d.height / 2, h = c.left - 1, _ = f.top + f.height / 2;
				if (m < s.top + 4 || m > s.bottom - 4 || p > s.right || _ < c.top + 4 || _ > c.bottom - 4) continue;
				let v = Math.max(30, (h - p) * .5), y = g(e, t.holder, o) === "working" ? "working" : "", b = H(e, t.holder);
				l.push(`<path class="${y}" d="M${p} ${m} C${p + v} ${m}, ${h - v} ${_}, ${h} ${_}" stroke="${b}"/>`), l.push(`<circle cx="${p}" cy="${m}" r="2.6" fill="${b}"/>`);
			}
			let u = l.join("");
			t.__html !== u && (t.innerHTML = u, t.__html = u);
		}
		function s() {
			n ||= requestAnimationFrame(o);
		}
		function c(e = 650) {
			if (i = Math.max(i, performance.now() + e), a) return;
			let t = () => {
				a = 0, o(), performance.now() < i && (a = requestAnimationFrame(t));
			};
			a = requestAnimationFrame(t);
		}
		let l = (e) => {
			let t = e.target.closest?.(".win[data-win]"), n = e.target.closest?.(".socket[data-socket], .tray .tile[data-block]"), i = n?.dataset.socket || n?.dataset.block, a = t && !n ? t.dataset.win : i && Z.view?.blocks[i]?.holder || null;
			a !== r && (r = a, s());
		};
		Z.tethersApi = {
			draw: s,
			follow: c
		}, document.addEventListener("pointerover", l);
		let u = document.getElementById("map-wrap"), d = document.getElementById("side");
		return u?.addEventListener("scroll", s, { passive: !0 }), u?.addEventListener("map:pan", s), d?.addEventListener("scroll", s, { passive: !0 }), window.addEventListener("scroll", s, { passive: !0 }), window.addEventListener("resize", s), () => {
			Z.tethersApi = null, n && cancelAnimationFrame(n), a && cancelAnimationFrame(a), document.removeEventListener("pointerover", l), u?.removeEventListener("scroll", s), u?.removeEventListener("map:pan", s), d?.removeEventListener("scroll", s), window.removeEventListener("scroll", s), window.removeEventListener("resize", s);
		};
	}, []), /* @__PURE__ */ Q("svg", {
		class: "tethers",
		id: "tethers",
		"aria-hidden": "true",
		ref: e
	});
}
// src/ui/components/Timeline.jsx
var gs = [
	["1h", 36e5],
	["3h", 108e5],
	["12h", 432e5],
	["All", 1e400]
], _s = [
	1,
	2,
	5,
	10,
	15,
	30,
	60,
	120,
	180,
	360,
	720
].map((e) => e * 6e4), vs = 92, ys = 20, bs = 13, xs = 14;
function Ss(e, t) {
	let n = Math.floor((t - 8) / 5.4);
	return e.length > n ? `${e.slice(0, Math.max(1, n - 1))}…` : e;
}
function Cs() {
	let t = X(), [n, i] = K(108e5), [a, s] = K(!1), [l, u] = K(""), [d, f] = K(!1), p = J(null), m = J(null), h = J(null), g = J(null), _ = J(null), v = J(!1), y = J(""), b = t.timelineFolded;
	q(() => {
		let e = Ti("queuebox.timelineH", null);
		Number.isFinite(e) && p.current && x(e, !1);
	}, []);
	function x(e, n = !0) {
		let r = p.current;
		if (!r) return;
		let i = 3.5 * (parseFloat(getComputedStyle(document.documentElement).fontSize) || 16), a = Math.round(innerHeight / 2);
		e == null ? r.style.removeProperty("--tl-h") : r.style.setProperty("--tl-h", `${Math.round(Math.min(a, Math.max(i, e)))}px`), n && Ei("queuebox.timelineH", e == null ? null : parseFloat(r.style.getPropertyValue("--tl-h"))), t.mapApi?.refit?.();
	}
	function S() {
		_.current && cancelAnimationFrame(_.current), _.current = null, s(!1);
	}
	function C(e = null) {
		let n = g.current;
		if (!n) return;
		let r = e ?? t.replayTs ?? n.t0;
		r >= n.t1 - 1e3 && (r = n.t0);
		let i = (n.t1 - n.t0) / 22e3, a = performance.now();
		s(!0);
		let o = t.events.map((e) => e.ts), c = (e) => {
			r += (e - a) * i, a = e;
			let s = o.find((e) => e > r);
			s && s - r > i * 1500 && (r = s - i * 300), r >= n.t1 ? (S(), t.replay(null)) : (t.replay(r), _.current = requestAnimationFrame(c));
		};
		_.current = requestAnimationFrame(c);
	}
	q(() => (t.timelineApi = {
		stop: S,
		playFrom(e) {
			S(), t.replay(e), C(e);
		}
	}, () => {
		S(), t.timelineApi = null;
	}), []), q(() => {
		let i = t.live, a = h.current, s = m.current;
		if (!i || !a || !s || b) return;
		let l = t.events, u = t.liveNow(), d = parseFloat(getComputedStyle(document.documentElement).fontSize) / 16 || 1, f = Math.max(640, Math.round((s.clientWidth || 900) / d)), p = l.length ? l[0].ts : u - 36e5, _ = u, v = Math.max(_ - n, p - Math.max(2e4, (_ - p) * .06)), x = t.replayTs ?? _, S = `${l.length}|${f}|${Math.floor(_ / 15e3)}|${n}|${document.documentElement.dataset.theme || ""}`;
		if (S !== y.current) {
			y.current = S;
			let t = (e) => vs + (e - v) / (_ - v) * (f - vs - xs), n = [];
			for (let e of Object.values(i.blocks)) {
				for (let t of e.history) t.to >= v && n.push({
					block: e.id,
					agent: t.agent,
					from: t.from,
					to: t.to
				});
				e.holder && n.push({
					block: e.id,
					agent: e.holder,
					from: e.since,
					to: null
				});
			}
			let s = /* @__PURE__ */ new Map();
			for (let t of l) {
				if (t.ts < v) continue;
				let n = typeof t.agent == "string" ? t.agent : t.by;
				n && n !== e && !s.has(n) && s.set(n, t.ts);
			}
			for (let e of n) s.has(e.agent) || s.set(e.agent, e.from);
			let u = (e) => i.agents[e].held.length && !i.agents[e].leftAt ? 1 : 0, p = [...s.keys()].filter((t) => i.agents[t] && t !== e).sort((e, t) => u(t) - u(e) || s.get(e) - s.get(t));
			s.has(e) && p.push(e);
			let m = /* @__PURE__ */ new Map();
			for (let e of p) {
				let t = n.filter((t) => t.agent === e).sort((e, t) => e.from - t.from), r = [];
				for (let e of t) {
					let t = r.findIndex((t) => t <= e.from);
					t < 0 && (t = r.length), r[t] = e.to ?? 1e400, e.row = t;
				}
				m.set(e, Math.max(1, r.length));
			}
			let h = /* @__PURE__ */ new Map(), b = ys;
			for (let e of p) h.set(e, b), b += 6 + m.get(e) * bs;
			let x = b + 4;
			g.current = {
				W: f,
				H: x,
				t0: v,
				t1: _,
				x: t
			}, a.setAttribute("viewBox", `0 0 ${f} ${x}`), a.style.height = `${x * d}px`;
			let C = [], w = p.map((e, t) => {
				let n = H(i, e);
				return `<pattern id="tl-live-${t}" patternUnits="userSpaceOnUse" width="7" height="7" patternTransform="rotate(45)"><rect width="7" height="7" style="fill:color-mix(in srgb, ${n} 34%, var(--surface))"/><rect width="3" height="7" style="fill:color-mix(in srgb, ${n} 58%, var(--surface))"/></pattern>`;
			});
			C.push(`<defs>${w.join("")}</defs>`);
			let T = new Map(p.map((e, t) => [e, t]));
			p.forEach((e, t) => {
				let n = h.get(e), r = 6 + m.get(e) * bs;
				t % 2 == 0 && C.push(`<rect class="lane" x="0" y="${n}" width="${f}" height="${r}"/>`), C.push(`<circle cx="10" cy="${n + 3 + bs / 2}" r="4" fill="${H(i, e)}"/><text class="lane-label" x="20" y="${n + 3 + bs / 2 + 4}">${V(i.agents[e].name.slice(0, 11))}</text>`);
			});
			let E = _ - v, D = _s.find((e) => E / e <= 8) || _s[_s.length - 1];
			for (let e = Math.ceil(v / D) * D; e <= _; e += D) {
				let n = t(e), r = n < f - xs - 34 ? `<text class="tick-label" x="${n + 3}" y="13">${c(e)}</text>` : "";
				C.push(`<line class="tick" x1="${n}" x2="${n}" y1="16" y2="${x}"/>${r}`);
			}
			for (let e of n) {
				let n = h.get(e.agent);
				if (n === void 0) continue;
				let a = n + 4 + e.row * bs, s = Math.max(vs, t(e.from)), l = Math.max(2, t(e.to ?? _) - s), u = o(i, e.block)?.name || e.block, d = e.to ? `color-mix(in srgb, ${H(i, e.agent)} 26%, var(--surface))` : `url(#tl-live-${T.get(e.agent)})`;
				C.push(`<g class="hold${e.to ? "" : " live"}"><rect x="${s}" y="${a}" width="${l}" height="11" rx="2" style="fill:${d}" data-tip="${V(`${r(i, e.agent)} in ${u}, ${c(e.from)} to ${e.to ? c(e.to) : "now"}`)}"></rect>${l > 40 ? `<text x="${s + 4}" y="${a + bs / 2 + 2}">${V(Ss(u, l))}</text>` : ""}</g>`);
			}
			for (let e of l) {
				if (e.ts < v) continue;
				let n = typeof e.agent == "string" ? e.agent : e.by, r = h.get(n);
				if (r === void 0) continue;
				let i = t(e.ts);
				e.type === "test" && !e.ok ? C.push(`<path class="mk-fail" d="M${i - 2.6} ${r - .6} l5.2 5.2 m0 -5.2 l-5.2 5.2" data-tip="${V(`Tests failed, ${c(e.ts)}: ${e.summary || ""}`)}"></path>`) : e.type === "item.add" && e.item?.kind === "question" && C.push(`<path class="mk-ask" d="M${i} ${r - 1} l3 3 -3 3 -3 -3Z" data-tip="${V(`Asked, ${c(e.ts)}: ${e.item.title}`)}"></path>`);
			}
			C.push(`<line class="now-line" x1="${t(_)}" x2="${t(_)}" y1="16" y2="${x}"/>`), C.push(`<rect class="past" id="tl-future" x="0" y="16" width="0" height="${x}"/>`), C.push(`<g id="tl-head"><line class="head-line" x1="0" x2="0" y1="14" y2="${x}"/><circle class="head-knob" cx="0" cy="14" r="4"/></g>`), a.innerHTML = C.join("");
		}
		let C = g.current;
		if (C?.x) {
			let e = C.x(Math.min(x, C.t1)), n = a.querySelector("#tl-head"), r = a.querySelector("#tl-future");
			n && n.setAttribute("transform", `translate(${e} 0)`), r && (r.setAttribute("x", String(e)), r.setAttribute("width", String(t.replayTs ? Math.max(0, C.x(C.t1) - e) : 0)));
		}
	});
	let w = (e) => {
		let n = g.current, r = h.current;
		if (!n || !r) return;
		let i = r.getBoundingClientRect(), a = (e.clientX - i.left) / i.width * n.W, o = n.t0 + (a - vs) / (n.W - vs - xs) * (n.t1 - n.t0);
		o >= n.t1 - (n.t1 - n.t0) * .012 ? t.replay(null) : t.replay(Math.max(n.t0, o));
	};
	return /* @__PURE__ */ Q("section", {
		class: `timeline${b ? " folded" : ""}${d ? " resizing" : ""}`,
		id: "timeline",
		"aria-label": "Timeline",
		ref: p,
		children: [
			/* @__PURE__ */ Q("div", {
				class: "tl-grip",
				role: "separator",
				tabIndex: 0,
				"aria-orientation": "horizontal",
				"aria-label": "Timeline height",
				title: "Timeline height",
				onPointerDown: (e) => {
					if (e.button !== 0) return;
					e.preventDefault();
					let t = e.currentTarget;
					try {
						t.setPointerCapture(e.pointerId);
					} catch {}
					let n = e.clientY, r = m.current?.offsetHeight || 0;
					f(!0);
					let i = (e) => x(r + (n - e.clientY), !1), a = () => {
						f(!1), x(m.current?.offsetHeight || 0, !0), t.removeEventListener("pointermove", i), t.removeEventListener("pointerup", a), t.removeEventListener("pointercancel", a);
					};
					t.addEventListener("pointermove", i), t.addEventListener("pointerup", a), t.addEventListener("pointercancel", a);
				},
				onDblClick: () => x(null, !0),
				onKeyDown: (e) => {
					(e.key === "ArrowUp" || e.key === "ArrowDown") && (e.preventDefault(), x((m.current?.offsetHeight || 0) + (e.key === "ArrowUp" ? 1 : -1) * (e.shiftKey ? 64 : 16), !0));
				}
			}),
			/* @__PURE__ */ Q("div", {
				class: "tl-head",
				children: [
					/* @__PURE__ */ Q("button", {
						class: "icon-btn",
						type: "button",
						"aria-label": a ? "Pause" : "Replay",
						onClick: () => a ? S() : C(),
						children: /* @__PURE__ */ Q($, { name: a ? "pause" : "play" })
					}),
					/* @__PURE__ */ Q("div", {
						class: "seg",
						role: "group",
						"aria-label": "Time range",
						children: gs.map(([e, t]) => /* @__PURE__ */ Q("button", {
							type: "button",
							"aria-pressed": String(t === n),
							onClick: () => {
								y.current = "", i(t);
							},
							children: e
						}, e))
					}),
					/* @__PURE__ */ Q("span", {
						class: "tl-time",
						hidden: !t.replayTs,
						children: t.replayTs ? c(t.replayTs) : ""
					}),
					/* @__PURE__ */ Q("button", {
						class: "btn sm",
						type: "button",
						hidden: !t.replayTs,
						onClick: () => {
							S(), t.replay(null);
						},
						children: "Live"
					}),
					/* @__PURE__ */ Q("span", {
						class: "tl-readout",
						"aria-live": "polite",
						children: l
					}),
					/* @__PURE__ */ Q("button", {
						class: "icon-btn tl-fold",
						type: "button",
						"aria-label": b ? "Show the timeline" : "Hide the timeline",
						"aria-expanded": String(!b),
						onClick: () => {
							y.current = "", t.setTimelineFolded(!b);
						},
						children: /* @__PURE__ */ Q($, { name: "chev" })
					})
				]
			}),
			/* @__PURE__ */ Q("div", {
				class: "tl-body",
				ref: m,
				hidden: b,
				onPointerMove: (e) => {
					let t = e.target.closest?.("[data-tip]")?.getAttribute("data-tip") || "";
					t !== l && u(t);
				},
				onPointerLeave: () => u(""),
				children: /* @__PURE__ */ Q("svg", {
					class: "tl-svg",
					ref: h,
					onPointerDown: (e) => {
						if (g.current) {
							S(), v.current = !0;
							try {
								e.currentTarget.setPointerCapture(e.pointerId);
							} catch {}
							w(e);
						}
					},
					onPointerMove: (e) => v.current && w(e),
					onPointerUp: () => {
						v.current = !1;
					},
					onPointerCancel: () => {
						v.current = !1;
					}
				})
			})
		]
	});
}
// src/ui/components/TopBar.jsx
var ws = {
	snapshot: "Snapshot",
	offline: "Reconnecting",
	connecting: "Connecting"
};
function Ts({ onOpenSettings: e, onOpenHelp: t }) {
	let n = X(), i = J(null), a = J(null), o = J(null);
	q(() => {
		let n = a.current;
		if (!n) return;
		let r = ni({ buttons: [ti({
			title: "Help",
			icon: vi("question"),
			onClick: (e) => t(e?.currentTarget || document.querySelector("button[aria-label=\"Help\"]"))
		}), ti({
			title: "Settings (Ctrl+,)",
			icon: qr.settings,
			onClick: () => e()
		})] });
		return n.replaceWith(r.el), () => {
			r.el.remove();
		};
	}, []), q(() => {
		let e = () => {
			i.current && document.documentElement.style.setProperty("--top-h", `${Math.round(i.current.getBoundingClientRect().bottom)}px`);
		};
		return e(), window.addEventListener("resize", e), () => window.removeEventListener("resize", e);
	}, []), q(() => Ni(Ai.search, () => document.activeElement === o.current, () => o.current?.blur()), []);
	let s = n.replayTs ? "replay" : n.connState || n.mode, l = s === "replay" ? `Replay ${c(n.replayTs)}` : ws[s] || s;
	return /* @__PURE__ */ Q("header", {
		class: "topbar",
		ref: i,
		children: [
			/* @__PURE__ */ Q("div", {
				class: "brand",
				children: [/* @__PURE__ */ Q("span", {
					class: "wordmark",
					children: [/* @__PURE__ */ Q("span", {
						class: "mark",
						"aria-hidden": "true",
						children: [
							/* @__PURE__ */ Q("i", { children: "[" }),
							"Q",
							/* @__PURE__ */ Q("i", { children: "]" })
						]
					}), "QueueBox"]
				}), /* @__PURE__ */ Q("span", {
					class: "board-name",
					id: "board-name",
					children: n.bootError ? "not connected" : n.board?.name || ""
				})]
			}),
			/* @__PURE__ */ Q("span", {
				class: `conn ${s}`,
				id: "conn",
				hidden: s === "live",
				children: [/* @__PURE__ */ Q("i", {}), /* @__PURE__ */ Q("span", { children: l })]
			}),
			/* @__PURE__ */ Q("div", { class: "spacer" }),
			/* @__PURE__ */ Q("div", {
				class: "seg",
				id: "lens",
				role: "group",
				"aria-label": "Map lens",
				children: [
					["work", "Work"],
					["heat", "Heat"],
					["changes", "Changes"]
				].map(([e, t]) => /* @__PURE__ */ Q("button", {
					type: "button",
					"data-lens": e,
					"aria-pressed": String(n.lens === e),
					onClick: () => n.setLens(e),
					children: t
				}, e))
			}),
			/* @__PURE__ */ Q("button", {
				class: "tool",
				id: "active-only",
				type: "button",
				"aria-pressed": String(!!n.activeOnly),
				title: "Hide blocks with nothing going on",
				onClick: () => n.setActiveOnly(!n.activeOnly),
				children: [/* @__PURE__ */ Q("span", { class: "box" }), "Active"]
			}),
			/* @__PURE__ */ Q("button", {
				class: "tool",
				id: "items-btn",
				type: "button",
				"aria-pressed": String(n.listOpen && !n.selected),
				title: "Every open item on the board",
				onClick: () => n.toggleList(),
				children: "Items"
			}),
			/* @__PURE__ */ Q("button", {
				class: "tool",
				id: "new-item",
				type: "button",
				"aria-haspopup": "dialog",
				"aria-expanded": String(!!n.newItemAnchor),
				title: "File a bug or task (N)",
				onClick: (e) => n.openNewItem(e.currentTarget),
				children: "New Item"
			}),
			/* @__PURE__ */ Q("label", {
				class: "search",
				children: [
					/* @__PURE__ */ Q("span", {
						id: "search-ic",
						children: /* @__PURE__ */ Q($, { name: "search" })
					}),
					/* @__PURE__ */ Q("input", {
						ref: o,
						id: "search",
						type: "search",
						placeholder: "Search",
						"aria-label": "Find a block or a file path",
						autocomplete: "off",
						spellcheck: !1,
						value: n.searchText,
						onInput: (e) => n.setSearch(e.currentTarget.value),
						onKeyDown: (e) => {
							if (e.key === "Enter" && n.search) {
								let [e] = n.search.matches;
								if (n.search.path) {
									if (e) {
										let t = n.live.blocks[e];
										U(`${n.searchText.trim()} is in ${n.nameOf(e)}${t.holder ? `, reserved by ${r(n.live, t.holder)}` : ", free"}.`), n.select(e);
									} else U("No block covers that path yet; it shows under Unmapped files.");
								} else n.search.matches.size === 1 && n.select(e);
							}
						}
					}),
					/* @__PURE__ */ Q("kbd", { children: "/" })
				]
			}),
			/* @__PURE__ */ Q("div", {
				id: "app-tools",
				ref: a
			})
		]
	});
}
// src/ui/App.jsx
function Es() {
	let e = X(), t = J(null), n = () => [
		...ja ? [ii({
			label: "Desktop notifications",
			help: "Get a desktop notification when an agent asks you something or needs your permission, or edits a block another agent has reserved. Only while this tab isn’t in front.",
			get: Ma,
			set: Na
		})] : [],
		ii({
			label: "Wake idle agents",
			help: "When an agent is sitting idle and something is waiting for it (your reply, work you gave it, or the next queued task), QueueBox gets it going. Once per idle spell it also asks the agent to look over the board and suggest who should take what. Works for agents started with qb run. When off, idle agents wait until you prompt them. Applies to everyone using this board.",
			get: () => Z.board?.nudgeIdle !== !1,
			set: (e) => Z.boardOp({
				op: "settings",
				nudgeIdle: e
			}, e ? "The board will wake idle agents when work waits for them." : "Idle agents stay stopped until their next prompt.")
		}),
		ii({
			label: "Auto-apply suggestions",
			help: "When an agent suggests who should take what, the board applies it right away, as your Apply would, except for work someone is already doing and items another suggestion moved first; those stay a suggestion for you. Each one shows in Needs you with Undo for 10 minutes. Applies to everyone using this board.",
			get: () => Z.board?.autoApply === !0,
			set: (e) => Z.boardOp({
				op: "settings",
				autoApply: e
			}, e ? "The board applies agents' suggestions as they land." : "Suggestions wait for you again.")
		}),
		ii({
			label: "Wait for context",
			help: "Normally the next queued task goes straight to whichever agent is free. When this is on, a task can wait up to 10 minutes for a busy agent who has done far more work in that part of the code than anyone free. Applies to everyone using this board.",
			get: () => (Z.board?.waitForContext || 0) > 0,
			set: (e) => Z.boardOp({
				op: "settings",
				waitForContext: e ? 10 : 0
			}, e ? "Queued work waits up to 10 minutes for the agent who knows it." : "Queued work goes to a free agent at once.")
		}),
		ii({
			label: "Active blocks only",
			help: "Hide the quiet blocks. The map keeps only blocks that are reserved, queued, recently edited, failing a test, or changed on a branch.",
			get: () => !!Z.activeOnly,
			set: (e) => Z.setActiveOnly(e)
		})
	], r = () => {
		si({ sections: [{
			title: "Board",
			rows: n()
		}] });
	};
	return q(() => {
		document.body.dataset.lens = e.lens, document.body.classList.toggle("replaying", !!e.replayTs);
	}, [e.lens, e.replayTs]), q(() => {
		Z.dnd = Za(Z);
		let e = z.subscribe(() => Z.render()), t = Ni(Ai.menu + 10, () => !!document.querySelector(".solenoid-settings"), () => document.querySelector(".solenoid-settings__close")?.click()), n = (e) => {
			(e.isComposing || e.keyCode === 229) && e.key === "Enter" && e.stopImmediatePropagation();
		}, i = (e) => {
			if (e.key === "," && (e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && !document.querySelector(".solenoid-settings")) {
				e.preventDefault(), r();
				return;
			}
			let t = e.target.closest?.("input,textarea,select");
			e.key === "?" && !t && !e.ctrlKey && !e.metaKey && !e.altKey ? (e.preventDefault(), Do(document.querySelector("button[aria-label=\"Help\"]"))) : e.key === "/" && !t ? (e.preventDefault(), document.getElementById("search")?.focus()) : (e.key === "t" || e.key === "T") && !t && !e.ctrlKey && !e.metaKey && !e.altKey ? Z.mapApi?.tidy?.() : e.key !== "n" && e.key !== "N" || t || e.ctrlKey || e.metaKey || e.altKey || Z.mode !== "live" || (e.preventDefault(), Z.openNewItem(document.getElementById("new-item")));
		};
		return document.addEventListener("keydown", n, !0), document.addEventListener("keydown", i), () => {
			Z.dnd?.destroy?.(), Z.dnd = null, e?.(), t(), document.removeEventListener("keydown", n, !0), document.removeEventListener("keydown", i);
		};
	}, []), /* @__PURE__ */ Q(I, { children: [
		/* @__PURE__ */ Q("div", {
			class: "app",
			id: "app",
			children: [
				/* @__PURE__ */ Q(Zo, {
					onOpenSettings: r,
					onOpenHelp: Do
				}),
				/* @__PURE__ */ Q(Ts, {
					onOpenSettings: r,
					onOpenHelp: Do
				}),
				/* @__PURE__ */ Q(ro, {}),
				/* @__PURE__ */ Q(Xo, { onRegisterTileMenu: (e) => t.current = e }),
				/* @__PURE__ */ Q(ds, { onTileMenu: (...e) => t.current?.(...e) }),
				/* @__PURE__ */ Q(co, {}),
				/* @__PURE__ */ Q(Cs, {})
			]
		}),
		/* @__PURE__ */ Q(hs, {}),
		/* @__PURE__ */ Q(Oo, {}),
		/* @__PURE__ */ Q(Ao, {})
	] });
}
// src/ui/main.jsx
gi({
	slotRoles: [
		{
			slot: "gold",
			label: "Needs you"
		},
		{
			slot: "vermilion",
			label: "Conflicts, failures"
		},
		{
			slot: "green",
			label: "Working, passing"
		},
		{
			slot: "amber",
			label: "Heat"
		},
		{
			slot: "sky",
			label: "First agent"
		},
		{
			slot: "violet",
			label: "Second agent"
		},
		{
			slot: "pink",
			label: "Third agent"
		},
		{
			slot: "blue",
			label: "Fourth agent"
		},
		{
			slot: "purple",
			label: "Fifth agent"
		},
		{
			slot: "gray",
			label: "You"
		}
	],
	isMobile: () => matchMedia("(max-width: 860px)").matches
});
var Ds = document.getElementById("app"), Os = document.getElementById("scrim"), ks = document.getElementById("tethers");
Os?.remove(), ks?.remove();
var As = document.createElement("div");
As.id = "root", As.style.display = "contents", Ds ? Ds.replaceWith(As) : document.body.append(As), Re(/* @__PURE__ */ Q(Es, {}), As), Vi(), ki(() => Z.viewNow && Z.replayTs ? Z.replayTs : Date.now()), Ya(), window.queuebox = Z;
