// node_modules/preact/dist/preact.mjs
var e, t, n, r, i, a, o, s, c, l, u = Symbol.for("pv"), d = {}, f = [], p = /^m(i|n|o|s|text|space)$/, m = Array.isArray, h = f.slice, g = Object.assign;
function _(e) {
	e && e.parentNode && e.remove();
}
function v(n, r, i, a, o) {
	var s = {
		type: n,
		props: r,
		key: i,
		ref: a,
		__k: null,
		__: null,
		__b: 0,
		__e: null,
		__c: null,
		constructor: u,
		__v: o || ++t,
		__i: -1,
		__u: 0
	};
	return !o && e.vnode && e.vnode(s), s;
}
function y(e) {
	return e.children;
}
function b(e, t) {
	this.props = e, this.context = t, this.__g = 0;
}
function x(e, t) {
	if (t == null) return e.__ && x(e.__, e.__i + 1);
	for (var n; t < e.__k.length; t++) if ((n = e.__k[t]) && n.__e) return n.__e;
	return typeof e.type != "function" || e.props.__P ? null : x(e);
}
function S(t) {
	var n, r = t.__v, i = r.__e, a = [], o = [], s = t.__P;
	s && ((n = g({ constructor: u }, r)).__v = r.__v + 1, e.vnode && e.vnode(n), N(s, n, r, t.__n, s.namespaceURI, 32 & r.__u ? [i] : null, a, i || x(r), 32 & r.__u, o), n.__v = r.__v, n.__.__k[n.__i] = n, I(a, n, o), r.__ = r.__e = null, n.__e != i && C(n));
}
function C(e) {
	if ((e = e.__) && e.__c && !e.props.__P) return e.__e = null, e.__k.some(function(t) {
		return t && (e.__e = t.__e);
	}), C(e);
}
function w(t) {
	(8 & t.__g || (t.__g |= 8, n.push(t), i++)) && r == e.debounceRendering || ((r = e.debounceRendering) || queueMicrotask)(T);
}
function T() {
	try {
		for (var e, t = 1; n.length;) n.length > t && n.sort(a), e = n.shift(), t = n.length, 8 & e.__g && S(e);
	} finally {
		(i = n.length) && (r || queueMicrotask)(T);
	}
}
function E(e, t, n, r, i, a, o, s, c, l, u) {
	var p, m, h, g, _, v, y = r.__k || f, b = t.length;
	for (c = D(n, t, y, c, b), p = 0; p < b; p++) (h = n.__k[p]) != null && (m = ~h.__i && y[h.__i] || d, h.__i = p, v = N(e, h, m, i, a, o, s, c, l, u), g = h.__e, (m.ref != h.ref || 8 & m.__u) && (m.ref && te(m.ref, null, h, m), h.ref && u.push(h.ref, h.__c || g, h)), _ ||= g, 4 & h.__u ? (c = O(h, c, e, !m.__v), m.__e && (m.__e = null)) : typeof h.type == "function" && v !== void 0 ? c = v : g && (c = g.nextSibling), h.__u &= -21);
	return n.__e = _, c;
}
function D(e, t, n, r, i) {
	var a, o, s, c, l, d, f, p, h, g = n.length, _ = g, b = 0, S = 0, C = e.__k = Array(i);
	for (a = 0; a < i; a++) (o = t[a]) != null && typeof o != "boolean" && typeof o != "function" ? (typeof o != "object" || o.constructor === String ? o = C[a] = v(null, o) : m(o) ? o = C[a] = v(y, { children: o }) : o.constructor === u && o.__b ? o = C[a] = v(o.type, o.props, o.key, o.ref, o.__v) : C[a] = o, c = a + b, o.__ = e, o.__b = e.__b + 1, s = null, ~(l = o.__i = k(o, n, c, _)) && (_--, (s = n[l]) && (s.__u |= 2)), s && s.__v ? (o.__u |= 16, l == c - 1 ? b-- : l == c + 1 ? b++ : l != c && (l > c ? b-- : b++, S = 1)) : (~l || (i > g ? b-- : i < g && b++), typeof o.type != "function" && (o.__u |= 4))) : C[a] = null;
	if (S) {
		for (d = [], f = [], a = 0; a < i; a++) if ((o = C[a]) && 16 & o.__u) {
			for (b = 0, p = d.length; b < p;) d[h = b + p >> 1] < o.__i ? b = h + 1 : p = h;
			d[b] = o.__i, f[a] = b + 1;
		}
		for (b = d.length; a--;) f[a] && (f[a] == b ? b-- : C[a].__u |= 4);
	}
	if (_) for (a = 0; a < g; a++) !(s = n[a]) || 2 & s.__u || (s.__e == r && (r = x(s)), ne(s, s));
	return r;
}
function O(e, t, n, r) {
	var i, a, o, s;
	if (typeof e.type == "function") {
		if (e.props.__P) return t;
		if (i = e.__k) for (a = 0; a < i.length; a++) i[a] && (i[a].__ = e, t = O(i[a], t, n, !1));
		return t;
	}
	for (t && !t.parentNode && (t = x(e)) && !t.parentNode && (t = null), o = e.__e, s = t; s && s.nodeType == 8;) s = s.nextSibling;
	for (o != s && (!r && n.moveBefore && o.parentNode ? n.moveBefore(o, t) : n.insertBefore(o, t || null)), t = o; (t &&= t.nextSibling) && t.nodeType == 8 && !t.data.startsWith("$s"););
	return t;
}
function k(e, t, n, r) {
	var i, a = e.key, o = e.type, s = t[n], c = s && !(2 & s.__u);
	if (s === null && a == null || c && a == s.key && o == s.type) return n;
	if (r > +!!c) {
		for (i = n - 1; i >= 0; i--) if ((s = t[i]) && !(2 & s.__u) && a == s.key && o == s.type) return i;
		for (i = n + 1; i < t.length; i++) if ((s = t[i]) && !(2 & s.__u) && a == s.key && o == s.type) return i;
	}
	return -1;
}
function A(e, t, n) {
	n ??= "", t[0] == "-" ? e.setProperty(t, n) : e[t] = n;
}
function j(e, t, n, r, i) {
	var a, o;
	if (t == "style") {
		if (typeof n == "string") e.style.cssText = n;
		else {
			if (typeof r == "string" && (e.style.cssText = r = ""), r) for (t in r) n && t in n || A(e.style, t);
			if (n) for (t in n) r && n[t] == r[t] || A(e.style, t, n[t]);
		}
	} else if (t[0] == "o" && t[1] == "n") typeof n != "function" && (n = null), typeof r != "function" && (r = null), (e.__e ||= {})[t] = n, n && r || (o = l[t] || (l[t] = M(t)), (e.__a ||= {})[t] = c, a = t != (t = t.replace(s, "$1")), (t = t.slice(2))[0] < "a" && (t = t.toLowerCase()), n ? e.addEventListener(t, o, a) : e.removeEventListener(t, o, a));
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
function M(t) {
	return function(n) {
		var r = this.__e;
		if (r) {
			if (r = r[t], n[o] == null) n[o] = c++;
			else if (n[o] < this.__a[t]) return;
			return r(e.event ? e.event(n) : n);
		}
	};
}
function N(t, n, r, i, a, o, s, c, l, d) {
	var p, h, v, S, C, w, T, D, O, k, A, j, M, N, I, te, ie, ae, oe = n.type;
	if (n.constructor !== u) return null;
	128 & r.__u && (l = 32 & r.__u, p = r.__c.__z) && (n.__u |= l, h = o = [], p.nodeType == 8 ? c = P(p, o) : o.push(p), c = o[0] || c), (p = e.__b) && p(n);
	e: if (typeof oe == "function") {
		v = s.length;
		try {
			if (D = n.props, O = (p = oe.prototype) && p.render, k = (p = oe.contextType) && i[p.__c], A = p ? k ? k.props.value : p.__ : i, (S = r.__c) ? (n.__c = S, 2 & S.__g && (S.__g |= 1)) : (O ? n.__c = S = new oe(D, A) : (n.__c = S = new b(D, A), S.constructor = oe, S.render = re), k && k.sub(S), S.state || (S.state = {}), S.__n = i, S.__g |= 8, S.__h = [], S.__k = []), O && (S.__s || (S.__s = S.state), oe.getDerivedStateFromProps && (S.__s == S.state && (S.__s = g({}, S.__s)), g(S.__s, oe.getDerivedStateFromProps(D, S.__s)))), C = S.props, w = S.state, S.__v = n, r.__c) {
				if (D !== C && O && !oe.getDerivedStateFromProps && S.componentWillReceiveProps && S.componentWillReceiveProps(D, A), n.__v == r.__v && !(8 & S.__g) || !(4 & S.__g) && S.shouldComponentUpdate && !1 === S.shouldComponentUpdate(D, S.__s, A)) {
					n.__v != r.__v && (S.props = D, S.state = S.__s, S.__g &= -9), n.__e = r.__e, n.__k = r.__k, n.__k.some(function(e) {
						e && (e.__ = n);
					}), f.push.apply(S.__h, S.__k), S.__k = [], S.__h.length && s.push(S), c = x(r);
					break e;
				}
				S.componentWillUpdate && S.componentWillUpdate(D, S.__s, A), O && S.componentDidUpdate && S.__h.push(function() {
					S.componentDidUpdate(C, w, T);
				});
			} else O && !oe.getDerivedStateFromProps && S.componentWillMount && S.componentWillMount(), O && S.componentDidMount && S.__h.push(S.componentDidMount);
			S.context = A, S.props = D, S.__P = t, S.__g &= -5, j = e.__r, M = O ? 25 : 0;
			do
				S.__g &= -9, j && j(n), p = S.render(S.props, S.state = S.__s, S.context);
			while (8 & S.__g && ++M < 25);
			O && (f.push.apply(S.__h, S.__k), S.__k = []), S.state = S.__s, S.getChildContext && (i = g({}, i, S.getChildContext())), O && r.__c && S.getSnapshotBeforeUpdate && (T = S.getSnapshotBeforeUpdate(C, w)), N = p && p.type === y && p.key == null ? p.props.children : p, D.__P && (p = c, a = (t = D.__P).namespaceURI, l = o = null, r.props && r.props.__P != t && (r.__k.some(function(e) {
				e && ne(e, e);
			}), r.__k = null), c = r.__k ? x(r, 0) : null), c = E(t, m(N) ? N : [N], n, r, i, a, o, s, c, l, d), D.__P && (n.__e = null, c = p), n.__u &= -161, h && h.some(_), S.__h.length && s.push(S), 1 & S.__g && (S.__g &= -4);
		} catch (t) {
			if (s.length = v, n.__v = null, l || o) {
				if (t && t.then) {
					if (n.__u |= 128 | l, o) {
						for (~(ie = o.indexOf(c || void 0)) || (ie = o.length); (ae = o[ie - 1]) && ae.nodeType == 8;) ie--;
						for (; ie < o.length; ie++) if (ae = o[ie]) {
							if (o[ie] = null, I) {
								if (ae == te) break;
							} else {
								if (ae.nodeType != 8) break;
								ae.data.startsWith("$s") && (te = P(I = ae));
							}
						}
					}
					if (!I) {
						for (; c && c.nodeType == 8 && c.nextSibling;) c = c.nextSibling;
						I = c;
					}
					(p = P(I = n.__c.__z || (n.__c.__z = I))) ? (n.__e = I, c = p) : n.__e = c, c &&= c.nextSibling;
				} else o && o.some(_);
			} else n.__e = r.__e;
			n.__k ||= r.__k || [], t && t.then || F(n), e.__e(t, n, r);
		}
	} else c = n.__e = ee(r.__e, n, r, i, a, o, s, l, d, t);
	return (p = e.diffed) && p(n), c;
}
function P(e, t) {
	if (e && e.nodeType == 8 && e.data.startsWith("$s")) for (var n = 1; e = e.nextSibling;) {
		if (e.nodeType == 8) {
			if (e.data.startsWith("$s")) n++;
			else if (e.data.startsWith("/$s") && !--n) return e;
		}
		t && t.push(e);
	}
}
function F(e) {
	e && (e.__c && (e.__c.__g |= 4), e.__k && e.__k.some(F));
}
function I(t, n, r) {
	for (var i = 0; i < r.length;) te(r[i++], r[i++], r[i++]);
	e.__c && e.__c(n, t), t.some(function(n) {
		try {
			t = n.__h, n.__h = [], t.some(function(e) {
				e.call(n);
			});
		} catch (t) {
			e.__e(t, n.__v);
		}
	});
}
function ee(t, n, r, i, a, o, s, c, l, u) {
	var f, g, v, y, b, S, C, w, T = r.props || d, D = n.props, O = n.type;
	if (O == "svg" ? a = "http://www.w3.org/2000/svg" : O == "math" ? a = "http://www.w3.org/1998/Math/MathML" : a ||= "http://www.w3.org/1999/xhtml", o) {
		for (f = 0; f < o.length; f++) if ((b = o[f]) && (O ? b.localName == O : b.nodeType == 3)) {
			t = b, o[f] = null;
			break;
		}
	}
	if (!t) {
		if (w = u.ownerDocument || document, !O) return w.createTextNode(D);
		t = w.createElementNS(a, O, D.is ? D : u), c &&= (e.__m && e.__m(n, o), !1), o = null;
	}
	if (O) {
		if (u = O == "template" && t.content || t, o = O == "textarea" && D.defaultValue != null ? null : o && h.call(u.childNodes), !c && o) for (T = {}, f = 0; f < t.attributes.length; f++) T[(b = t.attributes[f]).name] = b.value;
		for (f in T) b = T[f], f == "dangerouslySetInnerHTML" ? v = b : f == "children" || f in D || f == "value" && "defaultValue" in D || f == "checked" && "defaultChecked" in D || j(t, f, null, b, a);
		for (f in D) b = D[f], f == "children" ? y = b : f == "dangerouslySetInnerHTML" ? g = b : f == "value" ? S = b : f == "checked" ? C = b : c && typeof b != "function" || T[f] === b || j(t, f, b, T[f], a);
		g ? (c || v && (g.__html == v.__html || g.__html == t.innerHTML) || (t.innerHTML = g.__html), n.__k = []) : (v && (t.textContent = ""), (O == "foreignObject" || a == "http://www.w3.org/1998/Math/MathML" && p.test(O)) && (a = "http://www.w3.org/1999/xhtml"), E(u, m(y) ? y : [y], n, r, i, a, o, s, o ? o[0] : r.__k && x(r, 0), c, l), o && o.some(_)), c && O != "textarea" || (f = "value", O == "progress" && S == null ? t.removeAttribute(f) : S == null || S === t[f] && (O != "progress" || S) || j(t, f, S, T[f], a), f = "checked", C != null && C != t[f] && j(t, f, C, T[f], a));
	} else T === D || c && t.data == D || (t.data = D);
	return t;
}
function te(t, n, r, i) {
	try {
		typeof t == "function" ? n ? n.__x = t(n) || 1 : (i &&= i.__c || i.__e) && (n = i.__x) && (i.__x = null, typeof n == "function" ? n() : t(null)) : t.current = n;
	} catch (t) {
		e.__e(t, r);
	}
}
function ne(t, n, r) {
	var i, a, o, s;
	if (e.unmount && e.unmount(t), !(i = t.ref) || i.current && i.current != t.__e || te(i, null, n, t), i = t.__c) {
		if (i.componentWillUnmount) try {
			i.componentWillUnmount();
		} catch (t) {
			e.__e(t, n);
		}
		i.__P = i.__n = null;
	}
	if (i = t.__k) for (s = 0; s < i.length; s++) i[s] && ne(i[s], n, typeof t.type != "function" || r && !t.props.__P);
	!r && (i = t.__c) && (i = i.__z) && (a = P(i, o = [])) && (i == t.__e && o.some(_), _(a), _(i)), r || _(t.__e), t.__e = t.__c = t.__ = null;
}
function re(e, t, n) {
	return this.constructor(e, n);
}
function ie(t, n) {
	var r, i, a, o;
	e.__ && e.__(t, n), n.nodeType == 9 && (n = n.documentElement), i = (r = t && 32 & t.__u) ? null : n.__k, n.__k = v(y, { children: [t] }), a = [], o = [], N(n, n.__k, i || d, d, n.namespaceURI, i ? null : n.firstChild ? h.call(n.childNodes) : null, a, i ? i.__e : n.firstChild, r, o), I(a, n.__k, o), n.__k.props.children = null;
}
e = { __e: function(e, t, n, r) {
	for (var a, o, s; t = t.__;) if ((a = t.__c) && !(1 & a.__g)) {
		a.__g |= 4;
		try {
			if ((s = (o = a.constructor) && o.getDerivedStateFromError) && a.setState(o.getDerivedStateFromError(e)), a.componentDidCatch && (a.componentDidCatch(e, r || {}), s = 1), s && 8 & a.__g) return void (a.__g |= 2);
		} catch (t) {
			e = t;
		}
	}
	throw i = 0, e;
} }, t = 0, b.prototype.setState = function(e, t) {
	var n = this.__s;
	n && n != this.state || (n = this.__s = g({}, this.state)), typeof e == "function" && (e = e(g({}, n), this.props)), e && (g(n, e), this.__v && (t && this.__k.push(t), w(this)));
}, b.prototype.forceUpdate = function(e) {
	this.__v && (this.__g |= 4, e && this.__h.push(e), w(this));
}, b.prototype.render = y, n = [], i = 0, a = function(e, t) {
	return e.__v.__b - t.__v.__b;
}, o = Symbol(), s = /(PointerCapture)$|Capture$/i, c = 0, l = {};
// ui/theme/core/storeKit.js
function ae() {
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
function oe(e = !1) {
	let { notify: t, subscribe: n } = ae(), r = e;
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
function se(e) {
	try {
		return localStorage.getItem(e);
	} catch {
		return null;
	}
}
function ce(e, t) {
	try {
		localStorage.setItem(e, t);
	} catch {}
}
// ui/theme/core/colormaps.js
var le = {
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
}, ue = new Map(Object.keys(le).map((e) => [e.toLowerCase(), e]));
Object.entries(le).map(([e, t]) => ({
	name: e,
	family: t.family
}));
function de(e) {
	let t = e.trim(), n = /_r$/i.test(t), r = ue.get((n ? t.slice(0, -2) : t).toLowerCase());
	return r === void 0 ? void 0 : n ? `${r}_r` : r;
}
var fe = (e) => [
	parseInt(e.slice(1, 3), 16),
	parseInt(e.slice(3, 5), 16),
	parseInt(e.slice(5, 7), 16)
], pe = new Map(Object.entries(le).map(([e, t]) => [e, t.stops.map(fe)]));
function me(e, t) {
	let n = de(e);
	if (!n) return null;
	let r = n.endsWith("_r"), i = pe.get(r ? n.slice(0, -2) : n);
	if (!i) return null;
	let a = Math.max(0, Math.min(1, Number.isFinite(t) ? t : .5)), o = (r ? 1 - a : a) * (i.length - 1), s = Math.min(i.length - 2, Math.floor(o)), c = o - s, l = i[s], u = i[s + 1];
	return [
		l[0] + (u[0] - l[0]) * c,
		l[1] + (u[1] - l[1]) * c,
		l[2] + (u[2] - l[2]) * c
	];
}
// ui/theme/core/palette.js
function he(e) {
	let t = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(e.trim());
	return t ? [
		parseInt(t[1], 16),
		parseInt(t[2], 16),
		parseInt(t[3], 16)
	] : null;
}
var L = (e) => typeof e == "string" && /^#[0-9a-fA-F]{6}$/.test(e);
function ge(e, t, n) {
	e /= 255, t /= 255, n /= 255;
	let r = Math.max(e, t, n), i = r - Math.min(e, t, n), a = r, o = r === 0 ? 0 : i / r, s = 0;
	return i !== 0 && (s = r === e ? (t - n) / i + (t < n ? 6 : 0) : r === t ? (n - e) / i + 2 : (e - t) / i + 4), [
		s * 60,
		o,
		a
	];
}
function _e(e, t, n) {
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
function ve(e, t) {
	let n = he(e);
	return n ? `rgba(${n[0]},${n[1]},${n[2]},${t})` : `rgba(139,124,246,${t})`;
}
var ye = /* @__PURE__ */ new Map();
function be(e) {
	let t = ye.get(e);
	if (t !== void 0) return t;
	let n = Se(e);
	return ye.set(e, n), n;
}
var xe = 3;
function Se(e) {
	return he(e) ? 1.05 / ($t(e) + .05) >= xe ? "#fff" : "#1a1a1a" : "#fff";
}
function Ce(e) {
	for (let t of Ae) {
		let n = e[t];
		if (n) {
			for (let e of ["dark", "light"]) {
				let t = Te(n, e);
				ye.has(t) || ye.set(t, Se(t));
			}
			ye.has(n) || ye.set(n, Se(n));
		}
	}
}
var we = .045;
function Te(e, t) {
	if (t !== "light") return e;
	let n = he(e);
	if (!n) return e;
	let [r, i, a] = ge(...n);
	return _e(r, i, Math.max(0, a - we));
}
function Ee(e) {
	let t = he(e);
	if (!t) return e;
	let [n, r, i] = ge(...t);
	return _e(n, r, Math.max(0, i - .07));
}
var De = .23;
function Oe(e) {
	let t = he(e);
	if (!t) return e;
	let [n, r, i] = ge(...t);
	return _e(n, r, Math.max(0, i - De));
}
var ke = {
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
}, Ae = [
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
], je = .85, Me = .91, Ne = -12;
function Pe(e, t, n, r) {
	if (!he(e)) return e;
	let [i, a, o] = R(e);
	return rn(i * t, a * n, o + r);
}
function Fe(e) {
	let t = he(e);
	if (!t) return e;
	let [n, r, i] = ge(...t);
	return _e(n, r, i * je);
}
function Ie(e) {
	return Pe(e, Me, 1, Ne);
}
var Le = [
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
function Re(e) {
	return Object.prototype.hasOwnProperty.call(ke, e);
}
new Map(Le.map((e) => [e.var, e]));
var ze = {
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
}, Be = {
	orange: "#e69f00",
	sky: "#56b4e9",
	green: "#009e73",
	yellow: "#f0e442",
	blue: "#0072b2",
	vermilion: "#d55e00",
	purple: "#cc79a7"
}, Ve = {
	gray: "#999999",
	gold: Be.orange,
	lime: Be.yellow,
	pink: Be.purple,
	sky: Be.sky,
	vermilion: Be.vermilion,
	violet: Be.blue,
	green: Be.green,
	amber: Be.orange,
	blue: Be.blue,
	teal: Be.sky,
	purple: Be.purple
}, He = {
	yellow: "#b58900",
	orange: "#cb4b16",
	red: "#dc322f",
	magenta: "#d33682",
	violet: "#6c71c4",
	blue: "#268bd2",
	cyan: "#2aa198",
	green: "#859900"
}, Ue = {
	gray: "#93a1a1",
	vermilion: He.red,
	amber: He.orange,
	gold: "#d9a521",
	lime: He.green,
	green: "#5e9e4a",
	teal: He.cyan,
	sky: "#5fa8d8",
	blue: He.blue,
	violet: He.violet,
	purple: "#9156a8",
	pink: He.magenta
}, We = [.42, .9];
function Ge() {
	let e = Ae.map((e) => R(ke[e])[0]), t = Math.min(...e), n = Math.max(...e), [r, i] = We;
	return Object.fromEntries(Ae.map((a, o) => [a, rn(r + (e[o] - t) / (n - t) * (i - r), 0, 0)]));
}
var Ke = Ge(), qe = ([, e, t]) => [e * Math.cos(t * Math.PI / 180), e * Math.sin(t * Math.PI / 180)];
function Je(e, t, n) {
	let [r, i] = qe(e), [a, o] = [r + (t[0] - r) * n, i + (t[1] - i) * n];
	return rn(e[0], Math.hypot(a, o), Math.atan2(o, a) * 180 / Math.PI);
}
function Ye(e, t, n, r) {
	let i = qe(R(e[t]));
	return Object.fromEntries(Ae.map((a) => [a, a === t ? e[a] : Je(R(e[a]), i, a === "gray" ? r : n)]));
}
var Xe = .1, Ze = .03, Qe = Ye({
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
}, "lime", Xe, Ze), $e = Ye({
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
}, "blue", Xe, Ze), et = .35, tt = .175, nt = 45, rt = 1 / 3, it = 80, at = 3, ot = $t("#ffff00");
function st(e, t) {
	let [n, r, i] = R(e), [a, o, s] = R(t), c = i * Math.PI / 180, l = s * Math.PI / 180;
	return Math.hypot(n - a, r * Math.cos(c) - o * Math.cos(l), r * Math.sin(c) - o * Math.sin(l));
}
function ct(e, t, n) {
	if ($t(_e(e, t, n)) >= tt) return _e(e, t, n);
	let r = 0, i = t;
	for (let t = 0; t < 20; t++) {
		let t = (r + i) / 2;
		$t(_e(e, t, n)) >= tt ? r = t : i = t;
	}
	return _e(e, r, n);
}
function lt() {
	let e = (e) => ge(...he(ke[e])), t = [...new Set(Le.map((e) => e.slot))], n = 1e400;
	for (let e of t) for (let r of t) e < r && (n = Math.min(n, st(ke[e], ke[r])));
	let r = Ae.filter((e) => e !== "gray").sort((t, n) => e(t)[0] - e(n)[0]), i = r.map((t, n) => {
		let [i, a, o] = e(t), s = (e(r[(n + 1) % r.length])[0] - i + 360) % 360 * rt, c = (i - e(r[(n - 1 + r.length) % r.length])[0] + 360) % 360 * rt, l = nt * (1 - $t(_e(i, 1, 1)) / ot);
		return {
			slot: t,
			h: i,
			sat: 1 - (1 - a) * et,
			value: 1 - (1 - o) * et,
			from: -Math.min(l, c),
			to: Math.min(l, s),
			reach: l
		};
	}).sort((e, t) => t.reach - e.reach), a = { gray: ke.gray };
	for (let e of i) a[e.slot] = ct(e.h, e.sat, e.value);
	for (let e = 0; e < at; e++) for (let e of i) {
		let t = Ae.filter((t) => t !== e.slot).map((e) => a[e]), r = (e) => Math.min(...t.map((t) => st(e, t))), i = null, o = -1, s = a[e.slot], c = -1;
		for (let t = 0; t <= it; t++) {
			let a = ct(e.h + e.from + (e.to - e.from) * t / it, e.sat, e.value), l = r(a);
			l >= n && $t(a) > o && (i = a, o = $t(a)), l > c && (s = a, c = l);
		}
		a[e.slot] = i ?? s;
	}
	return a;
}
var ut = lt(), dt = .4, ft = .92, pt = .8, mt = .65, ht = .1, gt = .03, _t = (e) => {
	let [t, n, r] = me("plasma", e), i = (e) => Math.round(e).toString(16).padStart(2, "0");
	return R(`#${i(t)}${i(n)}${i(r)}`);
};
function vt() {
	let e = qe(_t(dt)), t = {};
	for (let n of Ae) {
		let [r, i, a] = R(ke[n]);
		t[n] = Je([
			r,
			i * mt,
			a
		], e, n === "gray" ? gt : ht);
	}
	return t;
}
var yt = vt(), bt = {
	Default: { ...ke },
	Muted: ze,
	"Colorblind-safe": Ve,
	Solarized: Ue,
	Equinox: Ke,
	Orchard: Qe,
	Blueprint: $e,
	Neon: ut,
	"Dawn and Dusk": yt
}, xt = Object.keys(bt);
`${We[0]}${We[1]}`, Xe * 100, Xe * 100, Xe * 100, Xe * 100, et * 100, et * 100, Object.fromEntries(Ae.map((e) => {
	if (e === "gray") return [e, ke.gray];
	let [t, n, r] = ge(...he(ke[e]));
	return [e, ct(t, 1 - (1 - n) * et, 1 - (1 - r) * et)];
})), mt * 100, ht * 100, mt * 100, Object.fromEntries(Ae.map((e) => {
	let [t, n, r] = R(ke[e]);
	return [e, rn(t, n * mt, r)];
})), ht * 100;
var St = [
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
], Ct = St.map((e) => e.key), wt = {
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
}, Tt = {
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
}, Et = {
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
}, Dt = {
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
}, Ot = {
	b03: "#002b36",
	b02: "#073642",
	b01: "#586e75",
	b00: "#657b83",
	b0: "#839496",
	b1: "#93a1a1",
	b2: "#eee8d5",
	b3: "#fdf6e3"
}, kt = {
	dark: {
		appBg: "#03303b",
		canvasBg: Ot.b03,
		canvasDot: Ot.b02,
		surface: Ot.b02,
		surfaceSunken: "#03303b",
		surfaceRaised: "#113d48",
		border: "#234a54",
		borderStrong: "#34555e",
		borderSubtle: "#17414c",
		text: Ot.b1,
		textBright: Ot.b2,
		textDim: Ot.b0,
		textMuted: Ot.b00
	},
	light: {
		appBg: "#e7e2d1",
		canvasBg: Ot.b2,
		canvasDot: "#dad4bf",
		surface: Ot.b3,
		surfaceSunken: "#fffcf0",
		surfaceRaised: Ot.b2,
		border: "#d1d1c4",
		borderStrong: "#c1c5bb",
		borderSubtle: "#dedbcc",
		text: Ot.b01,
		textBright: Ot.b02,
		textDim: Ot.b00,
		textMuted: Ot.b0
	}
}, At = {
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
}, jt = {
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
}, Mt = [
	"appBg",
	"canvasBg",
	"surface",
	"surfaceSunken",
	"surfaceRaised"
], Nt = [
	"border",
	"borderStrong",
	"borderSubtle"
], Pt = [
	"text",
	"textBright",
	"textDim",
	"textMuted"
];
function Ft(e, t, n, r) {
	let i = { ...e };
	for (let n of Mt) i[n] = un(e[n], t, r);
	for (let t of Nt) i[t] = un(e[t], n, r / 2);
	for (let t of Pt) i[t] = un(e[t], n, r);
	return i;
}
var It = {
	dark: Ft(wt.dark, "#000000", "#ffffff", .5),
	light: Ft(wt.light, "#ffffff", "#000000", .5)
}, Lt = .3, Rt = {
	dark: Ft(At.dark, "#000000", "#ffffff", Lt),
	light: Ft(At.light, "#ffffff", "#000000", Lt)
}, zt = {
	dark: .03,
	light: .016
}, Bt = .025, Vt = .06;
function Ht(e, t, n, r, i) {
	let a = { ...e };
	for (let o of Ct) {
		let s = Pt.includes(o);
		a[o] = rn(R(e[o])[0] + (s ? 0 : r), s ? Bt : i, s ? n : t);
	}
	return a;
}
var Ut = {
	dark: Ht(wt.dark, _t(dt)[2], _t(ft)[2], Vt, zt.dark),
	light: Ht(wt.light, _t(pt)[2], _t(dt)[2], 0, zt.light)
}, Wt = {
	dark: .1,
	light: .05
}, Gt = (e, t) => {
	let [n, r] = [$t(e), $t(t)].sort((e, t) => t - e);
	return (n + .05) / (r + .05);
};
function Kt(e, t) {
	let { canvasBg: n, canvasDot: r, surface: i } = e;
	if (!L(n) || !L(r) || !L(i)) return e;
	let [a, o, s] = R(n), c = R(i)[0] - Wt[t];
	if (a <= c) return e;
	let l = t === "dark" ? c / a : 1, u = rn(c, o * l, s), [d, f, p] = R(r), m = Gt(r, n), h = d > a, g = c, _ = +!!h;
	for (let e = 0; e < 22; e++) {
		let e = (g + _) / 2;
		Gt(rn(e, f * l, p), u) >= m ? _ = e : g = e;
	}
	return {
		...e,
		canvasBg: u,
		canvasDot: rn(_, f * l, p)
	};
}
var qt = (e) => ({
	dark: Kt(e.dark, "dark"),
	light: Kt(e.light, "light")
}), Jt = {
	dark: {},
	light: {}
}, Yt = {
	Default: Jt,
	Muted: Et,
	"Colorblind-safe": Dt,
	Solarized: qt(kt),
	Equinox: Rt,
	Orchard: qt(Tt),
	Blueprint: qt(jt),
	Neon: It,
	"Dawn and Dusk": qt(Ut)
}, Xt = {
	Orchard: "green",
	Blueprint: "blue"
}, Zt = {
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
function Qt(e, t) {
	let n = Math.abs(((t - e.center) % 360 + 540) % 360 - 180), r = Math.min(1, Math.max(0, (n - e.flat) / e.fall));
	return e.floor + (1 - e.floor) * (1 + Math.cos(Math.PI * r)) / 2;
}
function $t(e) {
	let t = he(e);
	if (!t) return 0;
	let n = t.map((e) => {
		let t = e / 255;
		return t <= .03928 ? t / 12.92 : ((t + .055) / 1.055) ** 2.4;
	});
	return .2126 * n[0] + .7152 * n[1] + .0722 * n[2];
}
function en(e) {
	return e <= .04045 ? e / 12.92 : ((e + .055) / 1.055) ** 2.4;
}
function tn(e) {
	return e <= .0031308 ? e * 12.92 : 1.055 * e ** (1 / 2.4) - .055;
}
function R(e) {
	let t = he(e);
	if (!t) return [
		0,
		0,
		0
	];
	let [n, r, i] = t.map((e) => en(e / 255)), a = Math.cbrt(.4122214708 * n + .5363325363 * r + .0514459929 * i), o = Math.cbrt(.2119034982 * n + .6806995451 * r + .1073969566 * i), s = Math.cbrt(.0883024619 * n + .2817188376 * r + .6299787005 * i), c = .2104542553 * a + .793617785 * o - .0040720468 * s, l = 1.9779984951 * a - 2.428592205 * o + .4505937099 * s, u = .0259040371 * a + .7827717662 * o - .808675766 * s;
	return [
		c,
		Math.hypot(l, u),
		Math.atan2(u, l) * 180 / Math.PI
	];
}
function nn(e, t, n) {
	let r = t * Math.cos(n * Math.PI / 180), i = t * Math.sin(n * Math.PI / 180), a = (e + .3963377774 * r + .2158037573 * i) ** 3, o = (e - .1055613458 * r - .0638541728 * i) ** 3, s = (e - .0894841775 * r - 1.291485548 * i) ** 3;
	return [
		4.0767416621 * a - 3.3077115913 * o + .2309699292 * s,
		-1.2684380046 * a + 2.6097574011 * o - .3413193965 * s,
		-.0041960863 * a - .7034186147 * o + 1.707614701 * s
	];
}
function rn(e, t, n) {
	let r = nn(e, t, n);
	if (r.some((e) => e < -1e-4 || e > 1.0001)) {
		let i = 0, a = t;
		for (let t = 0; t < 16; t++) {
			let t = (i + a) / 2;
			nn(e, t, n).some((e) => e < -1e-4 || e > 1.0001) ? a = t : i = t;
		}
		r = nn(e, i, n);
	}
	return `#${r.map((e) => Math.round(Math.min(1, Math.max(0, tn(e))) * 255).toString(16).padStart(2, "0")).join("")}`;
}
var an = .05;
function on(e, t, n = 1) {
	let [, r, i] = R(e), a = r * n, o = $t(e), s = 0, c = 1;
	for (let e = 0; e < 22; e++) {
		let e = (s + c) / 2;
		$t(rn(e, a, i + t)) < o ? s = e : c = e;
	}
	return rn((s + c) / 2, a, i + t);
}
function sn(e, t, n, r) {
	if (!he(t) || !he(n)) return e;
	let [, i, a] = R(n);
	if (i < an) return e;
	let o = ((a - R(t)[2]) % 360 + 360) % 360, s = L(e.surfaceRaised) ? R(e.surfaceRaised)[2] : 0, c = r ? Qt(r, s + o) / Qt(r, s) : 1;
	return (o < .5 || o > 359.5) && Math.abs(c - 1) < 1e-6 ? e : cn(e, o, c);
}
function cn(e, t, n) {
	let r = {};
	for (let i of Ct) {
		let a = e[i];
		L(a) && (r[i] = on(a, t, n));
	}
	return r;
}
var ln = [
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
function un(e, t, n) {
	let r = he(e), i = he(t);
	if (!r || !i) return e;
	let a = (e) => Math.round(r[e] + (i[e] - r[e]) * n).toString(16).padStart(2, "0");
	return `#${a(0)}${a(1)}${a(2)}`;
}
function dn(e, t) {
	let n = {};
	for (let { var: t, key: r } of St) {
		let i = e[r];
		L(i) && (n[t] = i);
	}
	let { surface: r, surfaceSunken: i, borderStrong: a, text: o, textBright: s, textMuted: c } = e;
	return !L(r) || !L(o) || (L(a) && (n["--overlay-border"] = un(a, o, .08)), L(i) && (n["--btn-hover"] = un(i, o, .08)), L(a) && L(c) && (n["--gauge-track"] = un(a, c, .35)), n["--cable-selected"] = t === "dark" && L(s) ? s : o, t === "light" && (n["--wordmark-color"] = o, n["--shadow-card"] = `0 1px 2px ${ve(o, .1)}`, n["--shadow-pop"] = `0 4px 14px ${ve(o, .07)}`, n["--dock-shadow"] = `-4px 0 14px ${ve(o, .07)}`, n["--overlay-shadow"] = `0 4px 14px ${ve(o, .1)}, 0 1px 4px ${ve(o, .06)}`)), n;
}
var fn = "solenoid.palette", pn = "solenoid.palette.custom", mn = "solenoid.palette.custom.chrome", hn = "Default", gn = { ...ke }, _n = {
	dark: { ...wt.dark },
	light: { ...wt.light }
}, vn = null, yn = {}, bn = { ...ke }, xn = Jt;
function Sn(e) {
	return e === "Custom" ? gn : bt[e] ?? bt.Default;
}
function Cn(e) {
	return e === "Custom" ? _n : Yt[e] ?? Jt;
}
var wn = null, Tn = {};
({ ...ke });
var { notify: En, subscribe: Dn, version: On } = ae(), { notify: kn, subscribe: An, version: jn } = ae();
function Mn() {
	bn = {
		...vn ? bt[vn] ?? bt.Default : Sn(hn),
		...yn
	}, xn = vn ? Yt[vn] ?? Jt : Cn(hn), Ce(bn);
}
function Nn() {
	({
		...Sn(wn ?? vn ?? hn),
		...Tn
	});
}
function Pn() {
	ce(fn, hn);
}
function Fn() {
	ce(pn, JSON.stringify(gn)), ce(mn, JSON.stringify(_n));
}
function In(e, t) {
	let n = { ...e };
	for (let e of Ct) L(t?.[e]) && (n[e] = t[e]);
	return n;
}
function Ln(e) {
	let t = Yt[e] ?? Jt;
	return {
		dark: In(wt.dark, t.dark),
		light: In(wt.light, t.light)
	};
}
function Rn() {
	Fn(), hn === "Custom" && !vn && (Mn(), Nn(), En(), kn());
}
var zn = {
	subscribe: Dn,
	version: On,
	names: () => xt,
	activeBase: () => hn,
	effectiveBase: () => vn ?? hn,
	setActiveBase(e) {
		e !== "Custom" && !(e in bt) || e === hn || (hn = e, Mn(), Nn(), Pn(), En(), kn());
	},
	chrome: () => ({
		dark: { ...xn.dark },
		light: { ...xn.light }
	}),
	chromeHomeHex() {
		let e = vn ?? hn;
		if (e === "Custom") return null;
		let t = Xt[e];
		return t ? bt[e][t] : null;
	},
	chromeBand(e) {
		let t = vn ?? hn;
		return t === "Custom" ? void 0 : Zt[t]?.[e];
	},
	customMap: () => ({ ...gn }),
	customChrome: () => ({
		dark: { ..._n.dark },
		light: { ..._n.light }
	}),
	setCustomSlot(e, t) {
		Re(e) && L(t) && gn[e] !== t && (gn = {
			...gn,
			[e]: t
		}, Rn());
	},
	loadCustomTemplate(e) {
		e in bt && (gn = { ...bt[e] }, _n = Ln(e), Rn());
	},
	setCustomMap(e, t) {
		let n = { ...gn };
		for (let t of Ae) L(e[t]) && (n[t] = e[t]);
		gn = n, t && (_n = {
			dark: In(_n.dark, t.dark),
			light: In(_n.light, t.light)
		}), Rn();
	},
	setDocPalette(e) {
		if (vn = e?.base && e.base in bt ? e.base : null, yn = {}, e?.overrides) for (let [t, n] of Object.entries(e.overrides)) Re(t) && L(n) && (yn[t] = n);
		Mn(), Nn(), En(), kn();
	},
	docPalette() {
		let e = Object.keys(yn).length > 0;
		if (!vn && !e) return;
		let t = {};
		return vn && (t.base = vn), e && (t.overrides = { ...yn }), t;
	}
}, Bn = oe();
function Vn() {
	try {
		let e = se(pn);
		if (e) {
			let t = JSON.parse(e), n = { ...ke };
			for (let e of Ae) L(t?.[e]) && (n[e] = t[e]);
			gn = n;
		}
	} catch {}
	try {
		let e = se(mn);
		if (e) {
			let t = JSON.parse(e);
			_n = {
				dark: In(wt.dark, t?.dark),
				light: In(wt.light, t?.light)
			};
		}
	} catch {}
	let e = se(fn);
	(e === "Custom" || e && e in bt) && (hn = e), Mn(), En();
}
var Hn = "neutral-white", Un = "neutral-dark", Wn = Object.assign(Object.create(null), {
	[Hn]: "#f3f4f6",
	[Un]: "#3a3d42"
}), Gn = [
	Hn,
	"gray",
	Un
], Kn = {
	[Hn]: "text",
	gray: "textMuted",
	[Un]: "borderStrong"
}, qn = .05, Jn = {
	[Hn]: [.85, 1],
	gray: [.45, .8],
	[Un]: [.2, .55]
};
function Yn(e) {
	let t = e === "gray" ? bn.gray : Wn[e], n = xn.dark, r = n[Kn[e]], i = Jn[e];
	if (L(r) && i) {
		let e = R(r)[0];
		if (e >= i[0] && e <= i[1]) return r;
	}
	let a = n.appBg;
	if (!L(a) || !t) return t ?? bn.gray;
	let [, o, s] = R(a);
	return rn(R(t)[0], Math.min(o, qn), s);
}
function Xn(e) {
	return e === "gray" ? Yn("gray") : $n(e);
}
function Zn(e) {
	return e === "neutral-white" || e === "neutral-dark";
}
function Qn(e) {
	let t = Gn.indexOf(e);
	return t === -1 ? "gray" : Gn[(t + 1) % Gn.length];
}
function $n(e) {
	return Zn(e) ? Yn(e) : (Re(e) ? bn[e] : void 0) ?? bn.gray;
}
// ui/theme/core/themeVars.js
var er = [...St.map((e) => e.var), ...ln];
function tr(e, t) {
	let n = {}, r = Xn(e);
	n["--accent"] = r, n["--accent-soft"] = ve(r, .14), n["--accent-mid"] = ve(r, .4), n["--accent-ink"] = be(r);
	for (let { var: e, slot: r, kind: i } of Le) {
		let a = Te($n(r), t), o = i === "array" ? Fe(a) : i === "matrix" ? Ie(a) : a;
		n[e] = o, n[`${e}-ring`] = Oe(o);
	}
	n["--sol-error"] = Te($n("vermilion"), t), n["--sol-ok"] = Te($n("green"), t), n["--sol-warn"] = Te($n("gold"), t), n["--art-sun"] = Te($n("gold"), t), n["--art-rain"] = Te($n("sky"), t), n["--lasso-enclose"] = Te($n("sky"), t), n["--lasso-touch"] = Te($n("gold"), t);
	let i = zn.chromeHomeHex(), a = zn.chrome()[t], o = dn(i ? sn(a, i, r, zn.chromeBand(t)) : a, t);
	for (let e of er) n[e] = o[e] || null;
	return n;
}
// ui/theme/core/nativeAccent.js
var nr = null;
function rr(e) {
	try {
		nr?.(e);
	} catch {}
}
// ui/theme/core/appTheme.js
var ir = "solenoid.theme", ar = "gold", or = "dark", { notify: sr, subscribe: cr, version: lr } = ae();
function ur() {
	if (typeof document > "u") return;
	let e = document.documentElement, t = Xn(ar);
	for (let [t, n] of Object.entries(tr(ar, or))) n === null ? e.style.removeProperty(t) : e.style.setProperty(t, n);
	e.setAttribute("data-theme", or), e.style.colorScheme = or;
	let n = document.querySelector("meta[name=\"theme-color\"]");
	n || (n = document.createElement("meta"), n.setAttribute("name", "theme-color"), document.head.appendChild(n)), n.setAttribute("content", t), rr(t);
}
function dr() {
	try {
		localStorage.setItem(ir, JSON.stringify({
			accent: ar,
			mode: or
		}));
	} catch {}
}
var z = {
	getAccent: () => ar,
	getMode: () => or,
	version: lr,
	setAccent(e) {
		e !== ar && (ar = e, ur(), dr(), sr());
	},
	setMode(e) {
		e !== or && (or = e, ur(), dr(), sr());
	},
	toggleMode() {
		this.setMode(or === "dark" ? "light" : "dark");
	},
	subscribe: cr
};
zn.subscribe(() => {
	ur(), sr();
});
function fr() {
	Vn();
	try {
		let e = localStorage.getItem(ir);
		if (e) {
			let t = JSON.parse(e);
			typeof t.accent == "string" && (ar = t.accent), (t.mode === "dark" || t.mode === "light") && (or = t.mode);
		}
	} catch {}
	ur();
}
// ui/theme/controls.js
var pr = {
	paintbrush: "<svg viewBox=\"0 0 24 24\" width=\"14\" height=\"14\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M18.37 2.63 14 7l-1.59-1.59a2 2 0 0 0-2.82 0L8 7l9 9 1.59-1.59a2 2 0 0 0 0-2.82L17 10l4.37-4.37a2.12 2.12 0 1 0-3-3Z\"/><path d=\"M9 8c-2 3-4 3.5-7 4l8 10c2-1 6-5 6-7\"/><path d=\"M14.5 17.5 4.5 15\"/></svg>",
	moon: "<svg viewBox=\"0 0 16 16\" width=\"14\" height=\"14\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M13 9.5A5.5 5.5 0 0 1 6.5 3a5.5 5.5 0 1 0 6.5 6.5Z\"/></svg>",
	sun: "<svg viewBox=\"0 0 16 16\" width=\"14\" height=\"14\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.2\" stroke-linecap=\"round\" aria-hidden=\"true\"><circle cx=\"8\" cy=\"8\" r=\"3.2\"/><path d=\"M8 1v1.6M8 13.4V15M1 8h1.6M13.4 8H15M3 3l1.1 1.1M11.9 11.9 13 13M13 3l-1.1 1.1M4.1 11.9 3 13\"/></svg>",
	caret: "<svg class=\"solenoid-settings__select-caret\" width=\"14\" height=\"14\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"m6 9 6 6 6-6\"/></svg>",
	close: "<svg viewBox=\"0 0 24 24\" width=\"14\" height=\"14\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\" style=\"display:block\" aria-hidden=\"true\"><path d=\"M6 6 L18 18 M18 6 L6 18\"/></svg>",
	settings: "<svg viewBox=\"0 0 24 24\" width=\"14\" height=\"14\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"3\"/><path d=\"M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z\"/></svg>"
}, mr = [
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
], hr = [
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
], gr = (e) => String(e ?? "").replace(/[&<>"']/g, (e) => ({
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
function _r(e, t) {
	return `<svg width="16" height="16" viewBox="-1 -1 18 18" style="overflow:visible;display:block" aria-hidden="true"><circle cx="8" cy="8" r="8" fill="${gr(e)}"/>${t ? "<circle cx=\"8\" cy=\"8\" r=\"8.6\" fill=\"none\" stroke=\"var(--text)\" stroke-width=\"1.8\"/>" : ""}</svg>`;
}
function vr(e, t) {
	return `<svg width="16" height="16" viewBox="-1 -1 18 18" style="overflow:visible;display:block" aria-hidden="true"><defs><clipPath id="${t}"><circle cx="8" cy="8" r="8"/></clipPath></defs><g clip-path="url(#${t})"><rect x="0" y="0" width="16" height="16" fill="${gr(Yn("gray"))}"/><polygon points="0,0 12.5,0 0,12.5" fill="${gr(Yn(Hn))}"/><polygon points="16,3.5 16,16 3.5,16" fill="${gr(Yn(Un))}"/></g><circle cx="8" cy="8" r="8" fill="none" stroke="var(--border)" stroke-width="1"/>${e ? "<circle cx=\"8\" cy=\"8\" r=\"8.6\" fill=\"none\" stroke=\"var(--text)\" stroke-width=\"1.8\"/>" : ""}</svg>`;
}
var yr = 0;
function br({ value: e, onPick: t, colors: n = Ae, className: r = "" } = {}) {
	let i = B("div", { class: `solenoid-swatchgrid${r ? ` ${r}` : ""}` }), a = `sol-neutral-${++yr}`, o = e;
	function s() {
		let e = o === "gray" || Zn(o ?? "");
		i.innerHTML = n.map((t) => {
			let n = t === "gray", r = n ? "Neutral: cycles white / gray / dark." : t, i = n ? e : t === o;
			return `<button type="button" class="solenoid-swatchgrid__opt" data-slot="${gr(t)}" title="${gr(r)}" aria-label="${gr(r)}" aria-pressed="${i}">${n ? vr(e, a) : _r($n(t), i)}</button>`;
		}).join("");
	}
	return i.addEventListener("click", (e) => {
		let n = e.target.closest("[data-slot]");
		n && t?.(n.dataset.slot === "gray" ? Qn(o) : n.dataset.slot);
	}), s(), {
		el: i,
		set(e) {
			e !== o && (o = e, s());
		},
		destroy: zn.subscribe(s)
	};
}
function xr({ title: e, label: t = e, icon: n, onClick: r, className: i = "" }) {
	let a = B("button", {
		type: "button",
		class: `solenoid-apptools__btn${i ? ` ${i}` : ""}`,
		title: e,
		"aria-label": t,
		html: n
	});
	return r && a.addEventListener("click", r), a;
}
function Sr({ buttons: e = [] } = {}) {
	let t = B("div", { class: "solenoid-apptools" }), n = B("div", { class: "solenoid-apptools__pill" }), r = B("button", {
		type: "button",
		class: "solenoid-apptools__btn solenoid-apptools__paint",
		title: "Accent color",
		"aria-label": "Accent color",
		"aria-expanded": "false",
		html: pr.paintbrush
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
		s = br({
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
		i.style.background = Xn(z.getAccent()), a.title = e === "dark" ? "Switch to light theme" : "Switch to dark theme", a.innerHTML = e === "dark" ? pr.moon : pr.sun, s && s.set(z.getAccent()), c && (c.innerHTML = `${e === "dark" ? pr.moon : pr.sun}<span>${e === "dark" ? "Light mode" : "Dark mode"}</span>`);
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
function Cr({ label: e, panelClass: t = "", onClose: n }) {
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
				html: pr.close
			});
			return t.addEventListener("click", n), B("div", { class: "solenoid-settings__header" }, B("span", { class: "solenoid-settings__title" }, e), t);
		},
		remove() {
			i.remove(), r && document.contains(r) && r.focus?.();
		}
	};
}
function wr({ label: e, help: t, get: n, set: r }) {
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
function Tr() {
	let e = B("select", {
		class: "solenoid-settings__select",
		"aria-label": "Color palette"
	}, ...zn.names().map((e) => B("option", { value: e }, e)), B("option", { value: "Custom" }, "Custom"));
	e.addEventListener("change", () => zn.setActiveBase(e.value));
	let t = B("button", {
		type: "button",
		class: "solenoid-settings__palette-edit"
	}, "Edit custom…");
	t.addEventListener("click", () => Bn.open());
	let n = br({
		value: z.getAccent(),
		onPick: (e) => z.setAccent(e)
	}), r = B("span", { class: "solenoid-settings__select-wrap" }, e);
	r.insertAdjacentHTML("beforeend", pr.caret);
	let i = B("div", { class: "solenoid-settings__section" }, B("div", { class: "solenoid-settings__section-title" }, "Appearance"), B("div", { class: "solenoid-settings__row solenoid-settings__row--palette" }, B("span", { class: "solenoid-settings__row-text" }, B("span", { class: "solenoid-settings__row-label" }, "Color palette")), B("div", { class: "solenoid-settings__palette-control" }, B("div", { class: "solenoid-settings__palette-row" }, r, t), n.el))), a = () => {
		e.value = zn.activeBase(), n.set(z.getAccent());
	}, o = [zn.subscribe(a), z.subscribe(a)];
	return a(), {
		el: i,
		destroy: () => [n.destroy, ...o].forEach((e) => e())
	};
}
var Er = null;
function Dr({ title: e = "Settings", sections: t = [] } = {}) {
	if (Er) return Er.close;
	let n = Tr(), r = () => {
		Er &&= (n.destroy(), Er.m.remove(), null);
	}, i = Cr({
		label: e,
		onClose: r
	}), a = B("div", { class: "solenoid-settings__body" }, n.el);
	for (let e of t) a.append(B("div", { class: "solenoid-settings__section" }, B("div", { class: "solenoid-settings__section-title" }, e.title), ...e.rows));
	return i.panel.append(i.header(e), a), Er = {
		m: i,
		close: r
	}, i.panel.querySelector("select")?.focus(), r;
}
var Or = mr, kr = null;
function Ar() {
	if (kr) return;
	let e = zn.customMap(), t = zn.customChrome(), n = () => Bn.close(), r = Cr({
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
		i.replaceChildren(...Or.map(({ slot: t, label: n }) => l(e[t], n, (n) => {
			e = {
				...e,
				[t]: n
			}, d();
		}))), a.textContent = `Chrome, ${n} theme`, o.replaceChildren(...hr.map(({ key: e, label: r }) => l(t[n][e] ?? wt[n][e], r, (r) => {
			t = {
				...t,
				[n]: {
					...t[n],
					[e]: r
				}
			}, d();
		})));
	}
	for (let n of zn.names()) {
		let r = B("button", {
			type: "button",
			class: "sol-pal-editor__template-btn"
		}, n);
		r.addEventListener("click", () => {
			let r = Yt[n];
			e = { ...bt[n] }, t = {
				dark: {
					...wt.dark,
					...r.dark
				},
				light: {
					...wt.light,
					...r.light
				}
			}, u(), d();
		}), s.append(r);
	}
	function d() {
		let n = z.getMode(), r = Te(e.gold, n), i = Te(e.blue, n), a = Te(e.pink, n), o = B("div", { class: "sol-pal-sample" });
		for (let [e, r] of Object.entries(dn(t[n], n))) o.style.setProperty(e, r);
		o.innerHTML = `
      <div class="sol-kit-group" style="--gc:${r};--gc-dark:${Ee(e.gold)};--gc-ink:${be(r)};--gc-wash:${ve(r, n === "light" ? .12 : .14)}">
        <div class="sol-kit-group__head">Group</div>
        <div class="sol-kit-group__body">
          <div class="sol-kit-card" style="--na:${i};--na-dark:${Ee(e.blue)}">
            <div class="sol-kit-card__head"><span class="sol-kit-card__title">Math</span><span class="sol-kit-card__hint">Arithmetic</span></div>
            <div class="sol-kit-card__body"><span class="sol-kit-card__value">42</span>
              <svg class="sol-kit-card__socket" viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><circle cx="6" cy="6" r="6" fill="${r}"/><circle cx="6" cy="6" r="5" fill="none" stroke="var(--socket-ring)" stroke-width="2"/></svg>
            </div>
          </div>
        </div>
      </div>
      <div class="sol-kit-note" style="--nc:${a};--nc-wash:${ve(a, .3)}">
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
		zn.setCustomMap(e, t), zn.setActiveBase("Custom"), n();
	}), r.panel.append(r.header("Custom palette"), B("div", { class: "solenoid-settings__body sol-pal-panel__body" }, i, B("div", { class: "sol-pal-editor__chrome" }, a, o), B("div", { class: "sol-pal-editor__templates" }, B("span", { class: "sol-pal-editor__templates-label" }, "Load template"), s), c), B("div", { class: "sol-pal-panel__footer" }, f, p)), u(), d();
	let m = z.subscribe(() => {
		u(), d();
	});
	kr = { remove() {
		m(), r.remove();
	} }, r.panel.querySelector("input")?.focus();
}
function jr() {
	kr?.remove(), kr = null;
}
function Mr(e) {
	let t = e || (() => matchMedia("(pointer: coarse)").matches && /Android|iPhone|iPod|Mobile/i.test(navigator.userAgent) && matchMedia("(orientation: portrait)").matches), n = () => document.documentElement.classList.toggle("is-mobile", !!t());
	addEventListener("resize", n), addEventListener("orientationchange", n), n();
}
function Nr(e = z.getMode()) {
	let t = {};
	for (let n of Object.keys(ke)) {
		let r = Te($n(n), e);
		t[`--slot-${n}`] = r, t[`--slot-${n}-ink`] = be(r);
	}
	return t;
}
function Pr() {
	let e = document.documentElement;
	for (let [t, n] of Object.entries(Nr())) e.style.setProperty(t, n);
}
var Fr = !1;
function Ir({ slotRoles: e, isMobile: t } = {}) {
	e && (Or = e), Fr || (Fr = !0, fr(), Pr(), z.subscribe(Pr), Mr(t), Bn.subscribe(() => Bn.get() ? Ar() : jr()));
}
// core/schema.js
var Lr = "human", Rr = "_unmapped", zr = [
	"sky",
	"violet",
	"pink",
	"blue",
	"purple"
], Br = ["waiting", "review"], Vr = /^[\w.-]{1,80}$/, Hr = /* @__PURE__ */ new Set([
	"__proto__",
	"constructor",
	"prototype"
]);
function Ur(e) {
	return typeof e == "string" && Vr.test(e) && !Hr.has(e);
}
function Wr(e) {
	return Gr(`wt-${e}`);
}
function Gr(e) {
	let t = String(e).replace(/[^\w.-]+/g, "-").slice(0, 80) || "x";
	return Hr.has(t) ? `${t}-` : t;
}
var Kr = (e) => e != null && e !== "", qr = /* @__PURE__ */ "Heron.Basalt.Juniper.Quill.Marten.Cobalt.Fennel.Sable.Wren.Ochre.Tamarack.Lumen.Pike.Saffron.Birch.Flint.Moss.Vesper.Otter.Cinder.Talus.Kestrel.Larch.Alder.Bramble.Corvid.Dune.Ember.Gannet.Hazel".split(".");
function Jr(e) {
	let t = 0x811c9dc5;
	for (let n = 0; n < e.length; n++) t ^= e.charCodeAt(n), t = Math.imul(t, 16777619);
	return t >>> 0;
}
function Yr(e) {
	return qr[Jr(String(e)) % qr.length];
}
function Xr(e, t, n) {
	if (t && n) {
		let r = t.get(n);
		if (!r || !r.size) return [];
		let i = [];
		for (let t of r) {
			let n = e.items[t];
			n && i.push(n);
		}
		return i;
	}
	return Object.values(e.items);
}
function Zr(e) {
	let t = 0, n = 0;
	for (let r = 0; r < e.length; r++) if (e[r] === "{") {
		if (++n > 64) throw Error("Glob brace groups exceed maximum (64).");
		if (++t > 5) throw Error("Glob brace nesting exceeds maximum depth (5).");
	} else e[r] === "}" && t > 0 && t--;
	let r = [];
	function i(e) {
		let t = e.indexOf("{");
		if (t < 0) {
			if (r.push(e), r.length > 256) throw Error("Glob brace expansion exceeds maximum (256 patterns).");
			return;
		}
		let n = 0;
		for (let r = t; r < e.length; r++) if (e[r] === "{") n++;
		else if (e[r] === "}" && --n === 0) {
			let n = e.slice(0, t), a = e.slice(r + 1), o = Qr(e.slice(t + 1, r));
			for (let e of o) i(n + e + a);
			return;
		}
		if (r.push(e), r.length > 256) throw Error("Glob brace expansion exceeds maximum (256 patterns).");
	}
	return i(e), r;
}
function Qr(e) {
	let t = [], n = 0, r = "";
	for (let i of e) i === "{" && n++, i === "}" && n--, i === "," && n === 0 ? (t.push(r), r = "") : r += i;
	return t.push(r), t;
}
var $r = /[.+^$()|[\]\\]/g;
function ei(e, t) {
	let n = String(t).toLowerCase(), r = n.length, i = new Uint8Array(r + 1);
	i[0] = 1;
	for (let t = 0; t < e.length; t++) {
		let a = e[t], o = new Uint8Array(r + 1);
		if (a === "**/") {
			let e = !1;
			for (let t = 0; t <= r; t++) i[t] && (e = !0, o[t] = 1), e && t > 0 && n.charCodeAt(t - 1) === 47 && (o[t] = 1);
		} else if (a === "**") {
			let e = !1;
			for (let t = 0; t <= r; t++) i[t] && (e = !0), e && (o[t] = 1);
		} else if (a === "*") {
			let e = !1;
			for (let t = 0; t <= r; t++) t > 0 && n.charCodeAt(t - 1) === 47 && (e = !1), i[t] && (e = !0), e && (o[t] = 1);
		} else if (a === "?") for (let e = 0; e < r; e++) i[e] && n.charCodeAt(e) !== 47 && (o[e + 1] = 1);
		else {
			let e = a.charCodeAt(0);
			for (let t = 0; t < r; t++) i[t] && n.charCodeAt(t) === e && (o[t + 1] = 1);
		}
		i = o;
	}
	return i[r] === 1;
}
function ti(e) {
	let t = e.trim().replace(/^\.\//, "");
	t.endsWith("/") && (t += "**"), t = t.replace(/\*{3,}/g, "**").replace(/(?:\*\*\/)+/g, "**/").replace(/\*\*\/\*\*/g, "**");
	let n = !t.includes("/"), r = n ? ["**/"] : [], i = +!!n, a = "";
	for (let e = 0; e < t.length; e++) {
		let n = t[e];
		if (n === "*") {
			if (i++, t[e + 1] === "*") {
				let n = t[e + 2] === "/";
				a += n ? "(?:.*/)?" : ".*", r.push(n ? "**/" : "**"), e += n ? 2 : 1;
			} else a += "[^/]*", r.push("*");
		} else n === "?" ? (a += "[^/]", r.push("?")) : (a += n.replace($r, "\\$&"), r.push(n.toLowerCase()));
	}
	let o = RegExp(`^${n ? "(?:.*/)?" : ""}${a}$`, "i");
	return i >= 2 && (o.test = (e) => ei(r, e)), o;
}
function ni(e) {
	let t = e.trim(), n = (t.match(/\*|\?/g) || []).length, r = t.replace(/\*|\?/g, "").length;
	if (n === 0 && !t.endsWith("/") && t.includes("/")) return 1e4 + r;
	let i = (t.match(/\*\*/g) || []).length;
	return r * 4 - n * 3 - i * 6 + (t.includes("/") ? 0 : -40);
}
function ri(e) {
	let t = [];
	for (let n of e) for (let e of n.paths || []) for (let r of Zr(e)) t.push({
		block: n.id,
		pattern: r,
		re: ti(r),
		spec: ni(r)
	});
	return t.sort((e, t) => t.spec - e.spec), Object.defineProperty(t, "memo", { value: /* @__PURE__ */ new Map() }), t;
}
var ii = /* @__PURE__ */ new WeakMap();
function ai(e) {
	let t = e.map((e) => `${e.id}\u0000${(e.paths || []).join("\0")}`).join(""), n = ii.get(e);
	if (n && n.sig === t) return n.index;
	let r = ri(e);
	return ii.set(e, {
		sig: t,
		index: r
	}), r;
}
function oi(e) {
	return String(e).replace(/\\/g, "/").replace(/^\.\//, "").replace(/\/{2,}/g, "/");
}
function si(e, t) {
	let n = oi(t), r = e.memo, i = r?.get(n);
	if (i !== void 0) return i;
	let a = null;
	for (let t of e) if (t.re.test(n)) {
		a = t.block;
		break;
	}
	return r && (r.size >= 1e5 && r.clear(), r.set(n, a)), a;
}
// core/state.js
var ci = /^(.+?)(\d+)$/;
function li(e, t) {
	if (!e.nextId || typeof t != "string") return;
	let n = ci.exec(t);
	if (n) {
		let t = n[1], r = Number(n[2]);
		Number.isSafeInteger(r) && r < 2 ** 53 - 1 && r > (e.nextId[t] || 0) && (e.nextId[t] = r);
	}
}
function ui(e, t, n) {
	if (!e || !t) return;
	let r = e.get(t);
	r || (r = /* @__PURE__ */ new Set(), e.set(t, r)), r.add(n);
}
function di(e, t, n) {
	if (!e || !t) return;
	let r = e.get(t);
	r && (r.delete(n), r.size === 0 && e.delete(t));
}
function fi(e, t) {
	t?.id && (li(e, t.id), t.block && ui(e.itemsByBlock, t.block, t.id), t.assignee && ui(e.itemsByAssignee, t.assignee, t.id), t.kind === "question" && t.status === "open" && t.by && ui(e.openQuestionsByAgent, t.by, t.id), t.assignee && t.status === "blocked" && t.kind !== "suggestion" && ui(e.blockedItemsByAgent, t.assignee, t.id), t.queued && t.status !== "done" && t.status !== "wontfix" && e.queuedItems?.add(t.id));
}
function pi(e, t) {
	t?.id && (t.block && di(e.itemsByBlock, t.block, t.id), t.assignee && di(e.itemsByAssignee, t.assignee, t.id), t.kind === "question" && t.by && di(e.openQuestionsByAgent, t.by, t.id), t.assignee && di(e.blockedItemsByAgent, t.assignee, t.id), e.queuedItems?.delete(t.id));
}
function mi(e, t, n) {
	for (let r of Xr(e, e.itemsByAssignee, t)) if (r.assignee === t && n(r)) return !0;
	return !1;
}
function hi(e) {
	let t = Object.create(null);
	for (let n of e.blocks) t[n.id] = gi(n.id);
	t[Rr] = gi(Rr);
	let n = Object.create(null), r = {
		board: e,
		index: ai(e.blocks),
		blocks: t,
		agents: Object.create(null),
		items: n,
		deleted: [],
		nextId: Object.create(null),
		itemsByBlock: /* @__PURE__ */ new Map(),
		itemsByAssignee: /* @__PURE__ */ new Map(),
		openQuestionsByAgent: /* @__PURE__ */ new Map(),
		blockedItemsByAgent: /* @__PURE__ */ new Map(),
		queuedItems: /* @__PURE__ */ new Set(),
		trespass: [],
		notes: [],
		merges: Object.create(null),
		mergeSeq: 0,
		queueSeq: 0,
		count: 0,
		firstTs: 0,
		lastTs: 0,
		staleMs: (e.staleAfterMin ?? 30) * 6e4
	};
	for (let t of e.items || []) {
		let e = {
			status: "open",
			source: "import",
			history: [],
			...t
		};
		n[t.id] = e, fi(r, e);
	}
	return _i(r, Lr, 0, {
		name: e.human?.name || "You",
		kind: "human"
	}), r;
}
function gi(e) {
	return {
		id: e,
		holder: null,
		since: 0,
		by: null,
		intent: "",
		watchers: Object.create(null),
		queued: null,
		whole: null,
		frozen: null,
		touches: [],
		test: null,
		history: [],
		added: 0,
		removed: 0
	};
}
function _i(e, t, n, r = {}) {
	let i = e.agents[t];
	return i ||= e.agents[t] = {
		id: t,
		name: r.name || (t === "human" ? "You" : Yr(t)),
		kind: r.kind || (t === "human" ? "human" : t.startsWith("cc-") ? "Claude Code" : t.startsWith("wt-") ? "worktree" : "agent"),
		worktree: r.worktree || "",
		pty: r.pty || "",
		color: r.color || vi(e, t, n),
		model: r.model || "",
		where: r.where || "",
		task: "",
		status: "idle",
		statusSince: n,
		doing: "",
		joinedAt: n,
		lastSeen: n,
		leftAt: 0,
		held: [],
		watching: [],
		touches: [],
		inbox: [],
		asked: [],
		edits: 0,
		added: 0,
		removed: 0,
		tests: 0,
		lastRun: null,
		lastTest: null,
		activity: null,
		subs: [],
		finishing: 0
	}, i;
}
function vi(e, t, n) {
	if (t === "human") return "";
	let r = new Set(Object.values(e.agents).filter((e) => e.id !== "human" && !e.leftAt && n - e.lastSeen <= 216e5).map((e) => e.color));
	return zr.find((e) => !r.has(e)) || zr[Jr(t) % zr.length];
}
function yi(e, t, n) {
	e.status !== t && (e.statusSince = n), e.status = t;
}
function bi(e, t) {
	e.push(t), e.length > 48 && e.splice(0, e.length - 48);
}
function xi(e, t) {
	e.includes(t) || e.push(t);
}
function Si(e, t) {
	let n = e.indexOf(t);
	n >= 0 && e.splice(n, 1);
}
function Ci(e, t, n, r, i, a) {
	let o = t.holder;
	if (!o) return;
	t.history.push({
		agent: o,
		from: t.since,
		to: n,
		outcome: r || "parked",
		intent: t.intent,
		note: i || "",
		by: a
	});
	let s = e.agents[o];
	s && Si(s.held, t.id), t.holder = null, t.since = 0, t.intent = "";
}
function wi(e, t, n) {
	if (t.kind !== "question" || !t.by || !e.agents[t.by]) return;
	let r = e.agents[t.by];
	Si(r.asked, t.id), r.status === "waiting" && !r.asked.length && yi(r, "working", n);
}
function Ti(e, t, n, r) {
	pi(e, t), t.queued = {
		pos: ++e.queueSeq,
		ts: n.ts,
		by: r
	}, t.assignee = null, (t.status === "doing" || t.status === "blocked") && (t.status = "open"), t.history.push({
		ts: n.ts,
		by: r,
		status: t.status,
		note: "queued"
	}), fi(e, t);
}
function Ei(e, t) {
	let n = e.merges[t.worktree];
	n && (n.status = "landed", n.landedAt = t.ts, t.commit && (n.commit = t.commit));
}
function Di(e, t, n = 1e400) {
	let r = hi(e);
	for (let e of t) e.ts > n || Ni(r, e);
	return r;
}
function Oi(e) {
	return !(!e || typeof e.ts != "number" || !Number.isFinite(e.ts) || !Ur(e.by || "human") || typeof e.agent == "string" && !Ur(e.agent) || Kr(e.block) && !Ur(e.block) || Kr(e.worktree) && !Ur(e.worktree) || Kr(e.to) && e.to !== "*" && !Ur(e.to) || Kr(e.assignee) && !Ur(e.assignee) || (e.type === "item.update" || e.type === "item.delete") && !Ur(e.item) || e.type === "item.add" && Kr(e.item?.id) && !Ur(e.item.id) || e.type === "item.add" && Kr(e.item?.assignee) && !Ur(e.item.assignee));
}
function ki(e, t) {
	let n = Xr(e, e.itemsByBlock, t.id).filter((e) => e.block === t.id && e.queued && e.status !== "done" && e.status !== "wontfix").sort((e, t) => e.queued.pos - t.queued.pos);
	if (!t.whole && !n.length) {
		t.queued = null;
		return;
	}
	let r = t.whole || n[0].queued;
	t.queued = {
		ts: r.ts,
		note: t.whole?.note || "",
		items: n.map((e) => e.id),
		pos: Math.min(t.whole?.pos ?? 1e400, n[0]?.queued.pos ?? 1e400),
		by: r.by,
		whole: !!t.whole
	};
}
function Ai(e, t) {
	return t ? t.note ? t.note : (t.items || []).map((t) => e.items[t]?.title).filter(Boolean).join("; ") : "";
}
function ji(e, t, n, r, i) {
	let a = Array.isArray(r.take) ? r.take : t.queued?.items || [];
	for (let o of a) {
		let a = e.items[o];
		a && a.block === t.id && a.status !== "done" && a.status !== "wontfix" && (pi(e, a), a.status = "doing", a.assignee = n.id, a.queued = null, a.history.push({
			ts: r.ts,
			by: i,
			status: "doing",
			note: `taken with ${t.id}`
		}), fi(e, a), n.id !== "human" && (n.task = `${a.id}: ${a.title}`));
	}
	t.whole = null, ki(e, t);
}
function Mi(e) {
	return e.type === "item.add" ? e.item?.kind !== "question" : [
		"item.update",
		"item.delete",
		"msg",
		"msg.read",
		"board.change",
		"block.queue",
		"block.unqueue",
		"block.freeze"
	].includes(e.type);
}
function Ni(e, t) {
	if (!Oi(t)) return e;
	e.count++, e.firstTs ||= t.ts, e.lastTs = Math.max(e.lastTs, t.ts);
	let n = t.by || "human";
	if (n === "system") return t.type === "merge.landed" && Ei(e, t), e;
	let r = n !== "human" && Mi(t) && (!e.agents[n] || e.agents[n].leftAt), i = _i(e, n, t.ts, t.type === "agent.join" ? t.agent : void 0);
	r ? i.leftAt || (i.leftAt = t.ts, i.joinedAt = 0, i.status = "done") : (i.lastSeen = Math.max(i.lastSeen, t.ts), t.activity !== void 0 && n !== "human" && (i.activity = t.activity ? {
		tag: t.activity,
		ts: t.ts
	} : null), i.leftAt && t.type !== "agent.leave" && n !== "human" && (i.leftAt = 0, i.joinedAt ||= t.ts));
	let a = typeof t.agent == "string" && (t.agent === n || n === "human") ? _i(e, t.agent, t.ts) : i;
	switch (t.type) {
		case "agent.join": {
			let e = t.agent || {};
			for (let t of [
				"name",
				"kind",
				"model",
				"where",
				"color",
				"worktree"
			]) e[t] && (i[t] = e[t]);
			e.pty !== void 0 && (i.pty = e.pty), (i.leftAt || !i.joinedAt) && (i.joinedAt = t.ts), i.leftAt = 0, t.task && (i.task = t.task), yi(i, t.task ? "working" : "idle", t.ts);
			break;
		}
		case "agent.status":
			t.status && yi(a, t.status, t.ts), t.doing !== void 0 && (t.auto || (a.said = t.doing), a.doing = !t.auto || t.urgent || !a.said ? t.doing : a.said), t.task !== void 0 && (a.task = t.task), t.name && (a.name = t.name), typeof t.last == "string" && (a.last = {
				text: t.last,
				ts: t.ts
			});
			break;
		case "agent.finish":
			a.finishing = t.on === !1 ? 0 : t.ts;
			break;
		case "agent.sub": {
			let e = i.subs ||= [], n = e.find((e) => t.sub && e.id === t.sub || t.aid && e.aid === t.aid);
			if (!n) {
				if (!t.desc) break;
				n = {
					id: t.sub || t.aid,
					aid: "",
					desc: "",
					kind: "",
					state: "running",
					since: t.ts,
					end: 0
				}, e.push(n), e.length > 12 && e.splice(0, e.length - 12);
			}
			t.aid && (n.aid = t.aid), t.desc && (n.desc = t.desc), t.kind && (n.kind = t.kind), t.state && t.state !== "running" && n.state === "running" && (n.state = t.state, n.end = t.ts);
			break;
		}
		case "agent.beat": break;
		case "agent.leave":
			for (let r of [...a.held]) Ci(e, e.blocks[r], t.ts, t.outcome || "parked", t.note, n);
			for (let t of a.watching) e.blocks[t] && delete e.blocks[t].watchers[a.id];
			a.watching = [], a.leftAt = t.ts, yi(a, "done", t.ts), a.doing = t.note || "";
			break;
		case "block.reserve": {
			let r = e.blocks[t.block];
			if (!r) break;
			if (t.mode === "watch") {
				r.watchers[a.id] = t.ts, xi(a.watching, r.id);
				break;
			}
			if (t.block === "_unmapped") {
				ji(e, r, a, t, n), a.id !== "human" && a.status !== "blocked" && yi(a, "working", t.ts);
				break;
			}
			if (r.holder === a.id) {
				t.intent && (r.intent = t.intent), t.take && ji(e, r, a, t, n), t.intent && !t.auto && a.id !== "human" && (a.task = t.intent);
				break;
			}
			r.holder && Ci(e, r, t.ts, "taken", `taken by ${a.name}`, n), r.holder = a.id, r.since = t.ts, r.by = n, r.intent = t.intent || Ai(e, r.queued), ji(e, r, a, t, n), delete r.watchers[a.id], Si(a.watching, r.id), xi(a.held, r.id), a.id !== "human" && a.status !== "blocked" && yi(a, "working", t.ts), r.intent && !t.auto && a.id !== "human" && (a.task = r.intent);
			break;
		}
		case "block.release": {
			let r = e.blocks[t.block];
			if (!r) break;
			if (r.watchers[a.id] && r.holder !== a.id) {
				delete r.watchers[a.id], Si(a.watching, r.id);
				break;
			}
			r.holder && (r.holder === a.id || n === "human") && Ci(e, r, t.ts, t.outcome, t.note, n);
			break;
		}
		case "block.queue": {
			if (!t.block && t.item) {
				let r = e.items[t.item];
				r && !r.block && !r.queued && Ti(e, r, t, n);
				break;
			}
			let r = e.blocks[t.block];
			if (!r) break;
			if (t.item) {
				let r = e.items[t.item];
				r && !r.queued && Ti(e, r, t, n);
			} else r.whole ? t.note && (r.whole.note = t.note) : r.whole = {
				ts: t.ts,
				note: t.note || "",
				pos: ++e.queueSeq,
				by: n
			};
			ki(e, r);
			break;
		}
		case "block.unqueue": {
			if (!t.block && t.item) {
				let n = e.items[t.item];
				n && !n.block && (n.queued = null, e.queuedItems?.delete(t.item));
				break;
			}
			let n = e.blocks[t.block];
			if (!n) break;
			t.item ? e.items[t.item] && (e.items[t.item].queued = null, e.queuedItems?.delete(t.item)) : n.whole = null, ki(e, n);
			break;
		}
		case "block.freeze": {
			let r = e.blocks[t.block];
			r && (r.frozen = t.on === !1 ? null : {
				ts: t.ts,
				note: t.note || "",
				by: n
			});
			break;
		}
		case "item.add": {
			let r = t.item;
			if (!r?.id) break;
			let a = e.items[r.id];
			a && pi(e, a);
			let o = {
				kind: "task",
				block: null,
				detail: "",
				...r,
				status: r.status || "open",
				source: "board",
				createdAt: t.ts,
				by: n,
				history: []
			};
			e.items[r.id] = o, t.queue === !0 && !o.block && (o.queued = {
				pos: ++e.queueSeq,
				ts: t.ts,
				by: n
			}), fi(e, o), a?.queued && e.blocks[a.block] && ki(e, e.blocks[a.block]), r.kind === "question" && (xi(i.asked, r.id), n !== "human" && yi(i, "waiting", t.ts));
			break;
		}
		case "item.update": {
			let r = e.items[t.item];
			if (!r) break;
			pi(e, r);
			let i = r.status, a = r.block;
			for (let e of [
				"status",
				"title",
				"block",
				"assignee",
				"answer",
				"detail"
			]) t[e] !== void 0 && (r[e] = e === "assignee" ? t[e] || null : t[e]);
			let o = t.assignee || (t.status === "doing" && n !== "human" ? n : null);
			o && o !== "human" && e.agents[o] && r.kind !== "question" && r.kind !== "suggestion" && r.status !== "done" && r.status !== "wontfix" && (e.agents[o].task = `${r.id}: ${r.title}`), r.history.push({
				ts: t.ts,
				by: n,
				status: r.status,
				note: t.note || ""
			}), r.kind === "question" && t.answer && r.by && e.agents[r.by] && (e.agents[r.by].inbox.push({
				id: t.id,
				ts: t.ts,
				from: n,
				text: `Answer to ${r.id} (${r.title}): ${t.answer}`
			}), r.status === "open" && (r.status = "done"));
			let s = !1;
			r.queued && (t.assignee || [
				"doing",
				"done",
				"wontfix"
			].includes(r.status) || t.block !== void 0 && t.block !== a) && (r.queued = null, e.blocks[a] && (s = !0)), r.status !== "open" && i === "open" && wi(e, r, t.ts), fi(e, r), s && ki(e, e.blocks[a]);
			break;
		}
		case "item.delete": {
			let n = e.items[t.item];
			if (!n) break;
			pi(e, n), li(e, t.item), delete e.items[t.item], e.deleted.push(t.item), n.queued && e.blocks[n.block] && ki(e, e.blocks[n.block]), wi(e, n, t.ts);
			break;
		}
		case "touch": {
			let n = t.op || "edit";
			if (n === "run") {
				a.lastRun = {
					ts: t.ts,
					cmd: t.cmd || ""
				}, bi(a.touches, {
					ts: t.ts,
					op: n,
					cmd: t.cmd || "",
					block: null,
					file: ""
				});
				break;
			}
			for (let [r, i] of (t.files || []).entries()) {
				let o = oi(i), s = si(e.index, o) || "_unmapped", c = !Array.isArray(t.blocks) || t.blocks[r] === void 0 || t.blocks[r] === s, l = e.blocks[s];
				bi(l.touches, {
					ts: t.ts,
					agent: a.id,
					file: o,
					op: n
				}), bi(a.touches, {
					ts: t.ts,
					file: o,
					block: s,
					op: n
				}), n === "edit" && (a.edits++, (t.files || []).length === 1 && (a.added += t.add || 0, a.removed += t.del || 0, l.added += t.add || 0, l.removed += t.del || 0), c && (l.holder && l.holder !== a.id ? bi(e.trespass, {
					ts: t.ts,
					agent: a.id,
					block: s,
					holder: l.holder,
					file: o,
					kind: "held"
				}) : l.frozen && bi(e.trespass, {
					ts: t.ts,
					agent: a.id,
					block: s,
					holder: null,
					file: o,
					kind: "frozen"
				})));
			}
			break;
		}
		case "test": {
			let n = t.blocks && t.blocks.length ? t.blocks : [...a.held];
			n.length || (n = Pi(a, t.ts, 9e5));
			for (let r of n) {
				let n = e.blocks[r];
				n && (n.test = {
					ok: !!t.ok,
					ts: t.ts,
					summary: t.summary || "",
					agent: a.id
				});
			}
			a.tests++, a.lastTest = {
				ok: !!t.ok,
				ts: t.ts,
				summary: t.summary || ""
			};
			break;
		}
		case "board.change":
			for (let [r, i] of Object.entries(t.remap || {})) {
				if (!e.blocks[i]) continue;
				let a = Xr(e, e.itemsByBlock, r), o = !1;
				for (let s of a) s.block === r && s.status !== "done" && s.status !== "wontfix" && (pi(e, s), s.block = i, s.history.push({
					ts: t.ts,
					by: n,
					status: s.status,
					note: `moved from ${r} with the board`
				}), fi(e, s), s.queued && (o = !0));
				o && (e.blocks[r] && ki(e, e.blocks[r]), ki(e, e.blocks[i]));
			}
			break;
		case "note":
			bi(e.notes, {
				id: t.id,
				ts: t.ts,
				agent: a.id,
				text: t.text || "",
				block: t.block || null,
				...t.applied ? { applied: t.applied } : {}
			});
			break;
		case "msg": {
			let r = t.to === "*" ? Object.values(e.agents).filter((e) => !e.leftAt && e.id !== "human") : [e.agents[t.to]].filter(Boolean);
			for (let e of r) e.inbox.push({
				id: t.id,
				ts: t.ts,
				from: n,
				text: t.text || ""
			});
			break;
		}
		case "msg.read": {
			let e = new Set(t.ids || []);
			a.inbox = a.inbox.filter((n) => !e.has(n.id) && !(t.upTo && n.ts <= t.upTo));
			break;
		}
		case "merge.ready": {
			let n = e.merges[t.worktree];
			e.merges[t.worktree] = {
				worktree: t.worktree,
				branch: t.branch || "",
				commit: t.commit || "",
				ahead: Number.isFinite(t.ahead) ? t.ahead : null,
				note: t.note || "",
				agent: a.id,
				readyAt: t.ts,
				pos: n && n.status === "ready" ? n.pos : ++e.mergeSeq,
				status: "ready",
				landedAt: 0
			};
			break;
		}
		case "merge.unready":
			delete e.merges[t.worktree];
			break;
		case "merge.order": {
			let n = e.merges[t.worktree];
			n && (n.pos = Number(t.pos));
			break;
		}
		case "merge.landed": Ei(e, t);
	}
	return e;
}
function Pi(e, t, n) {
	let r = [];
	for (let i = e.touches.length - 1; i >= 0; i--) {
		let a = e.touches[i];
		if (t - a.ts > n) break;
		a.block && a.block !== "_unmapped" && !r.includes(a.block) && r.push(a.block);
	}
	return r;
}
// core/queries.js
function Fi(e, t) {
	return t === "_unmapped" ? {
		id: t,
		name: "Unmapped files",
		district: null,
		about: "Files no block claims. Add them to a block in the board config."
	} : e.board.blocks.find((e) => e.id === t) || null;
}
function V(e, t) {
	return t === "system" ? "QueueBox" : e.agents[t]?.name || (t === "human" ? "You" : Yr(t));
}
function Ii(e, t) {
	return Br.includes(t.status) ? e.staleMs * 4 : e.staleMs;
}
function Li(e, t, n) {
	let r = e.agents[t];
	return !r || t === "human" ? !1 : r.leftAt ? !0 : n - r.lastSeen > Ii(e, r);
}
function Ri(e, t, n) {
	let r = Vi(e, t, n);
	return r === "waiting" || r === "blocked";
}
var zi = (e) => (e.history || []).findLast((e) => e.status === "blocked")?.ts || e.createdAt || 0;
function Bi(e, t) {
	return Xr(e, e.blockedItemsByAgent, t).filter((e) => e.assignee === t && e.status === "blocked" && e.kind !== "suggestion").sort((e, t) => zi(e) - zi(t));
}
function Vi(e, t, n) {
	let r = e.agents[t];
	return r ? t === "human" ? "here" : r.leftAt ? "gone" : n - r.lastSeen > Ii(e, r) ? "stale" : Ki(e, t).length ? "waiting" : r.status !== "working" && r.status !== "waiting" && Bi(e, t).length && !mi(e, t, (e) => e.status === "doing") ? "blocked" : r.status : "gone";
}
function Hi(e, t, n) {
	let r = e.agents[t];
	if (!r || t === "human") return !1;
	let i = Vi(e, t, n);
	return i !== "review" && i !== "idle" || r.held.length ? !1 : !mi(e, t, (e) => e.status === "open" || e.status === "doing" || e.status === "blocked");
}
function Ui(e, t, n, r = null) {
	let i = Vi(e, t, n), a = e.agents[t]?.activity?.tag;
	return i === "working" || i === "waiting" && a === "permission" || r?.[t]?.kind === "background" && e.board?.nudgeIdle !== !1;
}
function Wi(e, t, n) {
	let r = e.agents[t], i = Vi(e, t, n);
	if (!r || ![
		"working",
		"waiting",
		"blocked"
	].includes(i)) return "";
	if (Ki(e, t).length) return "question";
	let a = r.activity?.tag || "";
	return a === i ? "" : a;
}
function Gi(e, t, n) {
	let r = e.agents[t];
	if (!r) return n;
	let i = Vi(e, t, n);
	if (i === "gone") return r.leftAt;
	if (i === "stale") return r.lastSeen;
	let a = Ki(e, t).map((e) => e.createdAt);
	return i === "waiting" && a.length ? Math.min(...a) : i === "blocked" && r.status !== "blocked" ? zi(Bi(e, t)[0]) : r.statusSince || r.joinedAt;
}
function Ki(e, t) {
	return Xr(e, e.openQuestionsByAgent, t).filter((e) => e.kind === "question" && e.by === t && e.status === "open");
}
function qi(e, t, n = 12e5) {
	let r = 0;
	for (let i of e.touches) {
		let e = Math.max(0, t - i.ts), a = i.op === "edit" ? 1 : i.op === "read" ? .3 : .2;
		r += a * .5 ** (e / n);
	}
	return r;
}
function Ji(e, t) {
	let n = {
		bug: 0,
		task: 0,
		decision: 0,
		question: 0,
		note: 0,
		open: 0,
		doing: 0,
		done: 0
	};
	for (let r of Xr(e, e.itemsByBlock, t)) r.block === t && (r.status === "done" || r.status === "wontfix" ? n.done++ : (n[r.kind] = (n[r.kind] || 0) + 1, n.open++, r.status === "doing" && n.doing++));
	return n;
}
function Yi(e, t, n = 18e5) {
	for (let r = e.touches.length - 1; r >= 0; r--) {
		let i = e.touches[r];
		if (t - i.ts > n) return null;
		if (i.agent) return i.agent;
	}
	return null;
}
function Xi(e, t, n = 36e5) {
	let r = /* @__PURE__ */ new Set();
	for (let i = e.touches.length - 1; i >= 0; i--) {
		let a = e.touches[i];
		if (t - a.ts > n) break;
		a.agent && a.agent !== e.holder && r.add(a.agent);
	}
	return [...r];
}
function Zi(e, t) {
	let n = [], r = /* @__PURE__ */ new Set();
	for (let i = e.trespass.length - 1; i >= 0; i--) {
		let a = e.trespass[i];
		if (t - a.ts > 108e5) break;
		let o = `${a.agent}|${a.block}`;
		if (r.has(o)) continue;
		r.add(o);
		let s = e.blocks[a.block];
		if (a.kind === "held" && s.holder !== a.holder || a.kind === "frozen" && !s.frozen) continue;
		let c = Fi(e, a.block)?.name || a.block;
		n.push({
			kind: a.kind === "frozen" ? "frozen" : "trespass",
			severity: "high",
			ts: a.ts,
			block: a.block,
			agent: a.agent,
			text: a.kind === "frozen" ? `${V(e, a.agent)} edited ${a.file.split("/").pop()} in frozen ${c}` : `${V(e, a.agent)} edited ${a.file.split("/").pop()} in ${V(e, a.holder)}'s ${c}`
		});
	}
	for (let r of Object.values(e.blocks)) {
		if (r.holder && r.holder !== "human" && Li(e, r.holder, t)) {
			let t = e.agents[r.holder];
			n.push({
				kind: "stale",
				severity: "medium",
				ts: t.lastSeen,
				block: r.id,
				agent: r.holder,
				text: `${t.name} went quiet with ${Fi(e, r.id)?.name || r.id} reserved`
			});
		}
		r.test && !r.test.ok && t - r.test.ts < 216e5 && n.push({
			kind: "failing",
			severity: "high",
			ts: r.test.ts,
			block: r.id,
			agent: r.test.agent,
			text: `${Fi(e, r.id)?.name || r.id}: ${r.test.summary || "tests fail"}`
		});
	}
	let i = e.openQuestionsByAgent ? [...e.openQuestionsByAgent.entries()].flatMap(([t, n]) => t && t !== "human" ? [...n].map((t) => e.items[t]).filter(Boolean) : []) : Object.values(e.items);
	for (let t of i) t.kind === "question" && t.status === "open" && t.by && t.by !== "human" && n.push({
		kind: "question",
		severity: "medium",
		ts: t.createdAt,
		block: t.block,
		agent: t.by,
		item: t.id,
		text: `${V(e, t.by)} asks: ${t.title}`
	});
	let a = {
		high: 0,
		medium: 1,
		low: 2
	};
	return n.sort((e, t) => a[e.severity] - a[t.severity] || t.ts - e.ts);
}
function Qi(e, t) {
	let n = Object.values(e.merges), r = n.filter((e) => e.status === "ready").sort((e, t) => e.pos - t.pos), i = n.filter((e) => e.status === "landed" && t - e.landedAt < 6e5).sort((e, t) => t.landedAt - e.landedAt).slice(0, 2);
	return [...r, ...i];
}
function $i(e, t) {
	return t ? t.note ? t.note : (t.items || []).map((t) => e.items[t]?.title).filter(Boolean).join("; ") : "";
}
function ea(e) {
	let t = [];
	for (let n of Object.values(e.blocks)) n.whole && t.push({
		kind: "block",
		block: n.id,
		pos: n.whole.pos,
		note: n.whole.note
	});
	let n = e.queuedItems ? [...e.queuedItems].map((t) => e.items[t]).filter(Boolean) : Object.values(e.items);
	for (let e of n) e.queued && e.status !== "done" && e.status !== "wontfix" && t.push({
		kind: "item",
		item: e.id,
		block: e.block || null,
		pos: e.queued.pos
	});
	return t.sort((e, t) => e.pos - t.pos);
}
function ta(e) {
	let t = new Date(e);
	return `${String(t.getHours()).padStart(2, "0")}:${String(t.getMinutes()).padStart(2, "0")}`;
}
// core/planning.js
var na = 72e5, ra = (e, t) => Math.round(e * .5 ** (Math.max(0, t) / na));
function ia(e, t, n, r, i) {
	let a = e.blocks[n], o = {
		points: 0,
		edits: 0,
		reserved: 0,
		items: 0,
		branch: !1
	};
	if (!a) return o;
	for (let e of a.touches) e.agent === t && e.op === "edit" && (o.edits++, o.points += ra(10, r - e.ts));
	for (let e of a.history) e.agent === t && (o.reserved++, o.points += ra(20, r - e.to));
	a.holder === t && (o.reserved++, o.points += 20);
	for (let r of Xr(e, e.itemsByBlock, n)) {
		if (r.block !== n) continue;
		let e = r.history.some((e) => e.by === t && e.status === "done");
		(r.by === t || e) && (o.items++, o.points += 5);
	}
	return i?.get(t)?.has(n) && (o.branch = !0, o.points += 15), o;
}
var aa = (e, t) => e === 1 ? `${t} once` : `${t} ${e}x`;
function oa(e, t, n) {
	let r = Fi(e, n)?.name || n, i = [];
	return t.edits && i.push(`${aa(t.edits, `edited ${r}`)}`), t.reserved && i.push(aa(t.reserved, "reserved it")), t.items && i.push(`filed or finished ${t.items} item${t.items === 1 ? "" : "s"} there`), t.branch && i.push("its branch changes it"), i.join(", ");
}
function sa(e, t, n, { branches: r = null, waitMin: i = 0 } = {}) {
	let a = new Set(t.filter((t) => e.agents[t] && !e.agents[t].leftAt && !e.agents[t].finishing)), o = (t) => e.agents[t].statusSince || e.agents[t].joinedAt || 0, s = [];
	Object.defineProperty(s, "waiting", {
		value: [],
		enumerable: !1
	});
	let c = /* @__PURE__ */ new Set(), l = new Set(t), u = i > 0 ? Object.values(e.agents).filter((e) => e.id !== "human" && !e.leftAt && !e.finishing && !l.has(e.id)).map((e) => e.id) : [];
	for (let t of ea(e)) {
		if (!a.size) break;
		let l = t.block ? e.blocks[t.block] : null;
		if (t.block && (!l || l.frozen || c.has(t.block))) continue;
		let d = l?.holder ? [...a].filter((e) => e === l.holder) : [...a];
		if (!d.length) continue;
		let f = d.map((i) => ({
			id: i,
			ctx: ia(e, i, t.block, n, r)
		}));
		f.sort((e, t) => t.ctx.points - e.ctx.points || o(e.id) - o(t.id) || (e.id < t.id ? -1 : +(e.id > t.id)));
		let p = f[0], m = t.kind === "item" ? t.item : `block:${t.block}`;
		if (u.length && l && !l.holder) {
			let a = t.kind === "item" ? e.items[t.item]?.queued?.ts : l.whole?.ts, o = u.map((i) => ({
				id: i,
				ctx: ia(e, i, t.block, n, r)
			})).sort((e, t) => t.ctx.points - e.ctx.points || (e.id < t.id ? -1 : 1))[0];
			if (o && n - (a || 0) < i * 6e4 && o.ctx.points >= Math.max(20, 2 * p.ctx.points)) {
				c.add(t.block), s.waiting.push({
					entry: {
						...t,
						key: m
					},
					agent: o.id,
					points: o.ctx.points,
					why: oa(e, o.ctx, t.block)
				});
				continue;
			}
		}
		a.delete(p.id), t.block && c.add(t.block), s.push({
			entry: {
				...t,
				key: m
			},
			agent: p.id,
			points: p.ctx.points,
			why: p.ctx.points > 0 ? oa(e, p.ctx, t.block) : "idle longest, nobody has context there"
		});
	}
	return s;
}
function ca(e, t, { guard: n = !1, now: r = Date.now() } = {}) {
	let i = e.items[t], a = {
		events: [],
		given: [],
		left: [],
		prev: []
	};
	if (!i || i.kind !== "suggestion" || i.status !== "open") return a;
	let o = {}, s = /* @__PURE__ */ new Map();
	for (let c of i.plan || []) {
		let i = e.items[c.item];
		if (!i || i.status === "done" || i.status === "wontfix" || !e.agents[c.agent]) continue;
		let l = i.block ? e.blocks[i.block] : null;
		if (n) {
			let n = (e) => e && e !== c.agent && e !== "human", o = "";
			if (i.status === "doing" && n(i.assignee) ? o = `${V(e, i.assignee)} is doing it` : l && n(l.holder) && l.touches.some((e) => e.agent === l.holder && r - e.ts < 12e5) ? o = `${V(e, l.holder)} is working in ${Fi(e, l.id)?.name || l.id}` : i.assignee && i.assignee !== c.agent && /^from S\d+$/.test(i.history.at(-1)?.note || "") && i.history.at(-1).note !== `from ${t}` && (o = "another suggestion moved it first"), o) {
				a.left.push({
					item: i.id,
					agent: c.agent,
					why: o
				});
				continue;
			}
		}
		a.prev.push({
			item: i.id,
			assignee: i.assignee || null,
			block: i.block || null
		}), a.events.push({
			type: "item.update",
			item: i.id,
			assignee: c.agent,
			note: `from ${t}`
		});
		let u = l ? o[i.block] ?? l.holder : null;
		c.agent !== "human" && l && !l.frozen && !u && (a.events.push({
			type: "block.reserve",
			agent: c.agent,
			block: i.block,
			intent: i.title
		}), o[i.block] = c.agent), a.given.push({
			item: i.id,
			agent: c.agent
		}), s.has(c.agent) || s.set(c.agent, []), s.get(c.agent).push(`${i.id} (${i.title})`);
	}
	let c = V(e, Lr);
	for (let [n, r] of s) a.events.push({
		type: "msg",
		auto: !0,
		to: n,
		text: `${c} gave you ${r.join(", ")}, from ${V(e, i.by)}'s suggestion ${t}. \`qb show <block>\` has the details.`
	});
	return n ? a.left.length ? a.events.push({
		type: "item.update",
		item: t,
		note: `auto-applied ${a.given.map((e) => e.item).join(", ") || "nothing"}; left ${a.left.map((e) => `${e.item} (${e.why})`).join(", ")}`
	}) : a.events.push({
		type: "item.update",
		item: t,
		status: "done",
		note: "auto-applied"
	}) : a.events.push({
		type: "item.update",
		item: t,
		status: "done",
		note: "applied"
	}), a;
}
function la(e, t) {
	let n = t?.applied;
	if (!n) return [];
	let r = [], i = /* @__PURE__ */ new Map();
	for (let t of n.prev) {
		let a = e.items[t.item];
		a && (a.assignee && a.assignee !== t.assignee && (i.has(a.assignee) || i.set(a.assignee, []), i.get(a.assignee).push(a.id)), r.push({
			type: "item.update",
			item: a.id,
			assignee: t.assignee,
			note: `undid ${n.suggestion}`
		}));
	}
	for (let t of n.reserved) e.blocks[t.block]?.holder === t.agent && r.push({
		type: "block.release",
		agent: t.agent,
		block: t.block,
		outcome: "dropped",
		note: `undid ${n.suggestion}`
	});
	for (let [t, a] of i) r.push({
		type: "msg",
		auto: !0,
		to: t,
		text: `${V(e, Lr)} undid ${n.suggestion}: drop ${a.join(", ")}.`
	});
	return e.items[n.suggestion] && r.push({
		type: "item.update",
		item: n.suggestion,
		status: "open",
		note: "auto-applied, then undone"
	}), r;
}
// src/ui/lib/dom.js
var ua = {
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
function H(e) {
	return String(e ?? "").replace(/[&<>"']/g, (e) => ({
		"&": "&amp;",
		"<": "&lt;",
		">": "&gt;",
		"\"": "&quot;",
		"'": "&#39;"
	})[e]);
}
function da(e, t = "") {
	return `<svg class="ic ${t}" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">${ua[e] || ""}</svg>`;
}
function fa(e) {
	let t = String(e || "?").trim().split(/\s+/);
	return (t.length > 1 ? t[0][0] + t[1][0] : t[0].slice(0, 1)).toUpperCase();
}
function pa(e) {
	if (!e || e.id === "human" || e.kind === "human") return null;
	let t = String(e.kind || "").toLowerCase();
	return /claude/.test(t) ? "kindClaude" : /codex/.test(t) ? "kindCodex" : /gemini/.test(t) ? "kindGemini" : /aider/.test(t) ? "kindAider" : t === "worktree" ? "branch" : "run";
}
function ma(e, t, n) {
	return typeof e == "string" ? /^[a-z]{2,16}$/.test(e) ? `var(--slot-${e}${t})` : /^#[0-9a-f]{3,8}$/i.test(e) ? t ? "#1a1a1a" : e : n : n;
}
function U(e, t) {
	return t === "human" ? "var(--human)" : ma(e?.agents?.[t]?.color, "", "var(--text-muted)");
}
function ha(e, t) {
	return t === "human" ? "var(--slot-gray-ink)" : ma(e?.agents?.[t]?.color, "-ink", "#1a1a1a");
}
function ga() {
	return parseFloat(getComputedStyle(document.documentElement).fontSize) / 16 || 1;
}
function _a(e, t, n) {
	let r = e.getPropertyValue(t).trim(), i = parseFloat(r);
	return Number.isFinite(i) ? r.endsWith("rem") ? i * parseFloat(getComputedStyle(document.documentElement).fontSize) : i : n * ga();
}
function va(e, t) {
	try {
		let n = localStorage.getItem(e);
		return n === null ? t : JSON.parse(n);
	} catch {
		return t;
	}
}
function ya(e, t) {
	try {
		localStorage.setItem(e, JSON.stringify(t));
	} catch {}
}
function ba(e) {
	let t = Math.max(0, Math.floor(e / 1e3));
	if (t < 60) return `${t}s`;
	let n = Math.floor(t / 60);
	if (n < 60) return `${n}m`;
	let r = Math.floor(n / 60);
	return r < 10 ? `${r}h ${String(n % 60).padStart(2, "0")}m` : r < 48 ? `${r}h` : `${Math.floor(r / 24)}d`;
}
function xa(e) {
	let t = Math.max(0, Math.floor(e / 1e3)), n = Math.floor(t / 3600), r = Math.floor(t % 3600 / 60), i = String(t % 60).padStart(2, "0");
	return n ? `${n}:${String(r).padStart(2, "0")}:${i}` : `${r}:${i}`;
}
function Sa(e) {
	return setInterval(() => {
		let t = e();
		for (let e of document.querySelectorAll(".timer[data-since]")) {
			let n = t - Number(e.dataset.since), r = "watch" in e.dataset ? xa(n) : ba(n);
			e.textContent !== r && (e.textContent = r);
			let i = Number(e.dataset.over || 0), a = Number(e.dataset.warn || 0);
			e.classList.toggle("over", !!i && n >= i), e.classList.toggle("late", !!a && n >= a && !(i && n >= i));
		}
	}, 1e3);
}
var Ca = {
	search: 10,
	drawer: 20,
	popover: 30,
	menu: 40
}, wa = [], Ta = !1;
function Ea(e, t, n) {
	let r = {
		rank: e,
		isOpen: t,
		close: n
	};
	return wa.push(r), Ta || (Ta = !0, window.addEventListener("keydown", (e) => {
		if (e.key !== "Escape" || e.isComposing || e.defaultPrevented) return;
		let t = e.target, n = wa.filter((e) => e.isOpen()).sort((e, t) => t.rank - e.rank)[0];
		if (t instanceof HTMLInputElement && [
			"text",
			"search",
			""
		].includes(t.type) && t.value) t.value = "", t.dispatchEvent(new Event("input", { bubbles: !0 }));
		else if (n) n.close();
		else return;
		e.preventDefault(), e.stopImmediatePropagation();
	}, !0)), () => {
		let e = wa.indexOf(r);
		e >= 0 && wa.splice(e, 1);
	};
}
function Da(e) {
	let t = String(e || "").split("/");
	return t.length <= 2 ? t.join("/") : t.slice(-2).join("/");
}
function Oa(e) {
	return String(e || "").replace(/(?:\/[\w.@+-]+){3,}/g, (e) => e.split("/").slice(-2).join("/"));
}
var ka = null, Aa = 0;
function ja(e) {
	ka = e;
}
function W(e, t = "info", { action: n } = {}) {
	let r = ++Aa;
	return ka ? ka({
		id: r,
		text: String(e ?? ""),
		kind: t,
		action: n
	}) : () => {};
}
function Ma(e, t = "Copied.") {
	let n = () => W(t), r = () => W(e);
	try {
		navigator.clipboard?.writeText ? navigator.clipboard.writeText(e).then(n, r) : r();
	} catch {
		r();
	}
}
// src/ui/lib/favicon.js
var Na = 64;
function Pa() {
	let e = document.getElementById("favicon");
	if (!e) return;
	let t = document.createElement("canvas");
	t.width = t.height = Na;
	let n = t.getContext("2d"), r = "", i = () => {
		let i = getComputedStyle(document.documentElement).getPropertyValue("--accent").trim();
		if (!i || i === r) return;
		r = i, n.clearRect(0, 0, Na, Na), n.fillStyle = i, n.textAlign = "center", n.textBaseline = "alphabetic";
		let a = 46;
		for (n.font = `900 ${a}px Allo, system-ui, sans-serif`; a > 20 && n.measureText("[Q]").width > 62;) n.font = `900 ${--a}px Allo, system-ui, sans-serif`;
		n.fillText("[Q]", Na / 2, Na / 2 + a * .36), e.href = t.toDataURL("image/png");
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
var Fa, G, Ia, La, Ra = Object.is, za = 0, Ba = [], Va = [], K = e, Ha = K.__b, Ua = K.__r, Wa = K.diffed, Ga = K.__c, Ka = K.unmount, qa = K.__;
function Ja(e, t) {
	K.__h && K.__h(G, e, za || t), za = 0;
	var n = G.__H || (G.__H = {
		__: [],
		__h: []
	});
	return e >= n.__.length && n.__.push({}), n.__[e];
}
function q(e) {
	return za = 1, Ya(ao, e);
}
function Ya(e, t, n) {
	var r = Ja(Fa++, 2);
	if (r.t = e, !r.__c && (r.__ = [n ? n(t) : ao(void 0, t), function(e) {
		var t = (r.__N || r.__)[0], n = r.t(t, e);
		Ra(t, n) || (r.__N = [n, r.__[1]], r.__c.setState({}));
	}], r.__c = G, !G.__f)) {
		G.__f = !0;
		var i = G.shouldComponentUpdate;
		G.shouldComponentUpdate = function(e, t, n) {
			var r = this.__H;
			if (!r) return !0;
			var a = !1, o = this.props != e;
			if (r.__.some(function(e) {
				e.__N && (a = !0, Ra(e.__[0], e.__N[0]) || (o = !0));
			}), i) {
				var s = i.call(this, e, t, n);
				return a ? s || o : s;
			}
			return !a || o;
		};
	}
	return r.__;
}
function J(e, t) {
	var n = Ja(Fa++, 3);
	!K.__s && io(n.__H, t) && (n.__P = !0, n.__ = e, n.u = t, G.__H.__h.push(n));
}
function Xa(e, t) {
	var n = Ja(Fa++, 4);
	!K.__s && io(n.__H, t) && (n.__P = !1, n.__ = e, n.u = t, G.__h.push(n));
}
function Y(e) {
	return za = 5, Za(function() {
		return { current: e };
	}, []);
}
function Za(e, t) {
	var n = Ja(Fa++, 7);
	return io(n.__H, t) && (n.__ = e(), n.__H = t), n.__;
}
function Qa() {
	var e;
	do {
		for (; e = Va.shift();) try {
			no(e);
		} catch (t) {
			K.__e(t, { __: (e = e.__P) && e.__v });
		}
		for (; e = Ba.shift();) {
			var t = e.__H;
			if (e.__P && t) try {
				t.__h.some(no), t.__h.some(ro), t.__h = [];
			} catch (n) {
				t.__h = [], K.__e(n, e.__v);
			}
		}
	} while (Va.length);
}
K.__b = function(e) {
	G = null, Ha && Ha(e);
}, K.__ = function(e, t) {
	e && t.__k && t.__k.__m && (e.__m = t.__k.__m), qa && qa(e, t);
}, K.__r = function(e) {
	Ua && Ua(e), Fa = 0;
	var t = (G = e.__c).__H;
	t && (Ia == G ? G.__h = [] : (t.__h.some(no), t.__h.some(ro), Fa = 0), t.__h = [], t.__.some(function(e) {
		e.__N && (e.__ = e.__N), e.u = e.__N = void 0;
	})), Ia = G;
}, K.diffed = function(e) {
	Wa && Wa(e);
	var t = e.__c;
	t && t.__H && (t.__H.__h.length && to(Ba.push(t)), t.__H.__.some(function(e) {
		e.u && (e.__H = e.u);
	})), Ia = G = null;
}, K.__c = function(e, t) {
	t.some(function(e) {
		try {
			e.__h.some(no), e.__h = e.__h.filter(function(e) {
				return !e.__ || ro(e);
			});
		} catch (t) {
			e.__h = [function() {
				throw t;
			}];
		}
	}), Ga && Ga(e, t);
}, K.unmount = function(e) {
	Ka && Ka(e);
	var t, n, r = e.__c;
	r && r.__H && (r.__H.__.some(function(r) {
		try {
			if (r.__P && r.__c) {
				if (n === void 0) {
					for (n = e.__; n && (!n.__c || !n.__c.__P);) n = n.__;
					n &&= n.__c;
				}
				r.__P = n, to(Va.push(r));
			} else no(r);
		} catch (e) {
			t = e;
		}
	}), r.__H = void 0, t && K.__e(t, r.__v));
};
var $a = typeof requestAnimationFrame == "function";
function eo(e) {
	var t, n = function() {
		clearTimeout(r), $a && cancelAnimationFrame(t), setTimeout(e);
	}, r = setTimeout(n, 35);
	$a && (t = requestAnimationFrame(n));
}
function to(e) {
	e != 1 && La == K.requestAnimationFrame || ((La = K.requestAnimationFrame) || eo)(Qa);
}
function no(e) {
	var t = G, n = e.__c;
	typeof n == "function" && (e.__c = void 0, n()), G = t;
}
function ro(e) {
	var t = G;
	e.__c = e.__(), G = t;
}
function io(e, t) {
	return !e || e.length != t.length || t.some(function(t, n) {
		return !Ra(t, e[n]);
	});
}
function ao(e, t) {
	return typeof t == "function" ? t(e) : t;
}
// core/merges.js
function oo(e, t, n) {
	let r = (t) => n === void 0 || !Li(e, t.id, n) || t.held.length > 0, i = Object.values(e.agents).filter((e) => e.id !== "human" && !e.leftAt && e.kind !== "worktree" && (e.worktree === t.path || e.worktree === t.name) && r(e)).sort((e, t) => t.lastSeen - e.lastSeen).map((e) => e.id);
	if (i.length) return i;
	let a = e.agents[Wr(t.name)];
	return a && !a.leftAt ? [a.id] : [];
}
function so(e, t) {
	let n = t.agents || oo(e, t);
	return n.length ? n.map((t) => V(e, t)).join(", ") : t.name;
}
function co(e, t, n) {
	let r = t.agents || oo(e, t);
	if (r.length < 2) return r;
	let i = e.blocks[n], a = new Set((i?.touches || []).filter((e) => e.op !== "read").map((e) => e.agent)), o = r.filter((e) => a.has(e));
	return o.length ? o : r;
}
function lo(e, t) {
	let n = /* @__PURE__ */ new Map();
	for (let r of t.files || []) {
		let t = si(e.index, r) || "_unmapped";
		n.set(t, (n.get(t) || 0) + 1);
	}
	return n;
}
var uo = {
	uncommitted: 0,
	committed: 1,
	queued: 2
};
function fo(e, t) {
	let n = /* @__PURE__ */ new Map();
	for (let r of t?.list || []) {
		let t = e.merges?.[r.name]?.status === "ready";
		for (let i of r.changes || []) {
			let a = si(e.index, i.file) || "_unmapped";
			n.has(a) || n.set(a, {
				add: 0,
				del: 0,
				agents: /* @__PURE__ */ new Map(),
				byFile: /* @__PURE__ */ new Map()
			});
			let o = n.get(a), s = i.agent || "", c = i.stage === "committed" && t ? "queued" : i.stage;
			o.agents.has(s) || o.agents.set(s, {
				agent: s,
				add: 0,
				del: 0,
				stage: c,
				files: []
			});
			let l = o.agents.get(s);
			l.add += i.add, l.del += i.del, uo[c] < uo[l.stage] && (l.stage = c), l.files.push({
				file: i.file,
				add: i.add,
				del: i.del,
				stage: c,
				worktree: r.name
			}), o.add += i.add, o.del += i.del, o.byFile.has(i.file) || o.byFile.set(i.file, /* @__PURE__ */ new Set()), o.byFile.get(i.file).add(s);
		}
	}
	for (let e of n.values()) e.overlap = [...e.byFile].filter(([, e]) => e.size > 1).map(([e]) => e), e.agents = [...e.agents.values()].sort((e, t) => t.add + t.del - (e.add + e.del)), delete e.byFile;
	return n;
}
var po = {
	ok: 0,
	info: 1,
	warn: 2,
	danger: 3
};
function mo(e, t, n) {
	let r = new Map((t?.list || []).map((e) => [e.name, e])), i = t?.base || "base", a = t?.clashes || [], o = (t) => {
		let n = r.get(t);
		return n ? so(e, n) : t;
	}, s = [];
	return Qi(e, n).map((t) => {
		if (t.status === "landed") return {
			entry: t,
			wt: r.get(t.worktree) || null,
			checks: [],
			level: "ok",
			verdict: "Merged",
			label: t.agent && e.agents[t.agent] ? V(e, t.agent) : o(t.worktree)
		};
		let c = r.get(t.worktree) || null, l = [];
		if (!c) l.push({
			level: "danger",
			text: "Worktree gone"
		});
		else {
			c.conflicts.length && l.push({
				level: "danger",
				text: `Conflicts with ${i}`,
				files: c.conflicts
			});
			for (let e of s) {
				let t = a.find((t) => t.a === e.name && t.b === c.name || t.b === e.name && t.a === c.name);
				if (t) l.push({
					level: "danger",
					text: `Conflicts with ${o(e.name)}`,
					files: t.files,
					with: e.name
				});
				else {
					let t = e.files.filter((e) => c.files.includes(e));
					t.length && l.push({
						level: "info",
						text: `Shares files with ${o(e.name)}`,
						files: t
					});
				}
			}
			let r = (c.agents || oo(e, c, n)).map((t) => e.agents[t]?.lastTest).filter(Boolean), u = r.find((e) => !e.ok), d = u || r[0] || null;
			u && l.push({
				level: "danger",
				text: "Tests fail",
				detail: u.summary
			}), !c.conflicts.length && c.behind && l.push({
				level: "warn",
				text: `${c.behind} behind ${i}`,
				action: "rebase"
			}), t.commit && c.head && !c.head.startsWith(t.commit) && !t.commit.startsWith(c.head) && l.push({
				level: "warn",
				text: "Moved since ready"
			}), c.ahead === 0 && l.push({
				level: "info",
				text: "Nothing to merge"
			}), c.dirty && l.push({
				level: "info",
				text: `${c.dirty} uncommitted`
			}), d || l.push({
				level: "info",
				text: "No test run"
			}), s.push({
				name: c.name,
				files: c.files
			});
		}
		l.sort((e, t) => po[t.level] - po[e.level]);
		let u = l[0], d = !u || u.level === "info" ? "ok" : u.level;
		return {
			entry: t,
			wt: c,
			checks: l,
			level: d,
			verdict: d === "ok" ? u ? `Ready, ${u.text.toLowerCase()}` : "Ready" : u.text,
			label: o(t.worktree)
		};
	});
}
function ho(e) {
	return `'${String(e ?? "").replace(/'/g, "'\\''")}'`;
}
function go(e, t) {
	let n = e?.branch || e?.worktree || "", r = t ? String(t).replace(/[\r\n\x00-\x1f\x7f]+/g, " ").trim() : "";
	return `git merge --no-ff -- ${ho(n)}${r ? `  # into ${r}` : ""}`;
}
// src/ui/lib/source.js
async function _o({ onBoard: e, onEvents: t, onReset: n, onStatus: r, onWorktrees: i, onVersion: a, onSessions: o }) {
	let s = new URLSearchParams(location.search).get("token"), c = s ? `?token=${encodeURIComponent(s)}` : "";
	return (document.querySelector("meta[name=\"queuebox\"][content=\"server\"]") ? await vo(c, {
		onBoard: e,
		onEvents: t,
		onReset: n,
		onStatus: r,
		onWorktrees: i,
		onVersion: a,
		onSessions: o
	}) : null) || yo({ onStatus: r });
}
async function vo(e, { onBoard: t, onEvents: n, onReset: r, onStatus: i, onWorktrees: a, onVersion: o, onSessions: s }) {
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
async function yo({ onStatus: e }) {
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
var bo = 12e5;
function xo(e, t, n, r) {
	let i = e?.blocks?.[n];
	if (!i || i.holder === t && r - (i.since || 0) < bo) return !0;
	for (let e = i.touches.length - 1; e >= 0; e--) {
		let n = i.touches[e];
		if (r - n.ts >= bo) break;
		if (n.agent === t) return !0;
	}
	return Object.values(e.items).some((e) => e.block === n && e.assignee === t && e.status === "doing");
}
function So(e, t) {
	let n = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Map();
	if (!t || !e) return {
		byBlock: n,
		byTree: r
	};
	let i = (t) => [...lo(e, { files: [t] }).keys()][0];
	for (let a of t.list || []) {
		let t = lo(e, a);
		if (r.set(a.name, t), a.main) continue;
		let o = new Set((a.conflicts || []).map(i));
		for (let [r] of t) {
			n.has(r) || n.set(r, {
				trees: [],
				conflict: null,
				clash: !1,
				clashes: []
			});
			let t = n.get(r), i = co(e, a, r), s = i.length ? i.map((t) => V(e, t)).join(", ") : a.name;
			t.trees.push({
				name: a.name,
				agents: i,
				label: s
			}), o.has(r) && (t.conflict = s);
		}
	}
	let a = (n) => {
		let r = t.list.find((e) => e.name === n);
		return r ? so(e, r) : n;
	};
	for (let e of t.clashes || []) for (let t of new Set(e.files.map(i))) {
		let r = n.get(t);
		r && (r.clash = !0, r.clashes.push({
			a: a(e.a),
			b: a(e.b),
			files: e.files
		}));
	}
	return {
		byBlock: n,
		byTree: r
	};
}
function Co() {
	let e = va("queuebox.lens", "work");
	return {
		issues: "work",
		branches: "changes"
	}[e] || e;
}
var wo = /* @__PURE__ */ new Set(), To = 0, Eo = 0;
function X() {
	To++, Eo ||= requestAnimationFrame(() => {
		Eo = 0;
		for (let e of wo) e(To);
	});
}
function Do() {
	To++, Eo &&= (cancelAnimationFrame(Eo), 0);
	for (let e of wo) e(To);
}
function Oo() {
	let [, e] = q(To);
	return J(() => (wo.add(e), () => wo.delete(e)), []), Z;
}
var ko = (e) => `${e.kind}|${e.block || ""}|${e.agent || ""}|${e.ts}`, Ao = new Set(va("queuebox.dismissed", [])), jo = {
	needs: /* @__PURE__ */ new Set(),
	alerts: /* @__PURE__ */ new Set(),
	primed: !1
}, Mo = null, No = null, Po = !1, Fo = !1, Io = typeof Notification < "u", Lo = () => Io && Notification.permission === "granted" && va("queuebox.notify", !1);
async function Ro(e) {
	if (!e) return ya("queuebox.notify", !1);
	let t = Notification.permission;
	if (t === "default") try {
		t = await Notification.requestPermission();
	} catch {
		t = "denied";
	}
	t === "granted" ? ya("queuebox.notify", !0) : W("Your browser is blocking notifications for this page. Allow them in its site settings to get them.");
}
function zo(e, t) {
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
	lens: Co(),
	activeOnly: va("queuebox.activeOnly", typeof matchMedia == "function" && matchMedia("(max-width: 860px)").matches),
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
	timelineFolded: va("queuebox.tlFolded", !1),
	dnd: null,
	mapApi: null,
	timelineApi: null,
	tethersApi: null,
	toast: W,
	liveNow() {
		return Date.now();
	},
	eventsOf(e) {
		return Z.byAgent.get(e) || [];
	},
	nameOf(e) {
		return Fi(Z.live, e)?.name || e;
	},
	humanName() {
		return Z.live?.agents?.human?.name || "You";
	},
	isAlertDismissed(e) {
		return Ao.has(ko(e));
	},
	alertKey: ko,
	dismissAlert(e) {
		Ao.add(e);
		let t = Date.now() - 864e5;
		ya("queuebox.dismissed", [...Ao].filter((e) => Number(e.split("|").pop()) > t)), X();
	},
	toggleAlertsOpen() {
		Z.alertsOpen = !Z.alertsOpen, X();
	},
	showAway(e) {
		Z.away = { since: e }, X();
	},
	clearAway() {
		Z.away = null, X();
	},
	hideIdleCard() {
		Z.idleHidden = !0, X();
	},
	setHoveredAgent(e) {
		Z.hoveredAgent !== e && (Z.hoveredAgent = e, Z.tethersApi?.draw?.());
	},
	setLens(e) {
		Z.lens = e, ya("queuebox.lens", e), document.body.dataset.lens = e, X();
	},
	setActiveOnly(e) {
		Z.activeOnly = !!e, ya("queuebox.activeOnly", Z.activeOnly), Z.mapApi?.refit?.(), X();
	},
	setTimelineFolded(e) {
		Z.timelineFolded = !!e, ya("queuebox.tlFolded", Z.timelineFolded), Z.mapApi?.refit?.(), X();
	},
	setSearch(e) {
		Z.searchText = e;
		let t = e.trim().toLowerCase();
		if (!t || !Z.board || !Z.live) Z.search = null;
		else if (/[/.]/.test(t) && !/\s/.test(t)) {
			let e = si(Z.live.index, t);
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
		X();
	},
	select(e) {
		Z.selected = e || null, X(), Z.mapApi?.refit?.();
	},
	selectQuiet(e) {
		Z.selected = e || null, X();
	},
	toggleList() {
		Z.selected ? (Z.selected = null, Z.listOpen = !0) : Z.listOpen = !Z.listOpen, X(), Z.mapApi?.refit?.();
	},
	closeList() {
		Z.listOpen = !1, X(), Z.mapApi?.refit?.();
	},
	focus(e) {
		Z.focusWt = e && e !== Z.focusWt ? e : null, X();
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
		Z.replayTs = e, Wo(), X();
	},
	openPopover(e) {
		Z.popover && Z.popover.key === e.key ? Z.popover = null : (Z.newItemAnchor = null, Z.popover = e), Do();
	},
	closePopover(e = !1) {
		let t = Z.popover;
		t && (Z.popover = null, Do(), e && t.anchor && (t.trackedKey ? document.querySelector(`[data-pop="${CSS.escape(t.trackedKey)}"]`) : t.anchor)?.focus?.());
	},
	openNewItem(e) {
		Z.newItemAnchor ? Z.newItemAnchor = null : (Z.popover = null, Z.newItemAnchor = e || document.getElementById("new-item")), Do();
	},
	closeNewItem(e = !1) {
		let t = Z.newItemAnchor;
		t && (Z.newItemAnchor = null, Do(), e && t?.focus?.());
	},
	async commit(e, t) {
		if (Z.replayTs) return W("You’re looking at the past. Go back to Live to change the board."), !1;
		try {
			return await Z.source.commit(e), t && W(t), !0;
		} catch (e) {
			return W(e.message, "error"), !1;
		}
	},
	async boardOp(e, t) {
		try {
			let n = await Z.source.boardOp(e);
			return n && Jo(n, Z.events), t && W(t), !0;
		} catch (e) {
			return W(e.message, "error"), !1;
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
			return W(r.message || "Starting an agent…"), !0;
		} catch (e) {
			return W(e.message, "error"), !1;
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
			}), r = await t.json().catch(() => ({}));
			if (!t.ok || r.ok === !1) throw Error(r.message || r.error || `The board answered ${t.status}.`);
			return W(r.message || `Woke ${V(Z.live, e)}.`), !0;
		} catch (e) {
			return W(e.message, "error"), !1;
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
		return Z.commit(n, t ? e.length === 1 ? `Asked ${V(Z.live, e[0])} to finish and stop.` : "Asked all agents to finish and stop." : "Resumed.");
	},
	async moveItem(e, t) {
		let n = Z.live;
		if (!n || !e) return !1;
		let r = [], i = e.assignee || null;
		if (t === "queue") return i && (r.push({
			type: "item.update",
			item: e.id,
			assignee: null,
			status: "open"
		}), r.push({
			type: "msg",
			auto: !0,
			to: i,
			text: `Moved ${e.id} (${e.title}) back to the general queue.`
		})), e.queued || r.push({
			type: "block.queue",
			...e.block ? { block: e.block } : {},
			item: e.id
		}), Z.commit(r, `${e.id} is in Up next.`);
		if (i === t) return !0;
		if (r.push({
			type: "item.update",
			item: e.id,
			assignee: t,
			status: e.status === "doing" ? "open" : e.status
		}), e.queued && r.push({
			type: "block.unqueue",
			...e.block ? { block: e.block } : {},
			item: e.id
		}), i && i !== "human" && r.push({
			type: "msg",
			auto: !0,
			to: i,
			text: `Moved ${e.id} (${e.title}) to ${V(n, t)}.`
		}), e.block) {
			let a = n.blocks[e.block];
			a && a.holder === i && !xo(n, i, e.block, Date.now()) && (r.push({
				type: "block.release",
				agent: i,
				block: e.block,
				outcome: "handoff",
				note: `given to ${V(n, t)}`
			}), r.push({
				type: "block.reserve",
				agent: t,
				block: e.block,
				intent: e.title
			}));
		}
		return r.push({
			type: "msg",
			auto: !0,
			to: t,
			text: `Lined up for you: ${e.id} (${e.title})${e.block ? ` in ${Z.nameOf(e.block)} (${e.block})` : ""}.`
		}), Z.commit(r, `${e.id} is lined up for ${V(n, t)}.`);
	},
	sendItem(e, t, n) {
		if (e) {
			if (e.status === "doing") {
				let r = t === "queue" ? "General Queue" : V(Z.live, t);
				Z.openPopover({
					key: `mv:${e.id}`,
					anchor: n,
					title: `Move ${e.id}?`,
					body: `${V(Z.live, e.assignee)} is working on "${e.title}" right now. Move it to ${r}?`,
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
		Go(), X();
	}
};
function Bo(e) {
	let t = Z.worktrees?.list.find((t) => t.name === e);
	return t ? so(Z.live, t) : e;
}
function Vo(e, t, n) {
	let r = Z.worktrees?.list.find((t) => t.name === e), i = (r?.agents || []).filter((e) => !e.startsWith("wt-"));
	return i.length ? Z.commit(i.map((e) => ({
		type: "msg",
		to: e,
		text: t
	})), `${n} ${i.map((e) => V(Z.live, e)).join(" and ")} ${i.length === 1 ? "gets" : "get"} it on the next step.`) : (Ma(r ? `cd "${r.path}"` : e, `No agent on the board works in ${e}. Copied its cd command.`), Promise.resolve(!1));
}
Z.act = {
	assign(e, t) {
		let n = Z.live.blocks[e], r = [];
		return n.holder && n.holder !== t && (r.push({
			type: "block.release",
			agent: n.holder,
			block: e,
			outcome: "handoff",
			note: `given to ${V(Z.live, t)}`
		}), n.holder !== "human" && r.push({
			type: "msg",
			auto: !0,
			to: n.holder,
			text: `Moved ${Z.nameOf(e)} (${e}) to ${V(Z.live, t)}. Stop editing there.`
		})), r.push({
			type: "block.reserve",
			agent: t,
			block: e,
			intent: n.intent || $i(Z.live, n.queued)
		}), t !== "human" && r.push({
			type: "msg",
			auto: !0,
			to: t,
			text: `Assigned to you: ${Z.nameOf(e)} (${e}). \`qb show ${e}\` lists its docs and open items.`
		}), Z.commit(r, t === "human" ? `${Z.nameOf(e)} is yours now; agents will stay out.` : `${Z.nameOf(e)} is ${V(Z.live, t)}’s now.`);
	},
	release(e) {
		let t = Z.live.blocks[e];
		if (!t?.holder) return Promise.resolve(!1);
		let n = [{
			type: "block.release",
			agent: t.holder,
			block: e,
			outcome: "parked",
			note: `released by ${Z.humanName()}`
		}];
		return t.holder !== "human" && n.push({
			type: "msg",
			auto: !0,
			to: t.holder,
			text: `Took ${Z.nameOf(e)} (${e}) back. Stop editing there.`
		}), Z.commit(n, `${Z.nameOf(e)} is free for anyone now.`);
	},
	queue(e) {
		let t = Z.live.blocks[e], n = [];
		return t.holder && (n.push({
			type: "block.release",
			agent: t.holder,
			block: e,
			outcome: "parked",
			note: "moved to the queue"
		}), t.holder !== "human" && n.push({
			type: "msg",
			auto: !0,
			to: t.holder,
			text: `Moved ${Z.nameOf(e)} (${e}) back to the queue. Stop editing there.`
		})), n.push({
			type: "block.queue",
			block: e,
			note: t.intent || ""
		}), Z.commit(n, `${Z.nameOf(e)} is up next; the next free agent picks it up.`);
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
		let { events: t } = ca(Z.live, e);
		return t.length ? Z.commit(t, `Applied ${e}.`) : Promise.resolve(!1);
	},
	undoApply(e) {
		let t = Z.live.notes.find((t) => t.id === e), n = la(Z.live, t);
		return n.length ? Z.commit(n, `Undid ${t.applied.suggestion}. It waits for you as a suggestion.`) : Promise.resolve(!1);
	},
	message(e, t) {
		let n = V(Z.live, e), r = Ui(Z.live, e, Date.now(), Z.sessions);
		return Z.commit([{
			type: "msg",
			to: e,
			text: t
		}], r ? `Sent to ${n}.` : `Message left for ${n}. It reaches ${n} the next time it runs.`);
	},
	mergeReady(e) {
		return e.ahead ? Z.commit([{
			type: "merge.ready",
			worktree: e.name,
			branch: e.branch,
			commit: e.head,
			ahead: e.ahead,
			...e.agents?.length === 1 ? { agent: e.agents[0] } : {}
		}], `${Bo(e.name)} is in the merge queue.`) : (W(e.dirty ? "Nothing committed yet. Commit, then queue it." : `Nothing to merge: no commits ahead of ${Z.worktrees?.base || "the base"}.`), Promise.resolve(!1));
	},
	mergeUnready: (e) => Z.commit([{
		type: "merge.unready",
		worktree: e
	}], `${Bo(e)} is out of the merge queue.`),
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
		t && Ma(go(t, Z.worktrees?.base), "Copied the merge command.");
	},
	askFix(e) {
		return Vo(e, `Your branch can't merge yet: ${(Z.mergeRows.find((t) => t.entry.worktree === e)?.checks.filter((e) => e.level === "danger") || []).map((e) => `${e.text}${e.files ? ` (${e.files.slice(0, 6).join(", ")})` : ""}${e.detail ? ` (${e.detail})` : ""}`).join("; ") || "it has problems"}. Fix it, commit, and \`qb ready\` again.`, "Asked for a fix.");
	},
	askRebase(e) {
		let t = Z.worktrees?.base || "the base";
		return Vo(e, `Your branch is behind ${t}. Rebase onto ${t} (\`git rebase ${t}\`), run the tests, then \`qb ready\` again.`, "Asked for a rebase.");
	}
};
function Ho(e) {
	let t = /* @__PURE__ */ new Set([
		e.by,
		typeof e.agent == "string" ? e.agent : null,
		e.to && e.to !== "*" ? e.to : null
	]);
	for (let n of t) n && (Z.byAgent.has(n) || Z.byAgent.set(n, []), Z.byAgent.get(n).push(e));
}
function Uo(e) {
	let t = Z.events, n = Mo;
	for ((!n || n.board !== Z.board || n.n !== t.length || e < n.ts) && (n = {
		board: Z.board,
		n: t.length,
		i: 0,
		ts: -1e400,
		state: Di(Z.board, [])
	}); n.i < t.length && t[n.i].ts <= e;) Ni(n.state, t[n.i++]);
	return n.ts = e, Mo = n, n.state;
}
function Wo() {
	Z.replayTs ? (Z.view = Uo(Z.replayTs), Z.viewNow = Z.replayTs) : (Mo = null, Z.view = Z.live, Z.viewNow = Date.now()), Go();
}
function Go() {
	if (Z.view) {
		if (Z.replayTs || (Z.view = Z.live, Z.viewNow = Date.now()), Z.alertList = Zi(Z.view, Z.viewNow), Z.worktrees) for (let e of Z.worktrees.list) e.agents = oo(Z.view, e, Z.viewNow);
		Z.wtIndex = So(Z.view, Z.worktrees), Z.mergeRows = Z.worktrees ? mo(Z.view, Z.worktrees, Z.viewNow) : [], qo();
	}
}
function Ko(e) {
	let t = Object.values(Z.live.items).find((t) => t.kind === "question" && t.by === e.id && t.status === "open");
	return t ? t.title : "";
}
function qo() {
	if (!Z.live || !Z.board) return;
	let e = Date.now(), t = Object.values(Z.live.agents).filter((t) => t.id !== "human" && !t.leftAt && Ri(Z.live, t.id, e)), n = Z.replayTs ? t.length : Z.inboxCount || t.length;
	document.title = `${n ? `(${n}) ` : ""}${Z.board.name} QueueBox`;
	let r = Zi(Z.live, e).filter((e) => e.kind === "trespass" || e.kind === "frozen");
	if (jo.primed && Lo() && document.hidden) {
		for (let e of t) jo.needs.has(e.id) || zo(`${e.name} needs you`, e.doing || Ko(e));
		for (let e of r) jo.alerts.has(`${e.agent}|${e.block}`) || zo("Conflict", e.text);
	}
	jo.needs = new Set(t.map((e) => e.id)), jo.alerts = new Set(r.map((e) => `${e.agent}|${e.block}`)), jo.primed = !0;
}
function Jo(e, t) {
	Z.board = e, Z.events = t.slice(), Z.byAgent = /* @__PURE__ */ new Map();
	for (let e of Z.events) Ho(e);
	Z.live = Di(e, Z.events), document.title = `${e.name} QueueBox`, Wo(), X();
}
function Yo(e, t) {
	if (e > 0 && !ea(Z.live).length) {
		W("The queue is clear. Nice work, everyone.");
		let e = document.querySelector(".win.upnext");
		e?.classList.remove("cheer"), e?.offsetWidth, e?.classList.add("cheer");
	}
	for (let e of t) {
		let t = Object.values(Z.live.items).filter((t) => t.block === e && t.kind !== "suggestion" && t.kind !== "note");
		t.length > 1 && t.every((e) => e.status === "done" || e.status === "wontfix") && W(`Every item in ${Z.nameOf(e)} is done.`);
	}
}
function Xo(e) {
	e && (No === null || No === e ? No = e : (No = e, Po = !0, Qo()));
}
function Zo() {
	let e = document.getElementById("search");
	return [...document.querySelectorAll("input, textarea")].some((t) => t.type !== "checkbox" && t.value.trim() && t !== e) || !!document.querySelector(".popover, .solenoid-settings, .map-menu") || !!Z.dnd?.active;
}
function Qo() {
	if (Po) {
		if (Zo()) Fo || (Fo = !0, W("QueueBox was updated. It reloads as soon as your draft is sent.", "info", { action: {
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
function $o() {
	let e = null;
	try {
		e = JSON.parse(sessionStorage.getItem("queuebox.resume") || "null"), sessionStorage.removeItem("queuebox.resume");
	} catch {
		return;
	}
	e && (e.search && Z.setSearch(e.search), e.focusWt && (Z.focusWt = e.focusWt), e.selected && Z.live?.blocks[e.selected] && (Z.selected = e.selected), X());
}
async function es() {
	setInterval(() => {
		Z.view && !Z.replayTs && (Go(), X());
	}, 5e3), setInterval(Qo, 3e3);
	let e = null;
	document.addEventListener("visibilitychange", () => {
		document.hidden ? e = Date.now() : e && Date.now() - e >= 18e4 && Z.showAway(e);
	});
	try {
		let e = await _o({
			onBoard: (e) => Jo(e, Z.events),
			onReset: (e) => Jo(Z.board, e),
			onEvents: (e) => {
				let t = ea(Z.live).length, n = /* @__PURE__ */ new Set();
				for (let t of e) {
					let e = t.type === "block.release" && t.outcome === "landed" && !Z.replayTs && Z.live.blocks[t.block]?.holder ? Z.live.blocks[t.block].holder : null;
					Z.events.push(t), Ho(t), Ni(Z.live, t), e && W(`${V(Z.live, e)} landed ${Z.nameOf(t.block)}.`), t.type === "item.update" && t.status === "done" && Z.live.items[t.item]?.block && n.add(Z.live.items[t.item].block);
				}
				Z.replayTs || Yo(e.some((e) => e.type === "block.unqueue") ? 0 : t, n), Go(), X();
			},
			onWorktrees: (e) => {
				Z.worktrees = e, Go(), X();
			},
			onVersion: Xo,
			onSessions: (e) => {
				Z.sessions = e || {}, X();
			},
			onStatus: (e, t) => {
				if (e === "problem") return W(t, "error");
				Z.connState = e, X();
			}
		});
		Z.source = e, Z.mode = e.mode, Z.connState = e.mode, Jo(e.board, e.events), $o();
	} catch (e) {
		Z.bootError = e.message, Z.connState = "offline", X();
	}
}
function ts(e) {
	let t = Z.events.filter((t) => t.ts >= e), n = (e) => t.filter(e).length, r = n((e) => e.type === "block.release" && e.outcome === "landed"), i = n((e) => e.type === "item.add" && e.item?.kind === "bug"), a = n((e) => e.type === "item.add" && e.item?.kind === "question"), o = n((e) => e.type === "test" && !e.ok), s = 0, c = 0;
	for (let e of t) e.type === "touch" && (s += e.add || 0, c += e.del || 0);
	let l = (e, t, n) => `${e} ${e === 1 ? t : n}`, u = [
		r && l(r, "block landed", "blocks landed"),
		(s || c) && `+${s} −${c} lines`,
		i && l(i, "bug filed", "bugs filed"),
		a && l(a, "question", "questions"),
		o && l(o, "failing test run", "failing test runs")
	].filter(Boolean);
	return `Since ${ta(e)}: ${u.length ? u.join(", ") : "nothing new"}.`;
}
// src/ui/lib/dnd.js
function ns(e) {
	let t = null, n = null, r = null, i = (e) => Math.hypot(e.clientX - t.x, e.clientY - t.y), a = (e) => {
		let n = e.target.closest(".tile, [data-drag-item]");
		n && e.button === 0 && !e.target.closest("input,button,select,textarea") && (t = {
			id: n.dataset.block,
			item: n.dataset.dragItem || "",
			x: e.clientX,
			y: e.clientY,
			el: n,
			touch: e.pointerType !== "mouse",
			armed: e.pointerType === "mouse",
			dragging: !1
		}, t.touch && (t.timer = setTimeout(() => {
			if (t) {
				t.armed = !0, u(e);
				try {
					navigator.vibrate?.(8);
				} catch {}
			}
		}, 340)));
	}, o = (e) => {
		if (t) {
			if (t.dragging) f(e);
			else {
				if (t.touch && !t.armed && i(e) > 9) return _();
				!t.touch && i(e) > 5 && u(e);
			}
		}
	}, s = (e) => {
		t?.dragging && e.preventDefault();
	}, c = (n) => {
		t && (t.dragging ? m(n) : i(n) < 8 && !t.item && t.id && e.select(t.id), _());
	}, l = () => {
		t && _();
	};
	function u(n) {
		if (e.replayTs) return e.toast("You’re looking at the past. Go back to Live to move blocks."), _();
		if (t.item) {
			let r = e.view?.items?.[t.item];
			return !r || ["done", "wontfix"].includes(r.status) ? _() : d(n);
		}
		let r = e.view?.blocks?.[t.id];
		if (!r || t.id.startsWith("_") && !(t.id === "_unmapped" && r.queued)) return _();
		if (r.frozen) return e.toast("That block is frozen. Unfreeze it in its details, then try again."), _();
		d(n);
	}
	function d(e) {
		if (t.dragging = !0, document.getSelection()?.removeAllRanges(), n = t.el.cloneNode(!0), n.classList.add("ghost"), t.item) {
			let e = t.el.getBoundingClientRect();
			t.grab = {
				x: t.x - e.left,
				y: t.y - e.top
			}, n.style.width = `${e.width}px`, n.style.height = `${e.height}px`;
		}
		n.classList.remove("selected", "dim", "match"), n.removeAttribute("tabindex"), document.body.append(n), t.el.classList.add("dragging"), document.body.classList.add("dragging-tile"), f(e);
	}
	function f(e) {
		n.style.left = `${e.clientX - (t.grab?.x || 0)}px`, n.style.top = `${e.clientY - (t.grab?.y || 0)}px`;
		let i = p(e.clientX, e.clientY);
		(i?.el !== r?.el || i?.before !== r?.before) && (r?.el.classList.remove("drop-ok"), r?.slot?.classList.remove("drop-before"), r = i, r?.el.classList.add("drop-ok"), r?.slot?.classList.add("drop-before"));
	}
	function p(e, r) {
		n.hidden = !0;
		let i = document.elementFromPoint(e, r);
		n.hidden = !1;
		let a = i?.closest("[data-drop]");
		if (!a) return null;
		if (a.dataset.drop === "map" && t.el.closest(".map")) {
			let e = i?.closest(".district[data-district]");
			if (e && !e.dataset.district.startsWith("_")) {
				let n = i.closest(".slot[data-slot]"), r = n && n.dataset.slot !== t.id ? n.dataset.slot : null;
				return {
					kind: "map",
					el: e,
					district: e.dataset.district,
					before: r,
					slot: r ? n : null,
					onSelf: n?.dataset.slot === t.id
				};
			}
		}
		return a.dataset.drop === "agent:human" ? null : {
			kind: a.dataset.drop,
			el: a.closest(".win") || a
		};
	}
	function m(n) {
		let r = p(n.clientX, n.clientY);
		if (t.item) return h(r);
		let i = t.id, a = e.view?.blocks?.[i];
		if (r && a) {
			if (r.kind === "map") i === "_unmapped" ? e.act.unqueue(i) : a.holder ? e.act.release(i) : a.queued ? e.act.unqueue(i) : r.district && !r.onSelf && g(i, r.district, r.before);
			else if (r.kind === "queue") (!a.queued || a.holder) && e.act.queue(i);
			else if (r.kind.startsWith("agent:")) {
				let t = r.kind.slice(6);
				t !== "human" && a.holder !== t && e.act.assign(i, t);
			}
		}
	}
	function h(n) {
		let r = e.live?.items?.[t.item];
		n && r && (n.kind.startsWith("agent:") ? e.sendItem(r, n.kind.slice(6), n.el) : n.kind === "queue" && !r.queued && (r.assignee ? e.act.updateItem(r.id, {
			assignee: null,
			status: "open"
		}) : Promise.resolve(!0)).then((t) => {
			t !== !1 && e.act.queueItem(r);
		}));
	}
	function g(t, n, r) {
		let i = e.board.blocks, a = i.find((e) => e.id === t);
		if (!a) return;
		if (a.district === n) {
			let e = i.filter((e) => e.district === n).map((e) => e.id);
			if (r === (e[e.indexOf(t) + 1] || null)) return;
		}
		let o = e.board.districts.find((e) => e.id === n)?.name || n;
		e.boardOp({
			op: "move",
			block: t,
			district: n,
			...r ? { before: r } : {}
		}, a.district === n ? "" : `Moved ${a.name} to ${o}.`);
	}
	function _() {
		t?.timer && clearTimeout(t.timer), t?.el.classList.remove("dragging"), n?.remove(), n = null, r?.el.classList.remove("drop-ok"), r?.slot?.classList.remove("drop-before"), r = null, document.body.classList.remove("dragging-tile"), t = null;
	}
	return document.addEventListener("pointerdown", a), document.addEventListener("pointermove", o), document.addEventListener("touchmove", s, { passive: !1 }), document.addEventListener("pointerup", c), document.addEventListener("pointercancel", l), {
		get active() {
			return !!t?.dragging;
		},
		destroy() {
			_(), document.removeEventListener("pointerdown", a), document.removeEventListener("pointermove", o), document.removeEventListener("touchmove", s), document.removeEventListener("pointerup", c), document.removeEventListener("pointercancel", l);
		}
	};
}
// node_modules/preact/jsx-runtime/dist/jsxRuntime.mjs
var rs = Symbol.for("pv"), is = 0;
Array.isArray;
function Q(t, n, r, i, a, o) {
	n ||= {};
	var s, c, l = n;
	if ("ref" in l && typeof t != "function") for (c in l = {}, n) c == "ref" ? s = n[c] : l[c] = n[c];
	var u = {
		type: t,
		props: l,
		key: r,
		ref: s,
		__k: null,
		__: null,
		__b: 0,
		__e: null,
		__c: null,
		constructor: rs,
		__v: --is,
		__i: -1,
		__u: 0
	};
	return (a || o) && (u.__source = a, u.__self = o), e.vnode && e.vnode(u), u;
}
// src/ui/components/Primitives.jsx
function $({ name: e, cls: t = "" }) {
	return /* @__PURE__ */ Q("svg", {
		class: `ic${t ? ` ${t}` : ""}`,
		viewBox: "0 0 16 16",
		fill: "currentColor",
		"aria-hidden": "true",
		dangerouslySetInnerHTML: { __html: ua[e] || "" }
	});
}
function as({ agent: e }) {
	let t = pa(e);
	return t ? /* @__PURE__ */ Q($, {
		name: t,
		cls: "face"
	}) : /* @__PURE__ */ Q(y, { children: fa(e?.name) });
}
function os({ at: e, watch: t = !1, warn: n = 0, over: r = 0, cls: i = "", now: a = Date.now() }) {
	let o = Number(e) || a, s = a - o;
	return /* @__PURE__ */ Q("span", {
		class: `timer${r && s >= r ? " over" : n && s >= n ? " late" : ""}${i ? ` ${i}` : ""}`,
		"data-since": o,
		"data-watch": t ? "" : void 0,
		"data-warn": n ? Number(n) : void 0,
		"data-over": r ? Number(r) : void 0,
		children: t ? xa(s) : ba(s)
	});
}
function ss({ className: e = "", children: t, ...n }) {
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
function cs() {
	let e = Oo(), t = (e.alertList || []).filter((t) => t.kind !== "question" && !e.isAlertDismissed(t)), n = e.viewNow, r = typeof matchMedia == "function" && matchMedia("(max-width: 860px)").matches ? 2 : 3, i = e.alertsOpen ? t : t.slice(0, r), a = e.away && !e.replayTs ? ts(e.away.since) : "", o = (t) => {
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
						/* @__PURE__ */ Q(os, {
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
var ls = {
	bug: 0,
	question: 1,
	decision: 2,
	task: 3
}, us = {
	all: "All",
	bug: "Bugs",
	task: "Tasks",
	decision: "Your call",
	question: "Questions"
}, ds = {
	dirty: "uncommitted",
	committed: "committed",
	queued: "in merge queue"
};
function fs({ text: e }) {
	return /* @__PURE__ */ Q(y, { children: String(e || "").split(/([/,])/).map((e, t) => e === "/" || e === "," ? /* @__PURE__ */ Q("span", { children: [e, /* @__PURE__ */ Q("wbr", {})] }, t) : /* @__PURE__ */ Q("span", { children: e }, t)) });
}
function ps() {
	let e = Oo(), t = e.selected, n = e.listOpen, r = !!t || n, [i, a] = q("all"), [o, s] = q(""), [c, l] = q("kind"), [u, d] = q(60), [f, p] = q(!1), [m, h] = q(30), [g, _] = q(null), [v, b] = q("queue"), [x, S] = q("bug"), [C, w] = q(""), [T, E] = q("all"), [D, O] = q(() => /* @__PURE__ */ new Set()), [k, A] = q(() => va("queuebox.itemsSeen", 0)), [j, M] = q(0);
	J(() => {
		a("all"), s(""), l("kind"), d(60), p(!1), h(30), _(null), b("queue");
	}, [t]), J(() => {
		document.body.classList.toggle("docked", r), document.body.classList.toggle("inspecting", !!t);
	}, [r, t]), J(() => Ea(Ca.drawer, () => !!(Z.selected || Z.listOpen), () => {
		Z.selected ? Z.select(null) : Z.closeList();
	}), []);
	let N = () => {
		j > k && (A(j), ya("queuebox.itemsSeen", j));
	};
	J(() => {
		n && !t ? M(Date.now()) : j && N();
	}, [n, t]), J(() => {
		let e = () => {
			document.hidden && N();
		};
		return window.addEventListener("pagehide", N), document.addEventListener("visibilitychange", e), () => {
			window.removeEventListener("pagehide", N), document.removeEventListener("visibilitychange", e);
		};
	}, [j, k]);
	let P = e.view, F = e.viewNow, I = P ? Object.values(P.agents).filter((e) => e.id !== "human" && !e.leftAt && Vi(P, e.id, F) !== "stale").sort((e, t) => (Vi(P, e.id, F) === "idle" ? 0 : 1) - (Vi(P, t.id, F) === "idle" ? 0 : 1) || e.name.localeCompare(t.name)) : [];
	return /* @__PURE__ */ Q(y, { children: [/* @__PURE__ */ Q("aside", {
		class: `inspector${r ? " open" : ""}`,
		id: "inspector",
		"aria-label": t ? "Block" : "Items",
		"aria-hidden": String(!r),
		children: P && t ? /* @__PURE__ */ Q(ms, {
			id: t,
			st: P,
			now: F,
			activeAgents: I,
			kindFilter: i,
			setKindFilter: a,
			query: o,
			setQuery: s,
			sortBy: c,
			setSortBy: l,
			itemLimit: u,
			setItemLimit: d,
			doneOpen: f,
			setDoneOpen: p,
			doneLimit: m,
			setDoneLimit: h,
			openItemId: g,
			setOpenItemId: _,
			queueDest: v,
			setQueueDest: b,
			addKind: x,
			setAddKind: S,
			addTitle: C,
			setAddTitle: w
		}) : P && n ? /* @__PURE__ */ Q(gs, {
			st: P,
			now: F,
			allKind: T,
			setAllKind: E,
			allOpen: D,
			setAllOpen: O,
			seenAt: k
		}) : null
	}), /* @__PURE__ */ Q("div", {
		class: `scrim${r ? " on" : ""}`,
		id: "scrim",
		onClick: () => {
			Z.selected ? Z.select(null) : Z.closeList();
		}
	})] });
}
function ms({ id: e, st: t, now: n, activeAgents: r, kindFilter: i, setKindFilter: a, query: o, setQuery: s, sortBy: c, setSortBy: l, itemLimit: u, setItemLimit: d, doneOpen: f, setDoneOpen: p, doneLimit: m, setDoneLimit: h, openItemId: g, setOpenItemId: _, queueDest: v, setQueueDest: b, addKind: x, setAddKind: S, addTitle: C, setAddTitle: w }) {
	let T = Oo(), E = t.blocks[e];
	if (!E) return null;
	let D = Fi(t, e) || {
		name: e,
		paths: [],
		docs: []
	}, O = e === "_unmapped" ? "Unclaimed" : T.board?.districts?.find((e) => e.id === D.district)?.name || D.district || "", k = Object.values(t.items).filter((t) => t.block === e && t.kind !== "suggestion" && t.kind !== "note"), A = k.filter((e) => e.status !== "done" && e.status !== "wontfix"), j = k.filter((e) => e.status === "done" || e.status === "wontfix"), M = [...new Set(A.map((e) => e.kind))], N = o.trim().toLowerCase(), P = (e) => !N || `${e.id} ${e.title} ${e.detail || ""} ${e.ref || ""}`.toLowerCase().includes(N), F = A.filter((e) => (i === "all" || e.kind === i) && P(e)).sort((e, t) => c === "queue" ? +!!t.queued - !!e.queued || (t.createdAt || 0) - (e.createdAt || 0) : c === "newest" ? (t.createdAt || 0) - (e.createdAt || 0) : c === "oldest" ? (e.createdAt || 0) - (t.createdAt || 0) : (ls[e.kind] ?? 9) - (ls[t.kind] ?? 9) || (t.createdAt || 0) - (e.createdAt || 0)), I = F.slice(0, u), ee = j.filter(P).sort((e, t) => {
		let n = e.history?.at(-1)?.ts || e.createdAt || 0;
		return (t.history?.at(-1)?.ts || t.createdAt || 0) - n;
	}), te = ee.slice(0, m), ne = T.wtIndex?.byBlock?.get(e), re = T.replayTs ? null : fo(t, T.worktrees).get(e), ie = Object.keys(E.watchers || {}), ae = Xi(E, n, 27e5), oe = E.intent || E.queued?.note || "", se = oe && !A.some((e) => e.title === oe), ce = !!T.replayTs, le = (E.touches || []).slice(-10).reverse(), ue = (E.history || []).slice(-6).reverse();
	return /* @__PURE__ */ Q(y, { children: [/* @__PURE__ */ Q("div", {
		class: "in-head",
		children: [
			O && /* @__PURE__ */ Q("div", {
				class: "in-district",
				children: O
			}),
			/* @__PURE__ */ Q("div", {
				class: "in-top",
				children: [/* @__PURE__ */ Q("h2", {
					class: "in-name",
					title: D.about || "",
					children: D.name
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
					E.holder ? /* @__PURE__ */ Q("span", {
						class: "holder",
						style: {
							"--hc": U(t, E.holder),
							"--hci": ha(t, E.holder)
						},
						children: [
							/* @__PURE__ */ Q("span", {
								class: "dot",
								children: /* @__PURE__ */ Q(as, { agent: t.agents[E.holder] })
							}),
							V(t, E.holder),
							" ",
							/* @__PURE__ */ Q(os, {
								at: E.since,
								now: n
							})
						]
					}) : E.queued ? /* @__PURE__ */ Q("span", {
						class: "holder",
						children: [
							"Up next",
							E.queued.items?.length ? `, ${E.queued.items.length} ${E.queued.items.length === 1 ? "item" : "items"}` : "",
							" ",
							/* @__PURE__ */ Q(os, {
								at: E.queued.ts,
								now: n
							})
						]
					}) : null,
					E.frozen && /* @__PURE__ */ Q("span", {
						class: "badge",
						children: "Frozen"
					}),
					E.test && /* @__PURE__ */ Q("span", {
						class: `badge ${E.test.ok ? "ok" : "danger"}`,
						title: E.test.summary || "",
						children: E.test.ok ? "Tests pass" : "Tests fail"
					})
				]
			}),
			se && /* @__PURE__ */ Q("p", {
				class: "in-intent",
				children: oe
			}),
			E.frozen?.note && /* @__PURE__ */ Q("p", {
				class: "in-intent",
				children: ["Frozen: ", E.frozen.note]
			}),
			ne?.trees?.length > 0 && /* @__PURE__ */ Q("p", {
				class: "in-intent",
				children: ["Changed in: ", ne.trees.map((e) => e.label).join(", ")]
			}),
			ne?.conflict && /* @__PURE__ */ Q("p", {
				class: "in-intent",
				children: [
					"Conflicts with base (",
					ne.conflict,
					")"
				]
			}),
			ne?.clashes?.length > 0 && /* @__PURE__ */ Q("p", {
				class: "in-intent",
				children: ["Clashes: ", ne.clashes.map((e) => `${e.a} vs ${e.b}`).join("; ")]
			}),
			ie.length > 0 && /* @__PURE__ */ Q("p", {
				class: "in-intent",
				children: ["Watched by ", ie.map((e) => V(t, e)).join(", ")]
			}),
			ae.length > 0 && /* @__PURE__ */ Q("p", {
				class: "in-intent",
				children: ["Passed through: ", ae.map((e) => V(t, e)).join(", ")]
			}),
			e !== "_unmapped" && /* @__PURE__ */ Q("div", {
				class: "in-actions",
				children: [
					/* @__PURE__ */ Q(ss, {
						id: "queue-dest",
						"aria-label": "Destination",
						disabled: ce,
						value: v,
						onChange: (e) => b(e.currentTarget.value),
						children: [
							/* @__PURE__ */ Q("option", {
								value: "queue",
								children: "General Queue"
							}),
							r.filter((e) => e.id !== E.holder).map((e) => /* @__PURE__ */ Q("option", {
								value: e.id,
								children: [
									e.name,
									", ",
									Vi(t, e.id, n)
								]
							}, e.id)),
							E.holder !== "human" && /* @__PURE__ */ Q("option", {
								value: "human",
								children: "Keep Agents Out"
							})
						]
					}),
					/* @__PURE__ */ Q("button", {
						class: "btn sm",
						type: "button",
						disabled: ce,
						onClick: () => {
							v === "queue" ? E.queued && !E.holder ? Z.toast(`${D.name} is already in Up next.`) : Z.act.queue(e) : Z.act.assign(e, v);
						},
						children: "Queue"
					}),
					E.holder && /* @__PURE__ */ Q("button", {
						class: "btn sm",
						type: "button",
						disabled: ce,
						onClick: () => Z.act.release(e),
						children: "Release"
					}),
					E.queued && /* @__PURE__ */ Q("button", {
						class: "btn sm",
						type: "button",
						disabled: ce,
						onClick: () => Z.act.unqueue(e),
						children: "Unqueue"
					}),
					/* @__PURE__ */ Q("button", {
						class: "btn sm",
						type: "button",
						disabled: ce,
						onClick: () => Z.act.freeze(e, !E.frozen),
						children: E.frozen ? "Unfreeze" : "Freeze"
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
						children: A.length
					})] }),
					M.length > 1 && /* @__PURE__ */ Q("div", {
						class: "chips",
						role: "group",
						"aria-label": "Filter by kind",
						children: ["all", ...M].map((e) => /* @__PURE__ */ Q("button", {
							type: "button",
							class: `chip${i === e ? " on" : ""}`,
							"aria-pressed": String(i === e),
							onClick: () => a(e),
							children: us[e] || e
						}, e))
					}),
					A.length + j.length > 12 && /* @__PURE__ */ Q("div", {
						class: "in-find",
						children: [/* @__PURE__ */ Q("input", {
							type: "search",
							class: "field",
							"data-f": "q",
							placeholder: "Filter items",
							"aria-label": "Filter items",
							value: o,
							onInput: (e) => s(e.currentTarget.value)
						}), /* @__PURE__ */ Q(ss, {
							"data-f": "sort",
							"aria-label": "Sort items",
							value: c,
							onChange: (e) => l(e.currentTarget.value),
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
						children: I.map((e) => /* @__PURE__ */ Q(hs, {
							it: e,
							st: t,
							open: g === e.id,
							onToggle: () => _(g === e.id ? null : e.id),
							activeAgents: r,
							replay: ce
						}, e.id))
					}),
					(F.length > u || N) && /* @__PURE__ */ Q("div", {
						class: "in-more",
						children: [/* @__PURE__ */ Q("span", { children: [
							"Showing ",
							I.length.toLocaleString(),
							" of ",
							F.length.toLocaleString()
						] }), F.length > I.length && /* @__PURE__ */ Q("button", {
							class: "btn sm",
							type: "button",
							onClick: () => d((e) => e + 100),
							children: "Show More"
						})]
					}),
					j.length > 0 && /* @__PURE__ */ Q("div", {
						class: "in-done",
						children: [/* @__PURE__ */ Q("button", {
							type: "button",
							class: "in-done-head",
							"aria-expanded": String(f),
							onClick: () => p(!f),
							children: [
								/* @__PURE__ */ Q($, { name: "chev" }),
								/* @__PURE__ */ Q("span", { children: "Done" }),
								/* @__PURE__ */ Q("span", {
									class: "num",
									children: N ? `${ee.length} of ${j.length}` : String(j.length)
								})
							]
						}), f && /* @__PURE__ */ Q(y, { children: [/* @__PURE__ */ Q("ul", {
							class: "items",
							children: te.map((e) => /* @__PURE__ */ Q(hs, {
								it: e,
								st: t,
								open: g === e.id,
								onToggle: () => _(g === e.id ? null : e.id),
								activeAgents: r,
								replay: ce
							}, e.id))
						}), ee.length > te.length && /* @__PURE__ */ Q("div", {
							class: "in-more",
							children: [/* @__PURE__ */ Q("span", { children: [
								"Showing ",
								te.length.toLocaleString(),
								" of ",
								ee.length.toLocaleString()
							] }), /* @__PURE__ */ Q("button", {
								class: "btn sm",
								type: "button",
								onClick: () => h((e) => e + 100),
								children: "Show More"
							})]
						})] })]
					})
				]
			}),
			re && /* @__PURE__ */ Q("div", {
				class: "in-sec in-changes",
				children: [/* @__PURE__ */ Q("h3", { children: [
					"Changes",
					" ",
					/* @__PURE__ */ Q("span", {
						class: "num",
						children: [
							"+",
							re.add,
							" −",
							re.del
						]
					})
				] }), re.agents.map((e, n) => /* @__PURE__ */ Q("div", { children: [/* @__PURE__ */ Q("div", {
					class: "chg-who",
					style: { "--sc": e.agent ? U(t, e.agent) : "var(--text-dim)" },
					children: [
						/* @__PURE__ */ Q("i", { class: `chg-dot ${e.stage}` }),
						/* @__PURE__ */ Q("span", { children: e.agent ? V(t, e.agent) : e.worktree }),
						/* @__PURE__ */ Q("span", {
							class: "num",
							children: ds[e.stage] || e.stage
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
						let t = re.overlap.includes(e);
						return /* @__PURE__ */ Q("li", {
							class: t ? "overlap" : "",
							children: [/* @__PURE__ */ Q("span", { children: Da(e) }), t && /* @__PURE__ */ Q("span", {
								class: "chg-flag",
								children: "overlaps"
							})]
						}, e);
					})
				})] }, e.agent || n))]
			}),
			!ce && /* @__PURE__ */ Q("div", {
				class: "in-sec",
				children: /* @__PURE__ */ Q("form", {
					class: "add-item",
					onSubmit: async (t) => {
						t.preventDefault();
						let n = C.trim();
						n && await Z.act.addItem({
							kind: x,
							title: n,
							block: e
						}) && w("");
					},
					children: [
						/* @__PURE__ */ Q(ss, {
							id: "add-kind",
							"aria-label": "Kind",
							value: x,
							onChange: (e) => S(e.currentTarget.value),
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
							value: C,
							onInput: (e) => w(e.currentTarget.value)
						}),
						/* @__PURE__ */ Q("button", {
							class: "btn sm",
							type: "submit",
							disabled: !C.trim(),
							children: "Add"
						})
					]
				})
			}),
			(le.length > 0 || ue.length > 0) && /* @__PURE__ */ Q("div", {
				class: "in-sec",
				children: [le.length > 0 && /* @__PURE__ */ Q(y, { children: [/* @__PURE__ */ Q("h3", { children: "Activity" }), /* @__PURE__ */ Q("ul", {
					class: "act-list",
					children: le.map((e, n) => /* @__PURE__ */ Q("li", { children: [
						/* @__PURE__ */ Q("time", { children: ta(e.ts) }),
						/* @__PURE__ */ Q("i", { style: { "--fc": U(t, e.agent) } }),
						/* @__PURE__ */ Q("span", {
							class: "t",
							children: [
								V(t, e.agent),
								", ",
								Da(e.file)
							]
						})
					] }, n))
				})] }), ue.length > 0 && /* @__PURE__ */ Q(y, { children: [/* @__PURE__ */ Q("h3", { children: "Reserved by" }), /* @__PURE__ */ Q("ul", {
					class: "act-list",
					children: ue.map((e, n) => /* @__PURE__ */ Q("li", { children: [
						/* @__PURE__ */ Q("time", { children: ta(e.from) }),
						/* @__PURE__ */ Q("i", { style: { "--fc": U(t, e.agent) } }),
						/* @__PURE__ */ Q("span", {
							class: "t",
							children: [
								V(t, e.agent),
								", ",
								ba(e.to - e.from),
								", ",
								e.outcome,
								e.intent ? `: ${e.intent}` : ""
							]
						})
					] }, n))
				})] })]
			}),
			(D.docs?.length > 0 || D.paths?.length > 0 || e === "_unmapped" && t.unmapped?.sample?.length > 0) && /* @__PURE__ */ Q("div", {
				class: "in-sec",
				children: [D.docs?.length > 0 && /* @__PURE__ */ Q(y, { children: [/* @__PURE__ */ Q("h3", { children: "Docs" }), /* @__PURE__ */ Q("ul", {
					class: "paths",
					children: D.docs.map((e) => /* @__PURE__ */ Q("li", { children: /* @__PURE__ */ Q(fs, { text: e }) }, e))
				})] }), (D.paths?.length > 0 || e === "_unmapped" && t.unmapped?.sample?.length > 0) && /* @__PURE__ */ Q(y, { children: [/* @__PURE__ */ Q("h3", { children: "Paths" }), /* @__PURE__ */ Q("ul", {
					class: "paths",
					children: (e === "_unmapped" ? t.unmapped?.sample || [] : D.paths || []).map((e) => /* @__PURE__ */ Q("li", { children: /* @__PURE__ */ Q(fs, { text: e }) }, e))
				})] })]
			})
		]
	})] });
}
function hs({ it: e, st: t, open: n, onToggle: r, activeAgents: i, replay: a }) {
	let [o, s] = q(""), c = e.status === "done" || e.status === "wontfix", l = !c && e.kind !== "question" && !a, u = o || i[0]?.id || "";
	return /* @__PURE__ */ Q("li", {
		class: `item k-${e.kind} s-${e.status}${e.queued ? " queued" : ""}${n ? " open" : ""}`,
		"data-drag-item": c ? void 0 : e.id,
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
				l ? /* @__PURE__ */ Q("button", {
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
					onClick: r,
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
					children: [e.source === "import" ? `From backlog${e.group ? `: ${e.group}` : ""}` : e.by ? `Filed by ${V(t, e.by)}` : "", e.ref ? ` · ${e.ref}` : ""]
				}),
				!c && !a && i.length > 0 && /* @__PURE__ */ Q("div", {
					class: "it-look",
					children: [/* @__PURE__ */ Q(ss, {
						"aria-label": "Agent to look into this",
						value: u,
						onChange: (e) => s(e.currentTarget.value),
						children: i.map((e) => /* @__PURE__ */ Q("option", {
							value: e.id,
							children: e.name
						}, e.id))
					}), /* @__PURE__ */ Q("button", {
						type: "button",
						class: "btn sm",
						onClick: () => {
							u && Z.act.message(u, `Look into ${e.id} (${e.title})${e.block ? ` in ${Z.nameOf(e.block)} (${e.block})` : ""} — read-only investigation, report what you find without editing.`);
						},
						children: "Look Into"
					})]
				}),
				!a && /* @__PURE__ */ Q("div", {
					class: "it-acts",
					children: [c ? /* @__PURE__ */ Q("button", {
						type: "button",
						class: "btn sm",
						onClick: () => Z.act.updateItem(e.id, { status: "open" }, `Reopened ${e.id}.`),
						children: "Reopen"
					}) : /* @__PURE__ */ Q(y, { children: [/* @__PURE__ */ Q("button", {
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
function gs({ st: e, allKind: t, setAllKind: n, allOpen: r, setAllOpen: i, seenAt: a }) {
	let o = Object.values(e.items).filter((e) => e.status !== "done" && e.status !== "wontfix" && e.kind !== "suggestion" && e.kind !== "note").sort((e, t) => (t.createdAt || 0) - (e.createdAt || 0)), s = [...new Set(o.map((e) => e.kind))], c = o.filter((e) => t === "all" || e.kind === t).slice(0, 200), l = (e) => {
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
						children: o.length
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
				children: [s.length >= 2 && /* @__PURE__ */ Q("div", {
					class: "chips",
					role: "group",
					"aria-label": "Filter by kind",
					children: ["all", ...s].map((e) => /* @__PURE__ */ Q("button", {
						type: "button",
						class: `chip${t === e ? " on" : ""}`,
						"aria-pressed": String(t === e),
						onClick: () => n(e),
						children: us[e] || e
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
				children: c.map((t) => {
					let n = r.has(t.id), i = a > 0 && (t.createdAt || 0) > a, o = t.block ? Fi(e, t.block)?.name || t.block : "";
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
								o && /* @__PURE__ */ Q("button", {
									type: "button",
									class: "q-block",
									onClick: () => Z.select(t.block),
									children: o
								}),
								/* @__PURE__ */ Q("button", {
									type: "button",
									class: "it-more",
									"aria-expanded": String(n),
									onClick: () => l(t.id),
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
				children: o.length > 200 ? `Showing newest 200 of ${o.length.toLocaleString()} open items. Open a block for its full list.` : "Click a block name to inspect it, or drag an item onto an agent."
			})
		]
	});
}
// src/ui/components/BlockTile.jsx
var _s = 36e5, vs = /* @__PURE__ */ new Map();
function ys(e, t, n, r, i) {
	let a = e.blocks[t];
	if (!a) return !1;
	if (a.holder || a.queued || a.frozen || i || r === t || a.test && !a.test.ok && n - a.test.ts < 6 * _s) return !0;
	let o = a.touches[a.touches.length - 1];
	if (o && n - o.ts < 18e5) return !0;
	let s = Ji(e, t);
	return s.bug + s.decision + s.question > 0;
}
function bs({ id: e, inTray: t = !1, order: n, onContextMenu: r }) {
	let i = Oo(), a = Y(null), o = i.view, s = i.viewNow, c = o?.blocks?.[e], l = Fi(o, e) || { name: e };
	if (Xa(() => {
		let n = a.current;
		if (!n) return;
		let r = vs.get(e), o = n.getBoundingClientRect();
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
			a.current && vs.set(e, {
				rect: a.current.getBoundingClientRect(),
				inTray: t
			});
		};
	}, [e, t]), !c) return null;
	let u = i.lens, d = i.search, f = Ji(o, e), p = qi(c, s), m = i.wtIndex?.byBlock?.get(e), h = (i.alertList || []).some((t) => (t.kind === "trespass" || t.kind === "frozen") && t.block === e), g = !!(m && (m.conflict || m.clash)), _ = (u === "changes" && !i.replayTs ? fo(o, i.worktrees) : null)?.get(e) || null, v = Object.keys(c.watchers || {}), b = Yi(c, s, _s), x = u === "heat" ? Xi(c, s, 27e5).slice(0, 4) : [], S = c.touches[c.touches.length - 1], C = !!(S && s - S.ts < 18e4 && S.agent && Vi(o, S.agent, s) === "working"), w = i.focusWt ? i.wtIndex?.byTree?.get(i.focusWt) : null, T = i.focusWt ? i.worktrees?.list.find((e) => e.name === i.focusWt) : null, E = 0, D = "";
	if (u === "heat" && b && (E = p >= 2 ? 36 : p >= .8 ? 26 : p > .15 ? 16 : 0, D = U(o, b)), w?.has(e) && T?.agents?.length) {
		let t = co(o, T, e);
		D = t.length === 1 ? U(o, t[0]) : "var(--text-dim)", E = 26;
	}
	let O = d ? d.matches.has(e) : !1, k = !w || w.has(e), A = !!d && !O || !k, j = !!d && O && d.exact, M = [
		"tile",
		E > 0 && "tinted",
		c.frozen && "frozen",
		(h || g) && "conflict",
		i.selected === e && "selected",
		A && "dim",
		j && "match",
		u === "changes" && !_ && "unchanged"
	].filter(Boolean).join(" "), N = {
		"--feet": String(x.length),
		"--tc": b && u === "heat" ? U(o, b) : "var(--text-muted)",
		"--lv": `${Math.round(E)}%`,
		"--lc": D || "var(--surface)",
		...n === void 0 ? {} : { order: n }
	};
	return /* @__PURE__ */ Q("div", {
		ref: a,
		class: M,
		"data-block": e,
		tabIndex: 0,
		role: "button",
		title: l.name,
		style: N,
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
				children: l.name
			}),
			/* @__PURE__ */ Q("div", {
				class: "tile-badges",
				children: [
					h && /* @__PURE__ */ Q("span", {
						class: "badge danger",
						title: "Edited by an agent that hasn't reserved it",
						children: /* @__PURE__ */ Q($, { name: "conflict" })
					}),
					g ? /* @__PURE__ */ Q("span", {
						class: "badge danger",
						title: "Will conflict at merge",
						children: [/* @__PURE__ */ Q($, { name: "branch" }), m.trees.length]
					}) : m && m.trees.length >= 2 ? /* @__PURE__ */ Q("span", {
						class: "badge",
						title: "Changed in several worktrees",
						children: [/* @__PURE__ */ Q($, { name: "branch" }), m.trees.length]
					}) : null,
					c.test && !c.test.ok && s - c.test.ts < 6 * _s && /* @__PURE__ */ Q("span", {
						class: "badge danger",
						title: "Tests fail",
						children: /* @__PURE__ */ Q($, { name: "cross" })
					}),
					f.bug > 0 && /* @__PURE__ */ Q("span", {
						class: "badge danger",
						title: "Open bugs",
						children: [/* @__PURE__ */ Q($, { name: "bug" }), f.bug]
					}),
					f.decision + f.question > 0 && /* @__PURE__ */ Q("span", {
						class: "badge you",
						title: "Your call",
						children: [/* @__PURE__ */ Q($, { name: "decision" }), f.decision + f.question]
					}),
					f.task > 0 && /* @__PURE__ */ Q("span", {
						class: "badge",
						title: "Open tasks",
						children: [/* @__PURE__ */ Q($, { name: "task" }), f.task]
					}),
					c.frozen && /* @__PURE__ */ Q("span", {
						class: "badge",
						title: "Frozen",
						children: /* @__PURE__ */ Q($, { name: "lock" })
					}),
					v.length > 0 && /* @__PURE__ */ Q("span", {
						class: "badge",
						title: "Watched",
						children: [/* @__PURE__ */ Q($, { name: "eye" }), v.length]
					}),
					_ && /* @__PURE__ */ Q(y, { children: [/* @__PURE__ */ Q("span", {
						class: "badge chg-total",
						children: [
							"+",
							_.add,
							" −",
							_.del
						]
					}), _.overlap.length > 0 && /* @__PURE__ */ Q("span", {
						class: "badge danger",
						children: [
							_.overlap.length,
							" ",
							_.overlap.length === 1 ? "file overlaps" : "files overlap"
						]
					})] }),
					t && c.holder && /* @__PURE__ */ Q(os, {
						at: c.since,
						warn: 2 * _s,
						cls: "badge",
						now: s
					}),
					t && !c.holder && c.queued && /* @__PURE__ */ Q(os, {
						at: c.queued.ts,
						cls: "badge",
						now: s
					})
				]
			}),
			/* @__PURE__ */ Q("div", {
				class: "feet",
				children: x.map((e) => /* @__PURE__ */ Q("i", {
					style: {
						"--fc": U(o, e),
						"--fci": ha(o, e)
					},
					title: "Passed through",
					children: /* @__PURE__ */ Q(as, { agent: o.agents[e] })
				}, e))
			}),
			/* @__PURE__ */ Q("span", {
				class: "pulse",
				hidden: !C
			}),
			u === "changes" && _ && /* @__PURE__ */ Q("div", {
				class: `chg-bar${_.overlap.length ? " overlap" : ""}`,
				"aria-hidden": "true",
				children: _.agents.map((e, t) => /* @__PURE__ */ Q("i", {
					class: `seg ${e.stage}`,
					style: {
						flexGrow: Math.max(1, e.add + e.del),
						"--sc": e.agent ? U(o, e.agent) : "var(--text-dim)"
					}
				}, e.agent || t))
			})
		]
	});
}
function xs({ id: e }) {
	let t = Oo(), n = t.view, r = t.viewNow, i = n?.blocks?.[e], a = Fi(n, e) || { name: e };
	if (!i) return null;
	let o = !!(i.holder || i.queued?.whole), s = i.holder ? n.agents[i.holder] : null, c = i.holder ? Li(n, i.holder, r) : !1, l = [
		"socket",
		i.holder ? "held" : o ? "queued" : "",
		c && "stale",
		t.selected === e && "selected"
	].filter(Boolean).join(" "), u = i.holder ? {
		"--sc": U(n, i.holder),
		"--sci": ha(n, i.holder)
	} : void 0;
	return /* @__PURE__ */ Q("div", {
		class: l,
		"data-socket": e,
		hidden: !o,
		title: i.holder ? "Reserved" : "Up next",
		style: u,
		onClick: () => t.select(e),
		children: [/* @__PURE__ */ Q("div", {
			class: "sk-name",
			children: a.name
		}), /* @__PURE__ */ Q("div", {
			class: "sk-foot",
			children: [/* @__PURE__ */ Q("span", {
				class: "sk-who",
				children: i.holder ? /* @__PURE__ */ Q(y, { children: [/* @__PURE__ */ Q("span", {
					class: "dot",
					children: /* @__PURE__ */ Q(as, { agent: s })
				}), /* @__PURE__ */ Q("span", {
					class: "sk-agent",
					children: s?.name || ""
				})] }) : /* @__PURE__ */ Q("span", {
					class: "sk-agent",
					children: "Next"
				})
			}), /* @__PURE__ */ Q("span", {
				class: "sk-time",
				children: i.holder ? /* @__PURE__ */ Q(os, {
					at: i.since,
					warn: 2 * _s,
					now: r
				}) : i.queued ? /* @__PURE__ */ Q(os, {
					at: i.queued.ts,
					now: r
				}) : null
			})]
		})]
	});
}
// src/ui/components/Popover.jsx
var Ss = /* @__PURE__ */ new Map(), Cs = {
	kind: "bug",
	title: "",
	detail: "",
	block: ""
}, ws = {
	bug: "Bug",
	task: "Task",
	decision: "Your call",
	question: "Question",
	note: "Note",
	suggestion: "Suggestion"
};
function Ts(e, t) {
	let n = t.block ? Fi(e, t.block)?.name || t.block : "", r = [
		`${ws[t.kind] || t.kind}, ${t.status}`,
		n ? `in ${n}` : "in no block",
		t.assignee ? `${V(e, t.assignee)} has it` : t.queued ? "in the General Queue" : "",
		t.source === "import" ? `from the backlog${t.group ? `: ${t.group}` : ""}` : t.by ? `filed by ${V(e, t.by)}` : ""
	].filter(Boolean), i = (t.history || []).slice(-5).reverse().map((t) => `<li><span class="pop-meta">${H(ta(t.ts))}</span> ${H(V(e, t.by))}: ${H(t.status)}${t.note ? `, ${H(t.note)}` : ""}</li>`);
	return [
		`<p class="pop-text pop-title">${H(t.title)}</p>`,
		`<p class="pop-meta">${r.map(H).join(" · ")}</p>`,
		t.detail ? `<p class="pop-text">${H(t.detail)}</p>` : "",
		t.answer ? `<p class="pop-label">Answer</p><p class="pop-text">${H(t.answer)}</p>` : "",
		t.ref ? `<p class="pop-meta">${H(t.ref)}</p>` : "",
		i.length ? `<p class="pop-label">Lately</p><ul class="pop-list">${i.join("")}</ul>` : ""
	].join("");
}
var Es = "2.0.0", Ds = "https://github.com/bubba8587/QueueBox", Os = [
	["The map", "Every block of the repository, grouped in districts. A reserved block shows whose it is; its badges count open bugs and tasks, failing tests and conflicts. Right-click a tile or a district for Details, Split or Dissolve; drag a district by its name to place it."],
	["Needs you", "What waits on you: a question to answer, a permission an agent asked for in its terminal, a suggestion to apply, a branch ready to merge. Each row has its own button."],
	["Up next", "The queue. The next free agent takes the top; under each item, who the board would hand it to and why. Start an agent here launches one to take it."],
	["Agent windows", "One per agent: its state, what it is doing this second, Now (what it is on) and Lined up (what it was given). Read opens what it said last, Wake hands an idle agent its work, Message writes to it."],
	["Items", "Every open bug, task and question, across blocks. A block’s details list its own, with a filter and Done."],
	["The timeline", "Who held which block when. Scrub it to replay the board at any moment; Live comes back."]
], ks = [
	"Drag a tile into an agent’s window to give it the block, or into Up next to queue it.",
	"Send an item on from its row: pick where it goes (the General Queue, or one agent) and press Queue.",
	"Escape backs out one step: the menu, the popover, the drawer, the search."
], As = [
	["?", "This help"],
	["/", "Find a block or a file path"],
	["N", "File a new item"],
	["T", "Tidy the map"],
	["Ctrl+,", "Settings"],
	["Shift+F10", "A tile’s menu, from the keyboard"],
	["Esc", "Back out one step"]
];
function js(e) {
	let t = [
		"<p class=\"pop-text\">QueueBox is a live map of who is working where in this repository: agents reserve blocks, you see the whole team at once and direct the work.</p>",
		...Os.map(([e, t]) => `<p class="pop-text"><b>${H(e)}.</b> ${H(t)}</p>`),
		`<p class="pop-meta">What you can do</p>${ks.map((e) => `<p class="pop-text">${H(e)}</p>`).join("")}`,
		`<p class="pop-meta">Keys</p><p class="pop-text">${As.map(([e, t]) => `<kbd>${H(e)}</kbd> ${H(t)}`).join("<br>")}</p>`,
		`<p class="pop-meta">More</p><p class="pop-text">In the terminal, <code>qb help</code> lists every command and <code>qb doctor</code> checks the setup. The <a href="${Ds}#readme" target="_blank" rel="noopener">README</a> says how it works; questions and bugs go to <a href="${Ds}/issues" target="_blank" rel="noopener">its issues</a>.</p>`,
		`<p class="pop-meta">About</p><p class="pop-text">QueueBox ${H(Es)}, an alpha, under the MIT licence. <a href="${Ds}" target="_blank" rel="noopener">${H(Ds.replace("https://", ""))}</a>. The font is Allo by Josh Puckett (SIL OFL 1.1).</p>`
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
function Ms() {
	let e = Oo().popover, t = Y(null), n = Y(null), [r, i] = q(""), [a, o] = q(!1);
	J(() => {
		e && (i(Ss.get(e.key) ?? e.value ?? ""), o(!1));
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
	if (Xa(() => {
		if (e) return s(), e.field && n.current?.focus(), window.addEventListener("resize", s), () => window.removeEventListener("resize", s);
	}, [e]), J(() => {
		if (!e) return;
		let n = (n) => {
			t.current?.contains(n.target) || (e.trackedKey ? document.querySelector(`[data-pop="${CSS.escape(e.trackedKey)}"]`) : e.anchor)?.contains?.(n.target) || Z.closePopover(!1);
		};
		document.addEventListener("pointerdown", n, !0);
		let r = Ea(Ca.popover, () => !!Z.popover, () => Z.closePopover(!0));
		return () => {
			document.removeEventListener("pointerdown", n, !0), r();
		};
	}, [e]), !e) return null;
	let c = async (t, n) => {
		if (!a) {
			o(!0);
			try {
				let i = n === void 0 ? r : n;
				await t.run(i) !== !1 && (Ss.delete(e.key), Z.closePopover(!0));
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
								i(t), Ss.set(e.key, t), e.actions?.[0] && c(e.actions[0], t);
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
							i(n), Ss.set(e.key, n);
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
function Ns(e, t) {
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
function Ps() {
	let e = Oo(), t = e.newItemAnchor, n = Y(null), r = Y(null), [i, a] = q(Cs.kind), [o, s] = q(Cs.title), [c, l] = q(Cs.detail), [u, d] = q(Cs.block), [f, p] = q(!1);
	if (J(() => {
		if (!t) return;
		let n = e.selected && e.selected !== "_unmapped" && !e.selected.startsWith("_") ? e.selected : Cs.block || e.board?.blocks?.find((e) => !e.id.startsWith("_"))?.id || "";
		a(Cs.kind), s(Cs.title), l(Cs.detail), d(n), p(!!e.selected && !e.selected.startsWith("_"));
	}, [t]), Xa(() => {
		if (!t || !n.current) return;
		let e = n.current, i = t.getBoundingClientRect(), a = e.offsetWidth || 340, o = Math.max(8, Math.min(innerWidth - a - 8, i.right - a));
		e.style.left = `${Math.round(o)}px`, e.style.top = `${Math.round(i.bottom + 6)}px`, r.current?.focus();
	}, [t]), J(() => {
		if (!t) return;
		let e = (e) => {
			n.current?.contains(e.target) || t.contains?.(e.target) || Z.closeNewItem(!1);
		};
		document.addEventListener("pointerdown", e, !0);
		let r = Ea(Ca.popover, () => !!Z.newItemAnchor, () => Z.closeNewItem(!0));
		return () => {
			document.removeEventListener("pointerdown", e, !0), r();
		};
	}, [t]), !t || !e.board) return null;
	let m = (e.board.blocks || []).filter((e) => !e.id.startsWith("_")), h = async (e) => {
		e?.preventDefault();
		let t = o.trim();
		t && await Z.act.addItem({
			kind: i,
			title: t,
			...c.trim() ? { detail: c.trim() } : {},
			...u ? { block: u } : {}
		}) && (Cs.title = "", Cs.detail = "", s(""), l(""), Z.closeNewItem(!0));
	};
	return /* @__PURE__ */ Q("form", {
		ref: n,
		class: "popover new-item",
		role: "dialog",
		"aria-modal": "false",
		"aria-label": "New Item",
		style: {
			position: "fixed",
			zIndex: 60
		},
		onSubmit: h,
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
						children: [/* @__PURE__ */ Q(ss, {
							"aria-label": "Kind",
							value: i,
							onChange: (e) => {
								let t = e.currentTarget.value;
								a(t), Cs.kind = t;
							},
							children: [/* @__PURE__ */ Q("option", {
								value: "bug",
								children: "Bug"
							}), /* @__PURE__ */ Q("option", {
								value: "task",
								children: "Task"
							})]
						}), /* @__PURE__ */ Q(ss, {
							"aria-label": "Block",
							value: u,
							onChange: (e) => {
								let t = e.currentTarget.value;
								d(t), Cs.block = t, p(!0);
							},
							children: [/* @__PURE__ */ Q("option", {
								value: "",
								children: "No block yet"
							}), m.map((e) => /* @__PURE__ */ Q("option", {
								value: e.id,
								children: e.name
							}, e.id))]
						})]
					}),
					/* @__PURE__ */ Q("input", {
						ref: r,
						class: "field",
						type: "text",
						placeholder: "What needs fixing or doing?",
						"aria-label": "Title",
						value: o,
						onInput: (t) => {
							let n = t.currentTarget.value;
							if (s(n), Cs.title = n, !f) {
								let t = Ns(e.board, n);
								t && (d(t), Cs.block = t);
							}
						}
					}),
					/* @__PURE__ */ Q("textarea", {
						class: "field",
						rows: 3,
						placeholder: "Details (optional)",
						"aria-label": "Details",
						value: c,
						onInput: (e) => {
							let t = e.currentTarget.value;
							l(t), Cs.detail = t;
						},
						onKeyDown: (e) => {
							e.key === "Enter" && (e.ctrlKey || e.metaKey) && (e.preventDefault(), h());
						}
					})
				]
			}),
			/* @__PURE__ */ Q("div", {
				class: "pop-foot",
				children: [/* @__PURE__ */ Q("button", {
					class: "btn sm confirm",
					type: "submit",
					disabled: !o.trim(),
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
var Fs = 6500;
function Is({ inMap: e = !0 }) {
	let [t, n] = q([]), r = Y(/* @__PURE__ */ new Map()), i = (e) => {
		clearTimeout(r.current.get(e)), r.current.delete(e), n((t) => t.map((t) => t.id === e ? {
			...t,
			out: !0
		} : t)), setTimeout(() => {
			n((t) => t.filter((t) => t.id !== e));
		}, 300);
	}, a = (e) => {
		clearTimeout(r.current.get(e)), r.current.set(e, setTimeout(() => i(e), Fs));
	};
	return J(() => (ja((e) => (n((t) => [...t, {
		...e,
		out: !1
	}]), a(e.id), () => i(e.id))), () => {
		ja(null);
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
var Ls = {
	vscode: ["VS Code", "vscode://file"],
	cursor: ["Cursor", "cursor://file"],
	zed: ["Zed", "zed://file"]
}, Rs = {
	ok: "dot-ok",
	info: "dot-ok",
	warn: "dot-warn",
	danger: "dot-danger"
};
function zs() {
	let e = Oo(), [t, n] = q(() => va("queuebox.editor", "vscode")), r = e.worktrees, i = e.view, a = e.viewNow;
	if (!r || r.list.length < 2 || !i) return /* @__PURE__ */ Q("div", {
		class: "wt-bar",
		id: "wt-bar",
		hidden: !0
	});
	let o = e.mergeRows || [], s = new Map(o.map((e) => [e.entry.worktree, e])), c = o.filter((e) => e.entry.status === "ready").map((e) => e.entry.worktree), l = new Set((r.clashes || []).flatMap((e) => [e.a, e.b])), u = r.list.find((t) => t.name === e.focusWt) || null, d = Object.hasOwn(Ls, t) ? t : Object.keys(Ls)[0];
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
					"--ac": U(i, n[0]),
					"--aci": ha(i, n[0])
				} : void 0, o = [t.ahead ? `↑${t.ahead}` : "", t.behind ? `↓${t.behind}` : ""].filter(Boolean).join(" "), s = c.indexOf(t.name), u = t.conflicts?.length ? `Conflicts with ${r.base}` : l.has(t.name) ? "Conflicts with another branch" : "", d = so(i, t);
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
								"--ac": U(i, e),
								"--aci": ha(i, e)
							},
							children: /* @__PURE__ */ Q(as, { agent: i.agents[e] })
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
						onClick: () => Ma(u.path, "Copied the path."),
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
						children: /* @__PURE__ */ Q(os, {
							at: u.lastCommit.ts,
							now: a
						})
					}),
					/* @__PURE__ */ Q("span", { class: "spacer" }),
					!u.main && (i ? /* @__PURE__ */ Q(y, { children: [/* @__PURE__ */ Q("span", {
						class: "wt-verdict",
						children: [/* @__PURE__ */ Q("i", { class: Rs[t.level] }), t.verdict]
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
						onClick: () => Ma(`cd "${u.path}"`, "Copied the cd command."),
						children: [/* @__PURE__ */ Q($, { name: "copy" }), "cd"]
					}),
					/* @__PURE__ */ Q("span", {
						class: "wt-open",
						children: [/* @__PURE__ */ Q(ss, {
							id: "wt-editor",
							"aria-label": "Editor",
							value: d,
							onChange: (e) => {
								let t = e.currentTarget.value;
								n(t), ya("queuebox.editor", t);
							},
							children: Object.entries(Ls).map(([e, [t]]) => /* @__PURE__ */ Q("option", {
								value: e,
								children: t
							}, e))
						}), /* @__PURE__ */ Q("a", {
							class: "btn",
							href: `${Ls[d][1]}${encodeURI(u.path)}`,
							children: "Open"
						})]
					})
				]
			});
		})()]
	});
}
function Bs() {
	let e = Oo(), t = Y(null), n = Y(!1), r = Y(null), [i, a] = q(null), o = e.worktrees, s = e.view, c = e.viewNow, l = e.mergeRows || [];
	if (!o || !s || !l.length) return /* @__PURE__ */ Q("div", {
		class: "merge-host",
		hidden: !0
	});
	let u = l.filter((e) => e.entry.status === "ready"), d = u.map((e) => e.entry.worktree), f = (r, i) => {
		if (i.key !== "ArrowUp" && i.key !== "ArrowDown" || (i.preventDefault(), n.current)) return;
		let a = d.indexOf(r), o = i.key === "ArrowUp" ? a - 1 : a + 1;
		o < 0 || o >= d.length || (n.current = !0, e.act.mergeMove(r, o).finally(() => {
			n.current = !1, t.current?.querySelector(`.mq-grip[data-name="${CSS.escape(r)}"]`)?.focus();
		}));
	};
	return /* @__PURE__ */ Q("div", {
		class: "merge-host",
		ref: t,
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
						children: o.base
					})
				]
			}), /* @__PURE__ */ Q("ol", {
				class: "mq-list",
				children: l.map((t) => {
					let n = t.entry.status === "ready", o = u.indexOf(t), l = t.entry.agent && s.agents[t.entry.agent] ? t.entry.agent : t.wt?.agents?.length === 1 ? t.wt.agents[0] : null, p = l && l !== "human" ? {
						"--ac": U(s, l),
						"--aci": ha(s, l)
					} : void 0, m = t.checks.map((e) => `${e.text}${e.files ? `: ${e.files.slice(0, 4).join(", ")}${e.files.length > 4 ? ", …" : ""}` : ""}`).join("\n"), h = n && u.length > 1, g = i?.name === t.entry.worktree ? i.pos === "bottom" ? " over-bottom" : " over-top" : "", _ = t.entry.worktree;
					return /* @__PURE__ */ Q("li", {
						class: `mq-row lvl-${n ? t.level : "done"}${e.focusWt === _ ? " focus" : ""}${g}`,
						"data-mq": _,
						draggable: h || void 0,
						style: p,
						onClick: (t) => {
							t.target.closest("button, .mq-grip") || e.focus(_);
						},
						onDragStart: (e) => {
							h && (r.current = _, e.dataTransfer.effectAllowed = "move", e.dataTransfer.setData("text/plain", _));
						},
						onDragOver: (e) => {
							if (!r.current || !h) return;
							if (e.preventDefault(), r.current === _) {
								a(null);
								return;
							}
							let t = e.currentTarget.getBoundingClientRect(), n = e.clientY > t.top + t.height / 2 ? "bottom" : "top";
							a({
								name: _,
								pos: n
							});
						},
						onDrop: (t) => {
							if (!r.current || !h) return;
							t.preventDefault();
							let n = r.current, o = d.filter((e) => e !== n).indexOf(_);
							i?.name === _ && i.pos === "bottom" && o++, a(null), r.current = null, _ !== n && o >= 0 && e.act.mergeMove(n, o);
						},
						onDragEnd: () => {
							r.current = null, a(null);
						},
						children: [
							h ? /* @__PURE__ */ Q("button", {
								class: "mq-grip",
								type: "button",
								"data-name": _,
								"aria-label": `Reorder ${t.label}`,
								title: "Drag, or use the arrow keys",
								onKeyDown: (e) => f(_, e),
								children: /* @__PURE__ */ Q($, { name: "grip" })
							}) : /* @__PURE__ */ Q("span", {}),
							/* @__PURE__ */ Q("span", {
								class: "mq-pos",
								children: n ? o + 1 : /* @__PURE__ */ Q($, { name: "check" })
							}),
							/* @__PURE__ */ Q("span", {
								class: "disc",
								children: fa(t.label)
							}),
							/* @__PURE__ */ Q("span", {
								class: "mq-name",
								title: t.entry.branch || _,
								children: t.label
							}),
							/* @__PURE__ */ Q("span", {
								class: "mq-verdict",
								children: n ? /* @__PURE__ */ Q(y, { children: [/* @__PURE__ */ Q("i", { class: Rs[t.level] }), /* @__PURE__ */ Q("span", { children: t.verdict })] }) : /* @__PURE__ */ Q("span", { children: ["Merged ", /* @__PURE__ */ Q(os, {
									at: t.entry.landedAt,
									now: c
								})] })
							}),
							!n || e.replayTs ? /* @__PURE__ */ Q("span", {}) : t.level === "danger" ? /* @__PURE__ */ Q("button", {
								class: "btn sm",
								type: "button",
								"data-mq-act": "fix",
								onClick: () => e.act.askFix(_),
								children: "Ask To Fix"
							}) : t.checks.some((e) => e.action === "rebase") ? /* @__PURE__ */ Q("button", {
								class: "btn sm",
								type: "button",
								"data-mq-act": "rebase",
								onClick: () => e.act.askRebase(_),
								children: "Rebase"
							}) : o === 0 && t.level === "ok" ? /* @__PURE__ */ Q("button", {
								class: "btn sm confirm",
								type: "button",
								"data-mq-act": "merge",
								title: "Copy the merge command",
								onClick: () => e.act.copyMerge(_),
								children: "Merge"
							}) : /* @__PURE__ */ Q("span", {}),
							n && m && /* @__PURE__ */ Q("div", {
								class: "mq-why",
								children: m
							})
						]
					}, _);
				})
			})]
		})
	});
}
// src/ui/components/MapCanvas.jsx
var Vs = .2, Hs = 2.5, Us = .1, Ws = 1.4, Gs = 12, Ks = 36e5, qs = ".wt-bar, .map-ctrl, .map-mini, .district-label, button, input, select, textarea, a, [contenteditable]", Js = (e) => Number.isFinite(e) ? Math.max(Vs, Math.min(Hs, e)) : 1, Ys = (e) => Js(Math.round(Js(e) / Us + 1e-9) * Us), Xs = () => typeof matchMedia == "function" && matchMedia("(max-width: 860px)").matches;
function Zs(e) {
	let t = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaMode === 2 ? e.deltaY * 400 : e.deltaY;
	return Math.max(-.24, Math.min(.24, -t * .0028));
}
function Qs(e, t = Gs) {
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
function $s(e) {
	if (!e) return {
		list: [],
		roots: []
	};
	let t = [...e.districts || []];
	!t.some((e) => e.id === "_unmapped") && e.blocks?.some((e) => e.id === "_unmapped") && t.push({
		id: "_unmapped",
		name: "Unmapped files"
	});
	let n = /* @__PURE__ */ new Map(), r = t.map((e) => {
		let t = {
			...e,
			own: [],
			blocks: [],
			kids: [],
			up: null,
			depth: 0
		};
		return n.set(e.id, t), t;
	});
	for (let e of r) e.parent && n.has(e.parent) && (e.up = n.get(e.parent), e.up.kids.push(e));
	for (let e of r) for (let t = e.up; t; t = t.up) e.depth++;
	for (let t of e.blocks || []) {
		let e = n.get(t.district) || n.get("_unmapped") || r[0];
		if (e) {
			e.own.push(t.id);
			for (let n = e; n; n = n.up) n.blocks.push(t.id);
		}
	}
	return {
		list: r,
		roots: r.filter((e) => !e.up),
		byId: n
	};
}
function ec({ onRegisterTileMenu: e }) {
	let t = Oo(), n = Y(null), r = Y(null), i = Y(null), a = Y(null), [o, s] = q(() => new Set(va("queuebox.collapsed", []))), [c, l] = q(null), [u, d] = q(0), f = Y(va("queuebox.pan", {})), p = Y({
		x: Number(f.current.x) || 0,
		y: Number(f.current.y) || 0,
		zoom: Number.isFinite(Number(f.current.zoom)) ? Js(Number(f.current.zoom)) : NaN,
		fitted: f.current.fitted !== !1,
		rawZoom: NaN,
		lastZoom: NaN
	}), m = Y(null), h = Y(null), g = Y([]), _ = Y([]), v = Y({
		scale: 1,
		ox: 0,
		oy: 0
	}), y = Y(""), b = Y(0), x = t.view, S = t.viewNow, C = t.board, { list: w, roots: T } = $s(C), E = /* @__PURE__ */ new Map();
	if (x) for (let e of C?.blocks || []) {
		let n = x.blocks[e.id], r = !!(n?.holder || n?.queued?.whole), i = t.wtIndex?.byBlock?.get(e.id);
		E.set(e.id, !!t.activeOnly && !ys(x, e.id, S, t.selected, i) && !r);
	}
	let D = (e) => {
		s((t) => {
			let n = new Set(t);
			return n.has(e) ? n.delete(e) : n.add(e), ya("queuebox.collapsed", [...n]), y.current = "", n;
		});
	}, O = (e) => e ? JSON.parse(JSON.stringify(e)) : null, k = () => m.current || C?.layout?.districts || null, A = (e) => {
		g.current.push(e), g.current.length > 20 && g.current.shift(), _.current.length = 0;
	}, j = async (e, t) => (m.current = null, await Z.boardOp({
		op: "layout",
		districts: e
	}) ? (y.current = "", d((e) => e + 1), t && W(t), !0) : !1), M = async () => {
		if (!g.current.length) return;
		let e = g.current.pop();
		_.current.push(O(k())), await j(e, "Undone.") || _.current.pop();
	}, N = async () => {
		if (!_.current.length) return;
		let e = _.current.pop();
		g.current.push(O(k())), await j(e, "Redone.") || g.current.pop();
	}, P = async () => {
		let e = O(k());
		!e || !Object.keys(e).length ? ae() : (A(e), await j(null) && (ae(), W("Tidied the map.", "info", { action: {
			label: "Undo",
			run: () => M()
		} })));
	}, F = () => {
		let e = p.current;
		ya("queuebox.pan", {
			x: Math.round(e.x),
			y: Math.round(e.y),
			zoom: e.zoom,
			fitted: e.fitted
		});
	}, I = () => {
		let e = i.current, t = n.current, a = r.current, o = p.current;
		if (!e || !t || !a || Xs() || !Number.isFinite(o.zoom) || o.zoom <= 0) {
			e && (e.hidden = !0);
			return;
		}
		let s = a.getBoundingClientRect(), c = [...a.querySelectorAll(".district:not([hidden])")].filter((e) => e.offsetParent);
		if (!c.length) {
			e.hidden = !0;
			return;
		}
		let l = (e) => {
			let t = e.getBoundingClientRect();
			return {
				x: (t.left - s.left) / o.zoom,
				y: (t.top - s.top) / o.zoom,
				w: t.width / o.zoom,
				h: t.height / o.zoom
			};
		}, u = c.map((e) => ({
			el: e,
			id: e.dataset.district,
			...l(e)
		})), d = 12 * ga(), f = Math.max(...u.map((e) => e.x + e.w)) + d, m = Math.max(...u.map((e) => e.y + e.h)) + d, h = t.querySelector(".wt-bar:not([hidden])")?.offsetHeight || 0, g = t.clientWidth, _ = t.clientHeight - h, y = o.x >= -1 && o.y >= -1 && o.x + f * o.zoom <= g + 1 && o.y + m * o.zoom <= _ + 1;
		if (e.hidden = y, y) return;
		let b = {
			x: -o.x / o.zoom,
			y: -o.y / o.zoom,
			w: g / o.zoom,
			h: _ / o.zoom
		}, x = Math.min(0, b.x), S = Math.min(0, b.y), C = Math.max(f, b.x + b.w), w = Math.max(m, b.y + b.h), T = 168 * ga(), E = 104 * ga(), D = Math.min(T / (C - x), E / (w - S)), O = (T - (C - x) * D) / 2 - x * D, k = (E - (w - S) * D) / 2 - S * D;
		v.current = {
			scale: D,
			ox: O,
			oy: k
		}, e.style.width = `${Math.round(T)}px`, e.style.height = `${Math.round(E)}px`;
		let A = (e) => `left:${(O + e.x * D).toFixed(1)}px;top:${(k + e.y * D).toFixed(1)}px;width:${Math.max(1, e.w * D).toFixed(1)}px;height:${Math.max(1, e.h * D).toFixed(1)}px`, j = [];
		for (let e of u) if (j.push(`<i class="mm-d" style="${A(e)}"></i>`), !e.el.classList.contains("collapsed")) for (let t of e.el.querySelectorAll(":scope > .district-grid > .slot:not([hidden])")) {
			if (!t.offsetParent) continue;
			let e = t.dataset.slot, n = Z.view?.blocks?.[e]?.holder, r = n ? U(Z.view, n) : "";
			j.push(`<i class="mm-t${n ? " held" : ""}" style="${A(l(t))}${r ? `;--mc:${r}` : ""}"></i>`);
		}
		j.push(`<div class="mm-view" style="left:${O + b.x * D}px;top:${k + b.y * D}px;width:${b.w * D}px;height:${b.h * D}px"></div>`), e.innerHTML = j.join("");
	}, ee = () => {
		let e = r.current, t = n.current;
		if (!e || !t || Xs()) return;
		let i = p.current, a = t.querySelector(".wt-bar:not([hidden])")?.offsetHeight || 0;
		e.style.transform = `translate(${i.x}px, ${i.y}px) scale(${i.zoom})`;
		let o = 24 * ga() * i.zoom;
		t.style.backgroundSize = `${o}px ${o}px`, t.style.backgroundPosition = `${i.x}px ${a + i.y}px`, t.dispatchEvent(new CustomEvent("map:pan")), I();
	}, te = () => {
		let e = r.current;
		if (!e) return {
			w: 100,
			h: 100
		};
		let t = 0, n = 0;
		for (let r of e.querySelectorAll(":scope > .shelf > .district:not([hidden]), :scope > .district:not([hidden])")) t = Math.max(t, r.offsetLeft + r.offsetWidth), n = Math.max(n, r.offsetTop + r.offsetHeight);
		let i = 12 * ga();
		return {
			w: Math.max(60, t + i),
			h: Math.max(60, n + i)
		};
	}, ne = () => {
		let e = n.current;
		if (!e || Xs()) return;
		let { w: t, h: r } = te(), i = e.querySelector(".wt-bar:not([hidden])")?.offsetHeight || 0, a = Math.max(60, e.clientWidth), o = Math.max(60, e.clientHeight - i), s = p.current;
		s.zoom = Js(Math.min(a / t, o / r, 1.5) * .97), s.fitted = !0, s.x = (a - t * s.zoom) / 2, s.y = (o - r * s.zoom) / 2, ee(), F();
	}, re = (e, t, n) => {
		let i = r.current;
		if (!i || Xs()) return;
		let a = p.current, o = Js(e);
		if (!Number.isFinite(a.zoom) || Math.abs(o - a.zoom) < 1e-4) return;
		let s = i.getBoundingClientRect(), c = (t - s.left) / a.zoom, l = (n - s.top) / a.zoom;
		a.x += c * (a.zoom - o), a.y += l * (a.zoom - o), a.zoom = o, a.fitted = !1, ee(), clearTimeout(b.current), b.current = setTimeout(F, 250);
	}, ie = (e) => {
		let t = n.current;
		if (!t) return;
		let r = t.getBoundingClientRect(), i = t.querySelector(".wt-bar:not([hidden])")?.offsetHeight || 0;
		re((p.current.zoom || 1) * e, r.left + r.width / 2, r.top + i + (r.height - i) / 2);
	}, ae = () => {
		y.current = "", oe(), ne();
	}, oe = () => {
		let e = n.current, t = r.current;
		if (!e || !t || !C) return;
		let i = e.querySelector(".wt-bar:not([hidden])")?.offsetHeight || 0, a = /* @__PURE__ */ new Map();
		for (let e of t.querySelectorAll(".district[data-district]")) a.set(e.dataset.district, e);
		let s = (e) => {
			let t = e.blocks.filter((e) => !E.get(e)).length;
			return o.has(e.id) ? Math.min(1, t) : t;
		}, c = k(), l = w.map(s), u = `${e.clientWidth}x${e.clientHeight}x${i}x${l.join(",")}x${[...o].join(",")}x${c ? JSON.stringify(c) : ""}`;
		if (u === y.current) return;
		y.current = u;
		let d = T.filter((e) => s(e) > 0);
		t.classList.remove("free"), t.style.width = "", t.style.height = "";
		for (let e of a.values()) e.style.left = "", e.style.top = "";
		let f = (e, t) => {
			let n = a.get(e.id)?.querySelector(":scope > .district-grid");
			n && n.style.setProperty("--cols", String(t));
		}, m = () => {
			for (let e of [...w].sort((e, t) => e.depth - t.depth)) {
				if (!e.up) continue;
				let t = a.get(e.up.id)?.querySelector(":scope > .district-grid");
				f(e, t?.style.getPropertyValue("--cols") || "3");
			}
		};
		if (Xs()) {
			for (let e of w) f(e, 2);
			t.style.transform = "", e.style.backgroundSize = "", e.style.backgroundPosition = "";
			return;
		}
		let g = getComputedStyle(document.documentElement), _ = ga(), v = _a(g, "--unit-w", 128), b = _a(g, "--unit-h", 44), x = _a(g, "--gap", 6), S = 18 * _, D = 34 * _, O = 12 * _, A = Math.max(120, e.clientWidth - 24 * _), j = d.map(s), M = j.length, N = (e, t) => {
			let n = Math.ceil(e / t);
			return n * v + (n - 1) * x + S;
		}, P = (e) => e * b + (e - 1) * x + D, F = Math.min(12, Math.max(1, ...j)), I = Array(M + 1).fill(null);
		I[M] = { h: 0 };
		for (let e = M - 1; e >= 0; e--) {
			for (let t = 1; t <= F; t++) {
				let n = -O;
				for (let r = e; r < M && (n += O + N(j[r], t), !(n > A && (r > e || Math.ceil(j[r] / t) > 1))); r++) {
					let n = P(Math.max(...j.slice(e, r + 1).map((e) => Math.ceil(e / Math.ceil(e / t))))) + (r + 1 < M ? O : 0) + I[r + 1].h;
					(!I[e] || n < I[e].h - .5) && (I[e] = {
						h: n,
						end: r,
						R: t
					});
				}
			}
			if (!I[e]) {
				let t = Math.max(1, j[e]);
				I[e] = {
					h: P(t) + (e + 1 < M ? O : 0) + I[e + 1].h,
					end: e,
					R: t
				};
			}
		}
		let te = [];
		for (let e = 0; e < M;) {
			let { end: t, R: n } = I[e], r = d.slice(e, t + 1);
			r.forEach((t, r) => f(t, Math.max(1, Math.ceil(j[e + r] / n)))), te.push(r), e = t + 1;
		}
		for (let e of d) c?.[e.id]?.cols && f(e, c[e.id].cols);
		if (m(), c && Object.keys(c).length) {
			let e = 0, n = /* @__PURE__ */ new Map();
			for (let t of te) {
				let r = 0, i = 0;
				for (let o of t) {
					let t = a.get(o.id);
					t && (n.set(o.id, {
						x: r,
						y: e
					}), r += t.offsetWidth + O, i = Math.max(i, t.offsetHeight));
				}
				e += i + O;
			}
			let r = d.map((e) => {
				let t = a.get(e.id);
				if (!t) return null;
				let r = c[e.id], i = n.get(e.id) || {
					x: 0,
					y: 0
				};
				return {
					d: e,
					el: t,
					x: r ? r.x * _ : i.x,
					y: r ? r.y * _ : i.y,
					w: t.offsetWidth,
					h: t.offsetHeight,
					rank: e.id === h.current ? 0 : r ? 1 : 2
				};
			}).filter(Boolean);
			Qs(r, Gs * _), t.classList.add("free");
			let i = 0, o = 0;
			for (let e of r) e.el.style.left = `${e.x}px`, e.el.style.top = `${e.y}px`, i = Math.max(i, e.x + e.w), o = Math.max(o, e.y + e.h);
			t.style.width = `${i + 12 * _}px`, t.style.height = `${o + 12 * _}px`;
		} else {
			t.classList.add("free");
			let e = 12 * _, n = 0;
			for (let t of te) {
				let r = 12 * _, i = 0;
				for (let n of t) {
					let t = a.get(n.id);
					t && (t.style.left = `${r}px`, t.style.top = `${e}px`, r += t.offsetWidth + O, i = Math.max(i, t.offsetHeight));
				}
				n = Math.max(n, r - O), e += i + O;
			}
			t.style.width = `${n + 12 * _}px`, t.style.height = `${Math.max(0, e - O) + 12 * _}px`;
		}
		let re = p.current;
		Number.isFinite(re.zoom) && !re.fitted ? ee() : ne();
	};
	Xa(() => {
		oe();
	}), J(() => {
		Z.mapApi = {
			refit() {
				y.current = "", requestAnimationFrame(() => oe());
			},
			fitCamera: ae,
			zoomBy: ie,
			tidy: P,
			undo: M,
			redo: N,
			get zoom() {
				return Xs() || !Number.isFinite(p.current.zoom) ? 1 : p.current.zoom;
			}
		};
		let e = () => {
			y.current = "", oe();
		};
		return window.addEventListener("resize", e), () => {
			Z.mapApi = null, window.removeEventListener("resize", e);
		};
	}, [
		C,
		o,
		t.activeOnly
	]);
	let se = (e = !1) => {
		l((t) => (e && t?.returnTo && t.returnTo.focus?.(), null));
	}, ce = (e, n, r, i) => {
		if (!x?.blocks?.[e]) return;
		let a = x.blocks[e], o = [{
			label: "Details",
			run: () => Z.select(e)
		}];
		!t.replayTs && e !== "_unmapped" && (a.holder && o.push({
			label: "Release",
			run: () => Z.act.release(e)
		}), a.queued ? o.push({
			label: "Unqueue",
			run: () => Z.act.unqueue(e)
		}) : o.push({
			label: "Queue",
			run: () => Z.act.queue(e)
		}), o.push({
			label: a.frozen ? "Unfreeze" : "Freeze",
			run: () => Z.act.freeze(e, !a.frozen)
		}), o.push({ sep: !0 }), o.push({
			label: "Split Block…",
			run: () => Z.openPopover({
				key: `split:${e}`,
				anchor: i,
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
		}), o.push({
			label: "Dissolve Block",
			run: () => Z.openPopover({
				key: `dissolve:${e}`,
				anchor: i,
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
		})), l({
			x: n,
			y: r,
			items: o,
			returnTo: i
		});
	};
	J(() => {
		e?.(ce);
	}), J(() => {
		if (!c) return;
		let e = (e) => {
			a.current?.contains(e.target) || se(!1);
		};
		document.addEventListener("pointerdown", e, !0);
		let t = Ea(Ca.menu, () => !!c, () => se(!0));
		return () => {
			document.removeEventListener("pointerdown", e, !0), t();
		};
	}, [c]), J(() => {
		let e = n.current;
		if (!e) return;
		let t = null, i = !1, a = !1, o = /* @__PURE__ */ new Map(), s = null, c = 0, l = () => {
			let [e, t] = [...o.values()];
			return {
				x: (e.x + t.x) / 2,
				y: (e.y + t.y) / 2,
				d: Math.hypot(e.x - t.x, e.y - t.y) || 1
			};
		}, u = (e) => {
			if (e.code === "Space" && !Xs() && !e.target.closest?.("input, textarea, select, button, a, [contenteditable], [role=\"button\"], [role=\"menuitem\"]")) {
				e.preventDefault(), i = !0;
				return;
			}
			if (!(e.ctrlKey || e.metaKey) || e.altKey || Xs() || e.target.closest?.("input, textarea, select, [contenteditable]")) return;
			let t = e.key.toLowerCase();
			t === "z" && !e.shiftKey && g.current.length ? (e.preventDefault(), M()) : (t === "z" && e.shiftKey || t === "y") && _.current.length && (e.preventDefault(), N());
		}, d = (e) => {
			e.code === "Space" && (i = !1);
		}, f = () => {
			i = !1;
		}, m = (n) => {
			if (n.pointerType === "touch" && !Xs()) {
				if (o.set(n.pointerId, {
					x: n.clientX,
					y: n.clientY
				}), o.size === 2 && Number.isFinite(p.current.zoom)) {
					t = null, e.classList.remove("panning"), document.dispatchEvent(new PointerEvent("pointercancel"));
					let n = l(), i = r.current.getBoundingClientRect(), a = p.current;
					s = {
						z0: a.zoom,
						m0: n,
						left: i.left - a.x,
						top: i.top - a.y,
						ox: n.x - i.left,
						oy: n.y - i.top
					}, se(!1);
				}
			} else if (i && !Xs() && !t && n.button === 0 && !n.target.closest(".wt-bar, .map-ctrl")) {
				n.stopPropagation(), n.preventDefault();
				let e = p.current;
				t = {
					id: n.pointerId,
					x: n.clientX,
					y: n.clientY,
					px: e.x,
					py: e.y,
					panning: !1,
					slop: 4
				};
			}
		}, h = (e) => {
			if (Xs() || t || e.target.closest(qs)) return;
			let n = !!e.target.closest(".tile");
			if (e.pointerType === "mouse" ? !(e.button === 1 || e.button === 0 && !n) : !e.isPrimary) return;
			let r = p.current;
			t = {
				id: e.pointerId,
				x: e.clientX,
				y: e.clientY,
				px: r.x,
				py: r.y,
				panning: !1,
				slop: e.pointerType === "mouse" ? 4 : 9
			};
		}, v = (n) => {
			if (o.has(n.pointerId) && (o.set(n.pointerId, {
				x: n.clientX,
				y: n.clientY
			}), s && o.size === 2)) {
				let e = l(), t = Js(s.z0 * (e.d / s.m0.d)), n = p.current;
				n.x = e.x - s.left - s.ox * (t / s.z0), n.y = e.y - s.top - s.oy * (t / s.z0), n.zoom = t, n.fitted = !1, ee();
				return;
			}
			if (!t || n.pointerId !== t.id || s) return;
			if (Z.dnd?.active) return y();
			let r = n.clientX - t.x, i = n.clientY - t.y;
			if (!t.panning) {
				if (Math.hypot(r, i) < t.slop) return;
				t.panning = !0, se(!1), e.classList.add("panning");
				try {
					e.setPointerCapture(n.pointerId);
				} catch {}
			}
			let a = p.current;
			a.fitted = !1, a.x = t.px + r, a.y = t.py + i, ee();
		}, y = (n) => {
			n && o.delete(n.pointerId) && s && (s = null, c = Date.now(), F()), !t || n && n.pointerId !== t.id || (t.panning && (a = !0, setTimeout(() => a = !1, 0), F()), e.classList.remove("panning"), t = null);
		}, b = (e) => {
			(Date.now() - c <= 400 || a) && (a = !1, e.stopPropagation(), e.preventDefault());
		}, x = (e) => {
			e.button === 1 && !Xs() && e.preventDefault();
		}, S = (e) => {
			if (Xs() || e.target.closest(".wt-bar")) return;
			e.preventDefault();
			let t = p.current;
			Number.isFinite(t.zoom) && (t.zoom !== t.lastZoom && (t.rawZoom = t.zoom), t.rawZoom = Js(t.rawZoom * (1 + Zs(e))), t.lastZoom = Ys(t.rawZoom), re(t.lastZoom, e.clientX, e.clientY));
		};
		return document.addEventListener("keydown", u), document.addEventListener("keyup", d), window.addEventListener("blur", f), e.addEventListener("pointerdown", m, !0), e.addEventListener("pointerdown", h), e.addEventListener("pointermove", v), e.addEventListener("pointerup", y), e.addEventListener("pointercancel", y), e.addEventListener("lostpointercapture", y), e.addEventListener("click", b, !0), e.addEventListener("mousedown", x), e.addEventListener("wheel", S, { passive: !1 }), () => {
			document.removeEventListener("keydown", u), document.removeEventListener("keyup", d), window.removeEventListener("blur", f), e.removeEventListener("pointerdown", m, !0), e.removeEventListener("pointerdown", h), e.removeEventListener("pointermove", v), e.removeEventListener("pointerup", y), e.removeEventListener("pointercancel", y), e.removeEventListener("lostpointercapture", y), e.removeEventListener("click", b, !0), e.removeEventListener("mousedown", x), e.removeEventListener("wheel", S);
		};
	}, []);
	let le = (e, n) => {
		if (Xs() || n.button !== 0 || t.replayTs || e.up || e.id.startsWith("_")) return;
		let i = r.current, a = n.currentTarget.closest(".district");
		if (!i || !a) return;
		n.stopPropagation();
		let o = n.clientX, s = n.clientY, c = a.offsetLeft, l = a.offsetTop, u = !1, d = O(k()), f = () => {
			let e = { ...k() || {} }, t = ga();
			for (let n of i.querySelectorAll(":scope > .district:not([hidden])")) {
				let r = n.dataset.district, i = n.querySelector(":scope > .district-grid");
				e[r] = {
					x: Math.round(n.offsetLeft / t),
					y: Math.round(n.offsetTop / t),
					cols: Number(i?.style.getPropertyValue("--cols")) || 1
				};
			}
			return e;
		}, g = (e) => {
			let t = p.current.zoom || 1, n = (e.clientX - o) / t, r = (e.clientY - s) / t;
			!u && Math.hypot(n, r) < 4 || (u = !0, a.classList.add("lifting"), a.style.left = `${Math.max(0, c + n)}px`, a.style.top = `${Math.max(0, l + r)}px`);
		}, _ = async () => {
			if (window.removeEventListener("pointermove", g), window.removeEventListener("pointerup", _), window.removeEventListener("pointercancel", _), a.classList.remove("lifting"), !u) return;
			h.current = e.id;
			let t = f();
			m.current = t, A(d), await j(t), h.current = null;
		};
		window.addEventListener("pointermove", g), window.addEventListener("pointerup", _), window.addEventListener("pointercancel", _);
	}, ue = (e) => {
		let t = i.current, r = n.current;
		if (!t || !r) return;
		let a = t.getBoundingClientRect(), { ox: o, oy: s, scale: c } = v.current, l = (e.clientX - a.left - o) / c, u = (e.clientY - a.top - s) / c, d = r.querySelector(".wt-bar:not([hidden])")?.offsetHeight || 0, f = p.current;
		f.x = r.clientWidth / 2 - l * f.zoom, f.y = (r.clientHeight - d) / 2 - u * f.zoom, f.fitted = !1, ee(), clearTimeout(b.current), b.current = setTimeout(F, 250);
	}, de = (() => {
		if (!x || t.mode !== "live" || t.replayTs) return null;
		let e = Object.values(x.agents).filter((e) => e.id !== "human" && !e.leftAt && Vi(x, e.id, S) !== "stale");
		if (!e.every((e) => Hi(x, e.id, S))) return Z.idleHidden &&= !1, null;
		if (t.idleHidden) return null;
		let n = !e.length && !t.events.some((e) => e.type === "agent.join"), r = n ? "Welcome to QueueBox. Start an agent, file a first item, or open Help to see how the board works." : e.length ? "All agents are idle! Want to get something done?" : "No agents on the board yet. Want to start one?";
		return {
			fresh: n,
			hasAgents: e.length > 0,
			words: r
		};
	})(), fe = (e) => {
		let n = o.has(e.id), r = e.blocks.filter((e) => !E.get(e)).length === 0, i = null;
		if (n && x) {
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
			let n = new Set((t.alertList || []).filter((e) => e.kind === "trespass" || e.kind === "frozen").map((e) => e.block)), r = t.focusWt ? t.wtIndex?.byTree?.get(t.focusWt) : null, a = t.focusWt ? t.worktrees?.list.find((e) => e.name === t.focusWt) : null;
			for (let o of e.blocks) {
				let e = x.blocks[o];
				if (!e) continue;
				let s = Ji(x, o), c = t.wtIndex?.byBlock?.get(o), l = c && (c.conflict || c.clash);
				i.n++, (n.has(o) || l) && i.conflict++, e.test && !e.test.ok && S - e.test.ts < 6 * Ks && i.fail++, i.bug += s.bug, i.calls += s.decision + s.question, i.task += s.task, e.frozen && i.frozen++, e.queued && !e.holder && i.queued++, e.holder && i.holders.add(e.holder);
				let u = t.search ? t.search.matches.has(o) : !1, d = !r || r.has(o);
				t.search && u && (i.match = !0), t.search && !u || !d || (i.any = !0), t.selected === o && (i.selected = !0);
				let f = Yi(e, S, Ks), p = 0, m = "";
				if (t.lens === "heat" && f) {
					let t = qi(e, S);
					p = t >= 2 ? 36 : t >= .8 ? 26 : t > .15 ? 16 : 0, m = U(x, f);
				}
				if (r?.has(o) && a?.agents?.length) {
					let e = co(x, a, o);
					m = e.length === 1 ? U(x, e[0]) : "var(--text-dim)", p = 26;
				}
				p > i.lv && (i.lv = p, i.lc = m);
			}
		}
		return /* @__PURE__ */ Q("section", {
			class: `district${e.up ? " nested" : ""}${n ? " collapsed" : ""}`,
			"data-district": e.id,
			hidden: r,
			children: [
				/* @__PURE__ */ Q("div", {
					class: "district-head",
					onContextMenu: (t) => {
						t.preventDefault(), l({
							x: t.clientX,
							y: t.clientY,
							returnTo: t.currentTarget,
							items: [{
								label: n ? "Expand District" : "Collapse District",
								run: () => D(e.id)
							}]
						});
					},
					children: [/* @__PURE__ */ Q("span", {
						class: "district-label",
						onPointerDown: (t) => le(e, t),
						children: e.name
					}), /* @__PURE__ */ Q("button", {
						class: "icon-btn district-fold",
						type: "button",
						"aria-expanded": String(!n),
						"aria-label": `${n ? "Expand" : "Collapse"} ${e.name}`,
						title: n ? "Expand" : "Collapse to one card",
						onClick: () => D(e.id),
						children: /* @__PURE__ */ Q($, { name: "chev" })
					})]
				}),
				n && i && /* @__PURE__ */ Q("div", {
					class: `dsum${i.conflict ? " conflict" : ""}${i.selected ? " selected" : ""}${i.any ? "" : " dim"}${i.match ? " match" : ""}`,
					style: {
						"--lv": `${Math.round(i.lv)}%`,
						"--lc": i.lc || "var(--surface)"
					},
					title: "Collapsed district",
					onClick: () => D(e.id),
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
									"--fc": U(x, e),
									"--fci": ha(x, e)
								},
								title: "Reserves a block here",
								children: /* @__PURE__ */ Q(as, { agent: x.agents[e] })
							}, e))
						})
					]
				}),
				/* @__PURE__ */ Q("div", {
					class: "district-grid",
					hidden: n,
					children: [e.own.map((e) => {
						let t = x?.blocks?.[e], n = !!(t?.holder || t?.queued?.whole);
						return /* @__PURE__ */ Q("div", {
							class: "slot",
							"data-slot": e,
							hidden: !!E.get(e),
							children: [/* @__PURE__ */ Q(xs, { id: e }), !n && /* @__PURE__ */ Q(bs, {
								id: e,
								inTray: !1,
								onContextMenu: ce
							})]
						}, e);
					}), e.kids.map(fe)]
				})
			]
		}, e.id);
	};
	return /* @__PURE__ */ Q("main", {
		class: "map-wrap",
		id: "map-wrap",
		"data-drop": "map",
		"aria-label": "Blocks",
		ref: n,
		children: [
			/* @__PURE__ */ Q(zs, {}),
			/* @__PURE__ */ Q("div", {
				class: "map",
				id: "map",
				ref: r,
				"data-lv": u,
				children: t.bootError ? /* @__PURE__ */ Q("p", {
					class: "boot",
					children: ["The board didn't load: ", t.bootError]
				}) : !C || !x ? /* @__PURE__ */ Q("p", {
					class: "boot",
					children: "Loading"
				}) : T.map(fe)
			}),
			de && /* @__PURE__ */ Q("div", {
				class: "idle-card",
				role: "status",
				children: [/* @__PURE__ */ Q("p", { children: de.words }), /* @__PURE__ */ Q("div", {
					class: "idle-acts",
					children: [
						de.fresh && /* @__PURE__ */ Q("button", {
							class: "btn sm",
							type: "button",
							onClick: (e) => js(document.querySelector("button[aria-label=\"Help\"]") || e.currentTarget),
							children: "Help"
						}),
						(de.hasAgents || de.fresh) && /* @__PURE__ */ Q("button", {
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
				ref: i,
				hidden: !0,
				"aria-hidden": "true",
				onPointerDown: (e) => {
					if (e.button !== 0) return;
					e.preventDefault();
					let t = e.currentTarget;
					t.setPointerCapture?.(e.pointerId), ue(e);
					let n = (e) => ue(e), r = () => {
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
						onClick: P,
						children: /* @__PURE__ */ Q($, { name: "tidy" })
					}),
					/* @__PURE__ */ Q("button", {
						class: "icon-btn map-zoom",
						type: "button",
						title: "Zoom out",
						"aria-label": "Zoom out",
						onClick: () => ie(1 / Ws),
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
						onClick: () => ie(Ws),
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
						onClick: ae,
						children: /* @__PURE__ */ Q($, { name: "fit" })
					})
				]
			}),
			c && /* @__PURE__ */ Q("div", {
				ref: a,
				class: "map-menu",
				role: "menu",
				style: {
					position: "fixed",
					left: `${Math.min(c.x, innerWidth - 180)}px`,
					top: `${Math.min(c.y, innerHeight - 200)}px`,
					zIndex: 70
				},
				children: c.items.map((e, t) => e.sep ? /* @__PURE__ */ Q("div", { class: "menubar-sep" }, t) : /* @__PURE__ */ Q("button", {
					type: "button",
					role: "menuitem",
					class: "menubar-opt",
					onClick: () => {
						se(!1), e.run();
					},
					children: /* @__PURE__ */ Q("span", {
						class: "menubar-label",
						children: e.label
					})
				}, t))
			}),
			/* @__PURE__ */ Q(Is, { inMap: !Xs() })
		]
	});
}
// src/ui/components/MenuBar.jsx
function tc({ onOpenSettings: e, onOpenHelp: t }) {
	let n = Oo(), [r, i] = q(null), a = Y(null), o = Y(null);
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
	return J(() => {
		let e = (e) => {
			o.current !== null && !a.current?.contains(e.target) && i(null);
		};
		document.addEventListener("pointerdown", e, !0);
		let t = Ea(Ca.menu, () => o.current !== null, () => {
			let e = o.current;
			i(null), a.current?.querySelector(`.menubar-top[data-i="${e}"]`)?.focus();
		});
		return () => {
			document.removeEventListener("pointerdown", e, !0), t();
		};
	}, []), J(() => {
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
var nc = {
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
}, rc = {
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
}, ic = 6e4, ac = 5 * ic, oc = 4 * ic, sc = 5, cc = 3, lc = 5, uc = 10 * ic;
function dc(e, t, n) {
	let r = Vi(e, t.id, n), i = Gi(e, t.id, n);
	return r === "waiting" && (r = Ki(e, t.id).length ? "question" : "permission"), r === "review" && (r = "idle"), r === "working" && n - t.lastSeen > ac && (r = "quiet", i = t.lastSeen), {
		p: r,
		since: i
	};
}
function fc(e, t, n, r) {
	let i = [];
	for (let a = t.length - 1; a >= 0 && i.length < r; a--) {
		let r = t[a];
		if (r.ts > n) continue;
		let o = pc(e, r);
		if (!o) continue;
		let s = i[i.length - 1];
		s && s.k === o.k && s.text === o.text || i.push(o);
	}
	return i;
}
function pc(e, t) {
	let n = (t) => Fi(e, t)?.name || t;
	switch (t.type) {
		case "block.reserve": return {
			ts: t.ts,
			k: "reserve",
			icon: t.mode === "watch" ? "eye" : "reserve",
			text: `${t.mode === "watch" ? "Watching" : "Took"} ${n(t.block)}${typeof t.agent == "string" && t.agent !== t.by ? ` from ${V(e, t.by)}` : ""}`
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
function mc(e, t) {
	let n = Object.values(e.agents).filter((n) => n.id !== "human" && !n.leftAt && Hi(e, n.id, t));
	if (!n.length) return [];
	let r = Object.values(e.agents).filter((e) => e.id !== "human" && !e.leftAt && !n.includes(e)).map((t) => ({
		agent: t,
		lined: Object.values(e.items).filter((e) => e.assignee === t.id && (e.status === "open" || e.status === "blocked"))
	})).filter((e) => e.lined.length > 0).sort((e, t) => t.lined.length - e.lined.length), i = [];
	for (let e of n) {
		let t = r.find((e) => e.lined.length > 0);
		if (!t) break;
		let n = t.lined.pop();
		i.push({
			item: n,
			from: t.agent.id,
			to: e.id
		});
	}
	return i;
}
function hc({ onTileMenu: e }) {
	let t = Oo(), [n, r] = q(() => /* @__PURE__ */ new Set()), i = t.view, a = t.viewNow;
	if (!i) return /* @__PURE__ */ Q("aside", {
		class: "side",
		id: "side",
		"aria-label": "Agents"
	});
	let o = Object.values(i.agents).filter((e) => e.id !== "human" && (e.held.length || (e.leftAt ? e.joinedAt && a - e.leftAt < 10 * ic : a - e.lastSeen < 216e5))).map((e) => ({
		a: e,
		...dc(i, e, a)
	})).sort((e, t) => (nc[e.p] ?? 9) - (nc[t.p] ?? 9) || (e.a.joinedAt || 0) - (t.a.joinedAt || 0)), s = o.filter((e) => !e.a.leftAt && e.p !== "stale" && e.p !== "gone").map((e) => e.a.id), c = o.length >= sc, l = i.agents[Lr], u = (e) => {
		r((t) => {
			let n = new Set(t);
			return n.add(e), n;
		}), setTimeout(() => {
			document.getElementById(`msg-${e}`)?.focus();
		}, 20);
	}, d = (e, t) => {
		let n = i.agents[t];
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
		class: `side${c ? " roster" : ""}`,
		id: "side",
		"aria-label": "Agents",
		children: [
			/* @__PURE__ */ Q(gc, {
				st: i,
				now: a,
				visibleAgents: o,
				onReadLast: d,
				onOpenMessage: u
			}),
			/* @__PURE__ */ Q(_c, {
				st: i,
				now: a,
				visibleAgents: o,
				onTileMenu: e
			}),
			/* @__PURE__ */ Q("section", {
				class: "win you",
				"data-win": "human",
				hidden: !l?.held?.length,
				style: {
					"--ac": "var(--human)",
					"--aci": "var(--slot-gray-ink)"
				},
				children: [/* @__PURE__ */ Q("div", {
					class: "win-head",
					children: [/* @__PURE__ */ Q("span", {
						class: "disc",
						children: /* @__PURE__ */ Q(as, { agent: l })
					}), /* @__PURE__ */ Q("div", {
						class: "win-name",
						children: l?.name || "You"
					})]
				}), /* @__PURE__ */ Q("div", {
					class: "win-body",
					children: /* @__PURE__ */ Q("div", {
						class: "tray",
						"data-label": "Yours, agents stay out",
						children: (l?.held || []).slice().sort((e, t) => (i.blocks[e]?.since || 0) - (i.blocks[t]?.since || 0)).map((t) => /* @__PURE__ */ Q(bs, {
							id: t,
							inTray: !0,
							onContextMenu: e
						}, t))
					})
				})]
			}),
			/* @__PURE__ */ Q(Bs, {}),
			/* @__PURE__ */ Q("div", {
				class: "agents",
				children: o.map(({ a: t, p: o, since: c }) => /* @__PURE__ */ Q(vc, {
					a: t,
					p: o,
					since: c,
					st: i,
					now: a,
					activeAgentIds: s,
					isOpen: n.has(t.id),
					onToggleOpen: () => r((e) => {
						let n = new Set(e);
						return n.has(t.id) ? n.delete(t.id) : n.add(t.id), n;
					}),
					onReadLast: d,
					onOpenMessage: u,
					onTileMenu: e
				}, t.id))
			}),
			/* @__PURE__ */ Q("div", {
				class: "side-empty",
				hidden: o.length > 0 || t.mode === "snapshot",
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
function gc({ st: e, now: t, visibleAgents: n, onReadLast: r, onOpenMessage: i }) {
	let a = Oo(), o = [];
	for (let { a: t, p: s, since: c } of n) if (s === "question") for (let n of Ki(e, t.id)) o.push({
		key: `q:${n.id}`,
		agent: t,
		text: n.title,
		since: n.createdAt || c,
		warn: 5 * ic,
		over: 15 * ic,
		acts: /* @__PURE__ */ Q("button", {
			class: "btn sm confirm",
			type: "button",
			"data-act": "open",
			"data-arg": n.id,
			"data-pop": `q:${n.id}`,
			"aria-haspopup": "dialog",
			"aria-expanded": String(a.popover?.key === `q:${n.id}`),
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
	else if (s === "blocked") {
		let n = Bi(e, t.id);
		if (n.length) for (let e of n) {
			let n = [...e.history || []].reverse().find((e) => e.status === "blocked")?.note;
			o.push({
				key: `k:${t.id}:${e.id}`,
				agent: t,
				text: n || e.title,
				since: e.updatedAt || c,
				warn: 5 * ic,
				over: 15 * ic,
				acts: /* @__PURE__ */ Q(y, { children: [e.block && /* @__PURE__ */ Q("button", {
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
					onClick: () => i(t.id),
					children: /* @__PURE__ */ Q($, { name: "mail" })
				})] })
			});
		}
		else o.push({
			key: `k:${t.id}`,
			agent: t,
			text: t.doing || "Blocked",
			since: c,
			warn: 5 * ic,
			over: 15 * ic,
			acts: /* @__PURE__ */ Q("button", {
				class: "icon-btn",
				type: "button",
				"data-act": "message",
				"data-arg": t.id,
				"aria-label": `Message ${t.name}`,
				title: "Message",
				onClick: () => i(t.id),
				children: /* @__PURE__ */ Q($, { name: "mail" })
			})
		});
	} else s === "permission" && o.push({
		key: `p:${t.id}`,
		agent: t,
		text: t.doing || "Waiting for permission",
		since: c,
		warn: 5 * ic,
		over: 15 * ic,
		acts: /* @__PURE__ */ Q(y, { children: [t.last && /* @__PURE__ */ Q("button", {
			class: "btn sm",
			type: "button",
			"data-act": "read",
			"data-arg": t.id,
			"data-pop": `l:${t.id}`,
			onClick: (e) => r(e.currentTarget, t.id),
			children: "Read"
		}), /* @__PURE__ */ Q("button", {
			class: "icon-btn",
			type: "button",
			"data-act": "message",
			"data-arg": t.id,
			"aria-label": `Message ${t.name}`,
			title: "Message",
			onClick: () => i(t.id),
			children: /* @__PURE__ */ Q($, { name: "mail" })
		})] })
	});
	let s = (a.mergeRows || []).find((e) => e.entry.status === "ready");
	if (s && !a.replayTs) {
		let e = s.entry.worktree;
		s.level === "ok" ? o.push({
			key: `m:${e}`,
			plainIcon: "branch",
			who: s.label,
			text: "Ready to merge",
			acts: /* @__PURE__ */ Q("button", {
				class: "btn sm confirm",
				type: "button",
				"data-act": "merge",
				"data-arg": e,
				onClick: () => Z.act.copyMerge(e),
				children: "Merge"
			})
		}) : s.level === "danger" ? o.push({
			key: `f:${e}`,
			plainIcon: "branch",
			dangerDisc: !0,
			who: s.label,
			text: s.verdict,
			acts: /* @__PURE__ */ Q("button", {
				class: "btn sm",
				type: "button",
				"data-act": "fix",
				"data-arg": e,
				onClick: () => Z.act.askFix(e),
				children: "Ask To Fix"
			})
		}) : s.checks?.[0]?.action === "rebase" && o.push({
			key: `b:${e}`,
			plainIcon: "branch",
			who: s.label,
			text: s.verdict,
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
		if (!n.applied || t - n.ts > uc) continue;
		let r = e.items[n.applied.suggestion];
		r && !(r.history || []).some((e) => e.ts > n.ts) && o.push({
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
	for (let t of Object.values(e.items)) t.kind === "suggestion" && t.status === "open" && o.push({
		key: `s:${t.id}`,
		agent: e.agents[t.by],
		who: V(e, t.by),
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
				title: `${V(e, t.by)} suggests`,
				html: Ts(e, t),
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
	let c = o.filter((e) => !e.quiet).length;
	return J(() => {
		Z.inboxCount = c;
	}, [c]), /* @__PURE__ */ Q("section", {
		class: "win inbox",
		"data-win": "inbox",
		hidden: o.length === 0,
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
					children: c || ""
				})
			]
		}), /* @__PURE__ */ Q("div", {
			class: "ib-list",
			children: o.map((n) => /* @__PURE__ */ Q("div", {
				class: "ib",
				"data-key": n.key,
				children: /* @__PURE__ */ Q("div", {
					class: `ib-row${n.quiet ? " ib-quiet" : ""}`,
					children: [
						n.agent ? /* @__PURE__ */ Q("span", {
							class: "disc",
							style: {
								"--ac": U(e, n.agent.id),
								"--aci": ha(e, n.agent.id)
							},
							children: /* @__PURE__ */ Q(as, { agent: n.agent })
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
						n.since && /* @__PURE__ */ Q(os, {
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
function _c({ st: e, now: t, visibleAgents: n, onTileMenu: r }) {
	let i = Oo(), [a, o] = q(() => /* @__PURE__ */ new Set()), [s, c] = q(""), l = ea(e).filter((t) => t.kind === "item" || !e.blocks[t.block]?.holder), u = (() => {
		if (i.replayTs) return /* @__PURE__ */ new Map();
		let n = sa(e, Object.values(e.agents).filter((n) => n.id === "human" || n.leftAt || n.finishing || !Hi(e, n.id, t) ? !1 : i.sessions?.[n.id]?.kind !== "interactive").map((e) => e.id), t, { waitMin: e.board?.waitForContext || 0 });
		return new Map([...n.map((e) => [e.entry.key, e]), ...(n.waiting || []).map((e) => [e.entry.key, {
			...e,
			waits: !0
		}])]);
	})(), d = /* @__PURE__ */ new Map(), f = /* @__PURE__ */ new Map();
	l.forEach((t, n) => {
		if (t.kind !== "item") return;
		let r = e.items[t.item];
		if (!r?.block) return;
		let i = (d.get(r.block) || 0) + 1;
		d.set(r.block, i), i === 4 ? f.set(r.block, {
			at: n,
			count: 1
		}) : i > 4 && f.get(r.block).count++;
	});
	let p = n.filter((e) => !e.a.leftAt && e.p !== "gone" && e.p !== "stale").map((e) => e.a), m = p.length > 0 && p.every((e) => e.finishing), h = i.replayTs ? [] : mc(e, t), g = !i.replayTs && (h.length > 0 || p.length > 0), _ = /* @__PURE__ */ new Map();
	return /* @__PURE__ */ Q("section", {
		class: `win upnext${l.length > 0 ? " has-queue" : ""}`,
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
					children: l.length || ""
				}),
				/* @__PURE__ */ Q("button", {
					class: "btn sm",
					type: "button",
					disabled: !!i.replayTs,
					title: "Start a Claude Code session in the main checkout that takes the next queued work",
					onClick: () => Z.startAgent(""),
					children: "Start an Agent"
				}),
				g && /* @__PURE__ */ Q("button", {
					class: "icon-btn",
					type: "button",
					"data-pop": "upnext-more",
					"aria-label": "More queue actions",
					onClick: (t) => {
						let n = [];
						h.length > 0 && n.push({
							label: "Even Out",
							run: () => (Z.openPopover({
								key: "even-out",
								anchor: t.currentTarget,
								title: "Even out lined-up work",
								html: `<ul class="pop-list">${h.map((t) => `<li><b>${H(V(e, t.to))}</b> takes ${H(t.item.id)} (${H(t.item.title)}) from ${H(V(e, t.from))}</li>`).join("")}</ul>`,
								actions: [{
									label: "Apply",
									cls: "confirm",
									run: async () => {
										for (let e of h) await Z.moveItem(e.item, e.to);
										return !0;
									}
								}]
							}), !1)
						}), p.length > 0 && n.push({
							label: m ? "Resume All" : "Finish All",
							run: () => Z.setFinishing(p.map((e) => e.id), !m)
						}), Z.openPopover({
							key: "upnext-more",
							trackedKey: "upnext-more",
							anchor: t.currentTarget,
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
					children: [l.map((t, n) => {
						if (t.kind === "block") return /* @__PURE__ */ Q(bs, {
							id: t.block,
							inTray: !0,
							order: n,
							onContextMenu: r
						}, `blk:${t.block}`);
						let o = e.items[t.item];
						if (!o) return null;
						let s = !1;
						if (o.block) {
							let e = (_.get(o.block) || 0) + 1;
							_.set(o.block, e), e > cc && !a.has(o.block) && (s = !0);
						}
						let c = u.get(t.key), l = c ? `${c.waits ? "Waiting for " : "Next: "}${V(e, c.agent)}${c.reason ? ` — ${c.reason}` : ""}` : "", d = o.block ? Fi(e, o.block)?.name || o.block : "";
						return /* @__PURE__ */ Q("div", {
							class: "q-item",
							"data-drag-item": o.id,
							style: { order: n },
							hidden: s,
							children: [
								/* @__PURE__ */ Q("span", {
									class: "it-ic",
									children: /* @__PURE__ */ Q($, { name: o.kind })
								}),
								/* @__PURE__ */ Q("span", {
									class: "q-id",
									children: o.id
								}),
								/* @__PURE__ */ Q("span", {
									class: "q-title",
									title: o.title,
									children: o.title
								}),
								/* @__PURE__ */ Q("button", {
									class: "q-open icon-btn",
									type: "button",
									"data-q": "open",
									"aria-label": `Details for ${o.id}`,
									onClick: (t) => Z.openPopover({
										key: `it:${o.id}`,
										anchor: t.currentTarget,
										title: o.id,
										html: Ts(e, o),
										actions: [],
										closeLabel: "Close"
									}),
									children: /* @__PURE__ */ Q($, { name: "dots" })
								}),
								d ? /* @__PURE__ */ Q("button", {
									class: "q-block",
									type: "button",
									"data-q": "show",
									onClick: () => Z.select(o.block),
									children: d
								}) : /* @__PURE__ */ Q("span", {
									class: "q-noblock",
									children: "No block yet"
								}),
								!i.replayTs && /* @__PURE__ */ Q("button", {
									class: "icon-btn",
									type: "button",
									"data-q": "unqueue",
									"aria-label": `Unqueue ${o.id}`,
									title: "Unqueue",
									onClick: () => Z.act.unqueueItem(o),
									children: /* @__PURE__ */ Q($, { name: "close" })
								}),
								l && /* @__PURE__ */ Q("div", {
									class: "q-why",
									children: l
								})
							]
						}, `it:${o.id}`);
					}), [...f.entries()].map(([t, n]) => {
						let r = a.has(t), i = Fi(e, t)?.name || t;
						return /* @__PURE__ */ Q("button", {
							type: "button",
							class: "btn sm q-more",
							style: { order: r ? 1e6 + n.at : n.at },
							onClick: () => {
								let e = new Set(a);
								r ? e.delete(t) : e.add(t), o(e);
							},
							children: r ? `Fold ${i}` : `${n.count} more in ${i}`
						}, `fold:${t}`);
					})]
				}),
				/* @__PURE__ */ Q("p", {
					class: "upnext-empty",
					children: "Drag a block here, or type a task below, for the next free agent."
				}),
				!i.replayTs && /* @__PURE__ */ Q("form", {
					class: "msg upnext-ask",
					onSubmit: async (e) => {
						e.preventDefault();
						let t = s.trim();
						t && await Z.act.queueText(t) && c("");
					},
					children: [/* @__PURE__ */ Q("input", {
						class: "field",
						type: "text",
						placeholder: "Anything for the team",
						"aria-label": "Add to Up next",
						value: s,
						onInput: (e) => c(e.currentTarget.value)
					}), /* @__PURE__ */ Q("button", {
						class: "icon-btn",
						type: "submit",
						"aria-label": "Add to Up next",
						disabled: !s.trim(),
						children: /* @__PURE__ */ Q($, { name: "send" })
					})]
				})
			]
		})]
	});
}
function vc({ a: e, p: t, since: n, st: r, now: i, activeAgentIds: a, isOpen: o, onToggleOpen: s, onReadLast: c, onOpenMessage: l, onTileMenu: u }) {
	let d = Oo(), [f, p] = q(!1), [m, h] = q(""), [g, _] = q({}), v = d.worktrees?.list.find((t) => !t.main && t.agents?.length === 1 && t.agents[0] === e.id), b = v ? v.add : e.added || 0, x = v ? v.del : e.removed || 0, S = !d.replayTs && [
		"review",
		"idle",
		"stale",
		"quiet"
	].includes(t) && d.sessions?.[e.id]?.kind !== "interactive", C = (e.held || []).filter((t) => xo(r, e.id, t, i)).sort((e, t) => (r.blocks[e]?.since || 0) - (r.blocks[t]?.since || 0)), w = (e.held || []).filter((t) => !xo(r, e.id, t, i)).sort((e, t) => (r.blocks[e]?.since || 0) - (r.blocks[t]?.since || 0)), T = Object.values(r.items).filter((t) => t.assignee === e.id && t.status !== "done" && t.status !== "wontfix" && t.kind !== "suggestion" && t.kind !== "note"), E = T.filter((e) => e.status === "doing").sort((e, t) => (e.createdAt || 0) - (t.createdAt || 0)), D = T.filter((e) => e.status === "open" || e.status === "blocked").sort((e, t) => (e.createdAt || 0) - (t.createdAt || 0)), O = w.length + D.length, k = Wi(r, e.id, i), A = e.doing || (e.lastRun && i - e.lastRun.ts < 10 * ic ? e.lastRun.cmd : ""), j = t !== "gone" && A && A !== e.task ? Oa(A) : "", M = Object.values(e.subs || {}).filter((e) => !e.endedAt || i - e.endedAt < oc), N = (r.messages || []).filter((t) => t.to === e.id && !t.readAt).length, P = Ui(r, e.id, i, d.sessions), F = o ? fc(r, Z.eventsOf(e.id), i, 5) : [], I = [
		"win",
		t === "gone" && "gone",
		[
			"question",
			"permission",
			"blocked"
		].includes(t) && "needs",
		t === "idle" && "idle-free",
		e.finishing && "finishing",
		o && "open"
	].filter(Boolean).join(" "), ee = async () => {
		let t = [];
		for (let e of D) t.push({
			type: "item.update",
			item: e.id,
			assignee: null,
			status: "open"
		}), t.push({
			type: "block.queue",
			...e.block ? { block: e.block } : {},
			item: e.id
		});
		for (let n of w) t.push({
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
	}, te = e.finishing ? t === "idle" || t === "gone" ? "Stopped" : "Finishing" : rc[t] || t;
	return /* @__PURE__ */ Q("section", {
		class: I,
		"data-win": e.id,
		"data-drop": `agent:${e.id}`,
		style: {
			"--ac": U(r, e.id),
			"--aci": ha(r, e.id)
		},
		children: [/* @__PURE__ */ Q("div", {
			class: "win-head",
			children: [
				/* @__PURE__ */ Q("span", {
					class: "disc",
					children: /* @__PURE__ */ Q(as, { agent: e })
				}),
				/* @__PURE__ */ Q("div", {
					class: "win-name",
					children: e.name
				}),
				b || x ? /* @__PURE__ */ Q("span", {
					class: "win-lines",
					children: [
						"+",
						b,
						" −",
						x
					]
				}) : null,
				/* @__PURE__ */ Q("span", {
					class: `state ${t}`,
					children: t === "working" && !e.finishing ? /* @__PURE__ */ Q(os, {
						at: n,
						watch: !0,
						now: i
					}) : /* @__PURE__ */ Q(y, { children: [
						te,
						" ",
						/* @__PURE__ */ Q(os, {
							at: n,
							now: i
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
							onClick: (t) => c(t.currentTarget, e.id),
							children: /* @__PURE__ */ Q($, { name: "note" })
						}),
						S && /* @__PURE__ */ Q("button", {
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
							onClick: () => l(e.id),
							children: /* @__PURE__ */ Q($, { name: "mail" })
						}),
						/* @__PURE__ */ Q("button", {
							class: "icon-btn win-more",
							type: "button",
							"aria-label": `Details for ${e.name}`,
							"aria-expanded": String(o),
							onClick: s,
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
				(k || j) && /* @__PURE__ */ Q("div", {
					class: "win-doing",
					children: [k && /* @__PURE__ */ Q("span", {
						class: "act-tag",
						children: k
					}), j && /* @__PURE__ */ Q("span", {
						class: "win-doing-text",
						children: j
					})]
				}),
				M.length > 0 && /* @__PURE__ */ Q("ul", {
					class: "subs",
					"aria-label": "Subagents",
					children: M.map((e, t) => {
						let n = !!e.endedAt;
						return /* @__PURE__ */ Q("li", {
							style: { opacity: n ? Math.max(.35, 1 - (i - e.endedAt) / oc) : 1 },
							children: [
								/* @__PURE__ */ Q("span", { children: e.name || e.role || "subagent" }),
								" ",
								n ? /* @__PURE__ */ Q("span", {
									class: "num",
									children: [
										e.ok === !1 ? "failed" : "done",
										" · ",
										ba((e.endedAt || i) - (e.startedAt || i))
									]
								}) : /* @__PURE__ */ Q(os, {
									at: e.startedAt || i,
									watch: !0,
									now: i
								})
							]
						}, e.id || t);
					})
				}),
				(C.length > 0 || E.length > 0) && /* @__PURE__ */ Q("div", {
					class: "tray",
					"data-drop": `agent:${e.id}`,
					"data-label": "Now",
					children: [C.map((e) => /* @__PURE__ */ Q(bs, {
						id: e,
						inTray: !0,
						onContextMenu: u
					}, e)), E.map((e, t) => /* @__PURE__ */ Q("div", {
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
				(w.length > 0 || D.length > 0) && /* @__PURE__ */ Q("div", {
					class: "tray",
					"data-drop": `agent:${e.id}`,
					"data-label": "Lined up",
					children: [
						w.map((e) => /* @__PURE__ */ Q(bs, {
							id: e,
							inTray: !0,
							onContextMenu: u
						}, e)),
						D.map((t, n) => {
							let i = !f && n >= lc, o = g[t.id] || "queue", s = t.block ? Fi(r, t.block)?.name || t.block : "";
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
									s && /* @__PURE__ */ Q("button", {
										class: "q-block",
										type: "button",
										onClick: () => Z.select(t.block),
										children: s
									}),
									!d.replayTs && /* @__PURE__ */ Q(y, { children: [/* @__PURE__ */ Q(ss, {
										className: "q-dest",
										"aria-label": `Move ${t.id} to`,
										value: o,
										onChange: (e) => _((n) => ({
											...n,
											[t.id]: e.currentTarget.value
										})),
										children: [/* @__PURE__ */ Q("option", {
											value: "queue",
											children: "General Queue"
										}), a.filter((t) => t !== e.id).map((e) => /* @__PURE__ */ Q("option", {
											value: e,
											children: V(r, e)
										}, e))]
									}), /* @__PURE__ */ Q("button", {
										class: "btn sm q-send",
										type: "button",
										onClick: (e) => Z.sendItem(t, o, e.currentTarget),
										children: "Queue"
									})] })
								]
							}, t.id);
						}),
						D.length > lc && /* @__PURE__ */ Q("button", {
							type: "button",
							class: "btn sm q-more",
							style: { order: 99999 },
							onClick: () => p(!f),
							children: f ? "Show fewer" : `${D.length - lc} more lined up`
						})
					]
				}),
				!d.replayTs && O > 0 && /* @__PURE__ */ Q("button", {
					class: "btn sm win-return",
					type: "button",
					onClick: ee,
					children: "Return Lined Up"
				}),
				/* @__PURE__ */ Q("div", {
					class: "win-details",
					hidden: !o,
					children: [
						/* @__PURE__ */ Q("div", {
							class: "win-acts",
							children: [/* @__PURE__ */ Q("button", {
								class: "btn sm",
								type: "button",
								disabled: !!d.replayTs || t === "gone",
								onClick: () => Z.act.message(e.id, "Give me a brief status report: what you have done, what you are on now, and anything blocking you."),
								children: "Report"
							}), /* @__PURE__ */ Q("button", {
								class: "btn sm",
								type: "button",
								disabled: !!d.replayTs || t === "gone",
								onClick: () => Z.setFinishing([e.id], !e.finishing),
								children: e.finishing ? "Resume" : "Finish And Stop"
							})]
						}),
						F.length > 0 && /* @__PURE__ */ Q("ul", {
							class: "feed",
							children: F.map((e, t) => /* @__PURE__ */ Q("li", {
								class: `f-${e.k}`,
								children: [
									/* @__PURE__ */ Q($, { name: e.icon }),
									/* @__PURE__ */ Q("span", {
										class: "f-text",
										children: e.text
									}),
									/* @__PURE__ */ Q("time", { children: ta(e.ts) })
								]
							}, t))
						}),
						/* @__PURE__ */ Q("form", {
							class: "msg",
							onSubmit: async (t) => {
								t.preventDefault();
								let n = m.trim();
								n && await Z.act.message(e.id, n) && h("");
							},
							children: [
								/* @__PURE__ */ Q("input", {
									id: `msg-${e.id}`,
									class: "field",
									type: "text",
									placeholder: `Message ${e.name}`,
									"aria-label": `Message ${e.name}`,
									disabled: !!d.replayTs,
									value: m,
									onInput: (e) => h(e.currentTarget.value)
								}),
								N > 0 && /* @__PURE__ */ Q("span", {
									class: "unread",
									children: [
										N,
										" unread",
										P ? "" : `, delivered when ${e.name} next runs`
									]
								}),
								/* @__PURE__ */ Q("button", {
									class: "icon-btn",
									type: "submit",
									"aria-label": `Send to ${e.name}`,
									disabled: !!d.replayTs || !m.trim(),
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
function yc() {
	let e = Y(null);
	return J(() => {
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
				let p = d.right - 3, m = d.top + d.height / 2, h = c.left - 1, g = f.top + f.height / 2;
				if (m < s.top + 4 || m > s.bottom - 4 || p > s.right || g < c.top + 4 || g > c.bottom - 4) continue;
				let _ = Math.max(30, (h - p) * .5), v = Vi(e, t.holder, o) === "working" ? "working" : "", y = U(e, t.holder);
				l.push(`<path class="${v}" d="M${p} ${m} C${p + _} ${m}, ${h - _} ${g}, ${h} ${g}" stroke="${y}"/>`), l.push(`<circle cx="${p}" cy="${m}" r="2.6" fill="${y}"/>`);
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
var bc = [
	["1h", 36e5],
	["3h", 108e5],
	["12h", 432e5],
	["All", 1e400]
], xc = [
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
].map((e) => e * 6e4), Sc = 92, Cc = 20, wc = 13, Tc = 14;
function Ec(e, t) {
	let n = Math.floor((t - 8) / 5.4);
	return e.length > n ? `${e.slice(0, Math.max(1, n - 1))}…` : e;
}
function Dc() {
	let e = Oo(), [t, n] = q(108e5), [r, i] = q(!1), [a, o] = q(""), [s, c] = q(!1), l = Y(null), u = Y(null), d = Y(null), f = Y(null), p = Y(null), m = Y(!1), h = Y(""), g = e.timelineFolded;
	J(() => {
		let e = va("queuebox.timelineH", null);
		Number.isFinite(e) && l.current && _(e, !1);
	}, []);
	function _(t, n = !0) {
		let r = l.current;
		if (!r) return;
		let i = 3.5 * (parseFloat(getComputedStyle(document.documentElement).fontSize) || 16), a = Math.round(innerHeight / 2);
		t == null ? r.style.removeProperty("--tl-h") : r.style.setProperty("--tl-h", `${Math.round(Math.min(a, Math.max(i, t)))}px`), n && ya("queuebox.timelineH", t == null ? null : parseFloat(r.style.getPropertyValue("--tl-h"))), e.mapApi?.refit?.();
	}
	function v() {
		p.current && cancelAnimationFrame(p.current), p.current = null, i(!1);
	}
	function y(t = null) {
		let n = f.current;
		if (!n) return;
		let r = t ?? e.replayTs ?? n.t0;
		r >= n.t1 - 1e3 && (r = n.t0);
		let a = (n.t1 - n.t0) / 22e3, o = performance.now();
		i(!0);
		let s = e.events.map((e) => e.ts), c = (t) => {
			r += (t - o) * a, o = t;
			let i = s.find((e) => e > r);
			i && i - r > a * 1500 && (r = i - a * 300), r >= n.t1 ? (v(), e.replay(null)) : (e.replay(r), p.current = requestAnimationFrame(c));
		};
		p.current = requestAnimationFrame(c);
	}
	J(() => (e.timelineApi = {
		stop: v,
		playFrom(t) {
			v(), e.replay(t), y(t);
		}
	}, () => {
		v(), e.timelineApi = null;
	}), []), J(() => {
		let n = e.live, r = d.current, i = u.current;
		if (!n || !r || !i || g) return;
		let a = e.events, o = e.liveNow(), s = parseFloat(getComputedStyle(document.documentElement).fontSize) / 16 || 1, c = Math.max(640, Math.round((i.clientWidth || 900) / s)), l = a.length ? a[0].ts : o - 36e5, p = o, m = Math.max(p - t, l - Math.max(2e4, (p - l) * .06)), _ = e.replayTs ?? p, v = `${a.length}|${c}|${Math.floor(p / 15e3)}|${t}|${document.documentElement.dataset.theme || ""}`;
		if (v !== h.current) {
			h.current = v;
			let e = (e) => Sc + (e - m) / (p - m) * (c - Sc - Tc), t = [];
			for (let e of Object.values(n.blocks)) {
				for (let n of e.history) n.to >= m && t.push({
					block: e.id,
					agent: n.agent,
					from: n.from,
					to: n.to
				});
				e.holder && t.push({
					block: e.id,
					agent: e.holder,
					from: e.since,
					to: null
				});
			}
			let i = /* @__PURE__ */ new Map();
			for (let e of a) {
				if (e.ts < m) continue;
				let t = typeof e.agent == "string" ? e.agent : e.by;
				t && t !== "human" && !i.has(t) && i.set(t, e.ts);
			}
			for (let e of t) i.has(e.agent) || i.set(e.agent, e.from);
			let o = (e) => n.agents[e].held.length && !n.agents[e].leftAt ? 1 : 0, l = [...i.keys()].filter((e) => n.agents[e] && e !== "human").sort((e, t) => o(t) - o(e) || i.get(e) - i.get(t));
			i.has("human") && l.push(Lr);
			let u = /* @__PURE__ */ new Map();
			for (let e of l) {
				let n = t.filter((t) => t.agent === e).sort((e, t) => e.from - t.from), r = [];
				for (let e of n) {
					let t = r.findIndex((t) => t <= e.from);
					t < 0 && (t = r.length), r[t] = e.to ?? 1e400, e.row = t;
				}
				u.set(e, Math.max(1, r.length));
			}
			let d = /* @__PURE__ */ new Map(), g = Cc;
			for (let e of l) d.set(e, g), g += 6 + u.get(e) * wc;
			let _ = g + 4;
			f.current = {
				W: c,
				H: _,
				t0: m,
				t1: p,
				x: e
			}, r.setAttribute("viewBox", `0 0 ${c} ${_}`), r.style.height = `${_ * s}px`;
			let y = [], b = l.map((e, t) => {
				let r = U(n, e);
				return `<pattern id="tl-live-${t}" patternUnits="userSpaceOnUse" width="7" height="7" patternTransform="rotate(45)"><rect width="7" height="7" style="fill:color-mix(in srgb, ${r} 34%, var(--surface))"/><rect width="3" height="7" style="fill:color-mix(in srgb, ${r} 58%, var(--surface))"/></pattern>`;
			});
			y.push(`<defs>${b.join("")}</defs>`);
			let x = new Map(l.map((e, t) => [e, t]));
			l.forEach((e, t) => {
				let r = d.get(e), i = 6 + u.get(e) * wc;
				t % 2 == 0 && y.push(`<rect class="lane" x="0" y="${r}" width="${c}" height="${i}"/>`), y.push(`<circle cx="10" cy="${r + 3 + wc / 2}" r="4" fill="${U(n, e)}"/><text class="lane-label" x="20" y="${r + 3 + wc / 2 + 4}">${H(n.agents[e].name.slice(0, 11))}</text>`);
			});
			let S = p - m, C = xc.find((e) => S / e <= 8) || xc[xc.length - 1];
			for (let t = Math.ceil(m / C) * C; t <= p; t += C) {
				let n = e(t), r = n < c - Tc - 34 ? `<text class="tick-label" x="${n + 3}" y="13">${ta(t)}</text>` : "";
				y.push(`<line class="tick" x1="${n}" x2="${n}" y1="16" y2="${_}"/>${r}`);
			}
			for (let r of t) {
				let t = d.get(r.agent);
				if (t === void 0) continue;
				let i = t + 4 + r.row * wc, a = Math.max(Sc, e(r.from)), o = Math.max(2, e(r.to ?? p) - a), s = Fi(n, r.block)?.name || r.block, c = r.to ? `color-mix(in srgb, ${U(n, r.agent)} 26%, var(--surface))` : `url(#tl-live-${x.get(r.agent)})`;
				y.push(`<g class="hold${r.to ? "" : " live"}"><rect x="${a}" y="${i}" width="${o}" height="11" rx="2" style="fill:${c}" data-tip="${H(`${V(n, r.agent)} in ${s}, ${ta(r.from)} to ${r.to ? ta(r.to) : "now"}`)}"></rect>${o > 40 ? `<text x="${a + 4}" y="${i + wc / 2 + 2}">${H(Ec(s, o))}</text>` : ""}</g>`);
			}
			for (let t of a) {
				if (t.ts < m) continue;
				let n = typeof t.agent == "string" ? t.agent : t.by, r = d.get(n);
				if (r === void 0) continue;
				let i = e(t.ts);
				t.type === "test" && !t.ok ? y.push(`<path class="mk-fail" d="M${i - 2.6} ${r - .6} l5.2 5.2 m0 -5.2 l-5.2 5.2" data-tip="${H(`Tests failed, ${ta(t.ts)}: ${t.summary || ""}`)}"></path>`) : t.type === "item.add" && t.item?.kind === "question" && y.push(`<path class="mk-ask" d="M${i} ${r - 1} l3 3 -3 3 -3 -3Z" data-tip="${H(`Asked, ${ta(t.ts)}: ${t.item.title}`)}"></path>`);
			}
			y.push(`<line class="now-line" x1="${e(p)}" x2="${e(p)}" y1="16" y2="${_}"/>`), y.push(`<rect class="past" id="tl-future" x="0" y="16" width="0" height="${_}"/>`), y.push(`<g id="tl-head"><line class="head-line" x1="0" x2="0" y1="14" y2="${_}"/><circle class="head-knob" cx="0" cy="14" r="4"/></g>`), r.innerHTML = y.join("");
		}
		let y = f.current;
		if (y?.x) {
			let t = y.x(Math.min(_, y.t1)), n = r.querySelector("#tl-head"), i = r.querySelector("#tl-future");
			n && n.setAttribute("transform", `translate(${t} 0)`), i && (i.setAttribute("x", String(t)), i.setAttribute("width", String(e.replayTs ? Math.max(0, y.x(y.t1) - t) : 0)));
		}
	});
	let b = (t) => {
		let n = f.current, r = d.current;
		if (!n || !r) return;
		let i = r.getBoundingClientRect(), a = (t.clientX - i.left) / i.width * n.W, o = n.t0 + (a - Sc) / (n.W - Sc - Tc) * (n.t1 - n.t0);
		o >= n.t1 - (n.t1 - n.t0) * .012 ? e.replay(null) : e.replay(Math.max(n.t0, o));
	};
	return /* @__PURE__ */ Q("section", {
		class: `timeline${g ? " folded" : ""}${s ? " resizing" : ""}`,
		id: "timeline",
		"aria-label": "Timeline",
		ref: l,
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
					let n = e.clientY, r = u.current?.offsetHeight || 0;
					c(!0);
					let i = (e) => _(r + (n - e.clientY), !1), a = () => {
						c(!1), _(u.current?.offsetHeight || 0, !0), t.removeEventListener("pointermove", i), t.removeEventListener("pointerup", a), t.removeEventListener("pointercancel", a);
					};
					t.addEventListener("pointermove", i), t.addEventListener("pointerup", a), t.addEventListener("pointercancel", a);
				},
				onDblClick: () => _(null, !0),
				onKeyDown: (e) => {
					(e.key === "ArrowUp" || e.key === "ArrowDown") && (e.preventDefault(), _((u.current?.offsetHeight || 0) + (e.key === "ArrowUp" ? 1 : -1) * (e.shiftKey ? 64 : 16), !0));
				}
			}),
			/* @__PURE__ */ Q("div", {
				class: "tl-head",
				children: [
					/* @__PURE__ */ Q("button", {
						class: "icon-btn",
						type: "button",
						"aria-label": r ? "Pause" : "Replay",
						onClick: () => r ? v() : y(),
						children: /* @__PURE__ */ Q($, { name: r ? "pause" : "play" })
					}),
					/* @__PURE__ */ Q("div", {
						class: "seg",
						role: "group",
						"aria-label": "Time range",
						children: bc.map(([e, r]) => /* @__PURE__ */ Q("button", {
							type: "button",
							"aria-pressed": String(r === t),
							onClick: () => {
								h.current = "", n(r);
							},
							children: e
						}, e))
					}),
					/* @__PURE__ */ Q("span", {
						class: "tl-time",
						hidden: !e.replayTs,
						children: e.replayTs ? ta(e.replayTs) : ""
					}),
					/* @__PURE__ */ Q("button", {
						class: "btn sm",
						type: "button",
						hidden: !e.replayTs,
						onClick: () => {
							v(), e.replay(null);
						},
						children: "Live"
					}),
					/* @__PURE__ */ Q("span", {
						class: "tl-readout",
						"aria-live": "polite",
						children: a
					}),
					/* @__PURE__ */ Q("button", {
						class: "icon-btn tl-fold",
						type: "button",
						"aria-label": g ? "Show the timeline" : "Hide the timeline",
						"aria-expanded": String(!g),
						onClick: () => {
							h.current = "", e.setTimelineFolded(!g);
						},
						children: /* @__PURE__ */ Q($, { name: "chev" })
					})
				]
			}),
			/* @__PURE__ */ Q("div", {
				class: "tl-body",
				ref: u,
				hidden: g,
				onPointerMove: (e) => {
					let t = e.target.closest?.("[data-tip]")?.getAttribute("data-tip") || "";
					t !== a && o(t);
				},
				onPointerLeave: () => o(""),
				children: /* @__PURE__ */ Q("svg", {
					class: "tl-svg",
					ref: d,
					onPointerDown: (e) => {
						if (f.current) {
							v(), m.current = !0;
							try {
								e.currentTarget.setPointerCapture(e.pointerId);
							} catch {}
							b(e);
						}
					},
					onPointerMove: (e) => m.current && b(e),
					onPointerUp: () => {
						m.current = !1;
					},
					onPointerCancel: () => {
						m.current = !1;
					}
				})
			})
		]
	});
}
// src/ui/components/TopBar.jsx
var Oc = {
	snapshot: "Snapshot",
	offline: "Reconnecting",
	connecting: "Connecting"
};
function kc({ onOpenSettings: e, onOpenHelp: t }) {
	let n = Oo(), r = Y(null), i = Y(null), a = Y(null);
	J(() => {
		let n = i.current;
		if (!n) return;
		let r = Sr({ buttons: [xr({
			title: "Help",
			icon: da("question"),
			onClick: (e) => t(e?.currentTarget || document.querySelector("button[aria-label=\"Help\"]"))
		}), xr({
			title: "Settings (Ctrl+,)",
			icon: pr.settings,
			onClick: () => e()
		})] });
		return n.replaceWith(r.el), () => {
			r.el.remove();
		};
	}, []), J(() => {
		let e = () => {
			r.current && document.documentElement.style.setProperty("--top-h", `${Math.round(r.current.getBoundingClientRect().bottom)}px`);
		};
		return e(), window.addEventListener("resize", e), () => window.removeEventListener("resize", e);
	}, []), J(() => Ea(Ca.search, () => document.activeElement === a.current, () => a.current?.blur()), []);
	let o = n.replayTs ? "replay" : n.connState || n.mode, s = o === "replay" ? `Replay ${ta(n.replayTs)}` : Oc[o] || o;
	return /* @__PURE__ */ Q("header", {
		class: "topbar",
		ref: r,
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
				class: `conn ${o}`,
				id: "conn",
				hidden: o === "live",
				children: [/* @__PURE__ */ Q("i", {}), /* @__PURE__ */ Q("span", { children: s })]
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
						ref: a,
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
										W(`${n.searchText.trim()} is in ${n.nameOf(e)}${t.holder ? `, reserved by ${V(n.live, t.holder)}` : ", free"}.`), n.select(e);
									} else W("No block covers that path yet; it shows under Unmapped files.");
								} else n.search.matches.size === 1 && n.select(e);
							}
						}
					}),
					/* @__PURE__ */ Q("kbd", { children: "/" })
				]
			}),
			/* @__PURE__ */ Q("div", {
				id: "app-tools",
				ref: i
			})
		]
	});
}
// src/ui/App.jsx
function Ac() {
	let e = Oo(), t = Y(null), n = () => [
		...Io ? [wr({
			label: "Desktop notifications",
			help: "Get a desktop notification when an agent asks you something or needs your permission, or edits a block another agent has reserved. Only while this tab isn’t in front.",
			get: Lo,
			set: Ro
		})] : [],
		wr({
			label: "Wake idle agents",
			help: "When an agent is sitting idle and something is waiting for it (your reply, work you gave it, or the next queued task), QueueBox gets it going. Once per idle spell it also asks the agent to look over the board and suggest who should take what. Works for agents started with qb run. When off, idle agents wait until you prompt them. Applies to everyone using this board.",
			get: () => Z.board?.nudgeIdle !== !1,
			set: (e) => Z.boardOp({
				op: "settings",
				nudgeIdle: e
			}, e ? "The board will wake idle agents when work waits for them." : "Idle agents stay stopped until their next prompt.")
		}),
		wr({
			label: "Auto-apply suggestions",
			help: "When an agent suggests who should take what, the board applies it right away, as your Apply would, except for work someone is already doing and items another suggestion moved first; those stay a suggestion for you. Each one shows in Needs you with Undo for 10 minutes. Applies to everyone using this board.",
			get: () => Z.board?.autoApply === !0,
			set: (e) => Z.boardOp({
				op: "settings",
				autoApply: e
			}, e ? "The board applies agents' suggestions as they land." : "Suggestions wait for you again.")
		}),
		wr({
			label: "Wait for context",
			help: "Normally the next queued task goes straight to whichever agent is free. When this is on, a task can wait up to 10 minutes for a busy agent who has done far more work in that part of the code than anyone free. Applies to everyone using this board.",
			get: () => (Z.board?.waitForContext || 0) > 0,
			set: (e) => Z.boardOp({
				op: "settings",
				waitForContext: e ? 10 : 0
			}, e ? "Queued work waits up to 10 minutes for the agent who knows it." : "Queued work goes to a free agent at once.")
		}),
		wr({
			label: "Active blocks only",
			help: "Hide the quiet blocks. The map keeps only blocks that are reserved, queued, recently edited, failing a test, or changed on a branch.",
			get: () => !!Z.activeOnly,
			set: (e) => Z.setActiveOnly(e)
		})
	], r = () => {
		Dr({ sections: [{
			title: "Board",
			rows: n()
		}] });
	};
	return J(() => {
		document.body.dataset.lens = e.lens, document.body.classList.toggle("replaying", !!e.replayTs);
	}, [e.lens, e.replayTs]), J(() => {
		Z.dnd = ns(Z);
		let e = z.subscribe(() => Z.render()), t = Ea(Ca.menu + 10, () => !!document.querySelector(".solenoid-settings"), () => document.querySelector(".solenoid-settings__close")?.click()), n = (e) => {
			(e.isComposing || e.keyCode === 229) && e.key === "Enter" && e.stopImmediatePropagation();
		}, i = (e) => {
			if (e.key === "," && (e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && !document.querySelector(".solenoid-settings")) {
				e.preventDefault(), r();
				return;
			}
			let t = e.target.closest?.("input,textarea,select");
			e.key === "?" && !t && !e.ctrlKey && !e.metaKey && !e.altKey ? (e.preventDefault(), js(document.querySelector("button[aria-label=\"Help\"]"))) : e.key === "/" && !t ? (e.preventDefault(), document.getElementById("search")?.focus()) : (e.key === "t" || e.key === "T") && !t && !e.ctrlKey && !e.metaKey && !e.altKey ? Z.mapApi?.tidy?.() : e.key !== "n" && e.key !== "N" || t || e.ctrlKey || e.metaKey || e.altKey || Z.mode !== "live" || (e.preventDefault(), Z.openNewItem(document.getElementById("new-item")));
		};
		return document.addEventListener("keydown", n, !0), document.addEventListener("keydown", i), () => {
			Z.dnd?.destroy?.(), Z.dnd = null, e?.(), t(), document.removeEventListener("keydown", n, !0), document.removeEventListener("keydown", i);
		};
	}, []), /* @__PURE__ */ Q(y, { children: [
		/* @__PURE__ */ Q("div", {
			class: "app",
			id: "app",
			children: [
				/* @__PURE__ */ Q(tc, {
					onOpenSettings: r,
					onOpenHelp: js
				}),
				/* @__PURE__ */ Q(kc, {
					onOpenSettings: r,
					onOpenHelp: js
				}),
				/* @__PURE__ */ Q(cs, {}),
				/* @__PURE__ */ Q(ec, { onRegisterTileMenu: (e) => t.current = e }),
				/* @__PURE__ */ Q(hc, { onTileMenu: (...e) => t.current?.(...e) }),
				/* @__PURE__ */ Q(ps, {}),
				/* @__PURE__ */ Q(Dc, {})
			]
		}),
		/* @__PURE__ */ Q(yc, {}),
		/* @__PURE__ */ Q(Ms, {}),
		/* @__PURE__ */ Q(Ps, {})
	] });
}
// src/ui/main.jsx
Ir({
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
var jc = document.getElementById("app"), Mc = document.getElementById("scrim"), Nc = document.getElementById("tethers");
Mc?.remove(), Nc?.remove();
var Pc = document.createElement("div");
Pc.id = "root", Pc.style.display = "contents", jc ? jc.replaceWith(Pc) : document.body.append(Pc), ie(/* @__PURE__ */ Q(Ac, {}), Pc), Pa(), Sa(() => Z.viewNow && Z.replayTs ? Z.replayTs : Date.now()), es(), window.queuebox = Z;
