var Fe = (t) => {
  throw TypeError(t);
};
var _e = (t, e, i) => e.has(t) || Fe("Cannot " + i);
var R = (t, e, i) => (_e(t, e, "read from private field"), i ? i.call(t) : e.get(t)), Ee = (t, e, i) => e.has(t) ? Fe("Cannot add the same private member more than once") : e instanceof WeakSet ? e.add(t) : e.set(t, i), Ze = (t, e, i, r) => (_e(t, e, "write to private field"), r ? r.call(t, i) : e.set(t, i), i), Me = (t, e, i) => (_e(t, e, "access private method"), i);
/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const de = globalThis, Oe = de.ShadowRoot && (de.ShadyCSS === void 0 || de.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, Be = Symbol(), qe = /* @__PURE__ */ new WeakMap();
let dt = class {
  constructor(e, i, r) {
    if (this._$cssResult$ = !0, r !== Be) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = e, this.t = i;
  }
  get styleSheet() {
    let e = this.o;
    const i = this.t;
    if (Oe && e === void 0) {
      const r = i !== void 0 && i.length === 1;
      r && (e = qe.get(i)), e === void 0 && ((this.o = e = new CSSStyleSheet()).replaceSync(this.cssText), r && qe.set(i, e));
    }
    return e;
  }
  toString() {
    return this.cssText;
  }
};
const zt = (t) => new dt(typeof t == "string" ? t : t + "", void 0, Be), Ue = (t, ...e) => {
  const i = t.length === 1 ? t[0] : e.reduce((r, s, n) => r + ((o) => {
    if (o._$cssResult$ === !0) return o.cssText;
    if (typeof o == "number") return o;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + o + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(s) + t[n + 1], t[0]);
  return new dt(i, t, Be);
}, Ht = (t, e) => {
  if (Oe) t.adoptedStyleSheets = e.map((i) => i instanceof CSSStyleSheet ? i : i.styleSheet);
  else for (const i of e) {
    const r = document.createElement("style"), s = de.litNonce;
    s !== void 0 && r.setAttribute("nonce", s), r.textContent = i.cssText, t.appendChild(r);
  }
}, Qe = Oe ? (t) => t : (t) => t instanceof CSSStyleSheet ? ((e) => {
  let i = "";
  for (const r of e.cssRules) i += r.cssText;
  return zt(i);
})(t) : t;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { is: kt, defineProperty: Tt, getOwnPropertyDescriptor: Rt, getOwnPropertyNames: It, getOwnPropertySymbols: Ot, getPrototypeOf: Bt } = Object, M = globalThis, Ke = M.trustedTypes, Ut = Ke ? Ke.emptyScript : "", Ce = M.reactiveElementPolyfillSupport, Z = (t, e) => t, me = { toAttribute(t, e) {
  switch (e) {
    case Boolean:
      t = t ? Ut : null;
      break;
    case Object:
    case Array:
      t = t == null ? t : JSON.stringify(t);
  }
  return t;
}, fromAttribute(t, e) {
  let i = t;
  switch (e) {
    case Boolean:
      i = t !== null;
      break;
    case Number:
      i = t === null ? null : Number(t);
      break;
    case Object:
    case Array:
      try {
        i = JSON.parse(t);
      } catch {
        i = null;
      }
  }
  return i;
} }, Ne = (t, e) => !kt(t, e), Xe = { attribute: !0, type: String, converter: me, reflect: !1, useDefault: !1, hasChanged: Ne };
Symbol.metadata ?? (Symbol.metadata = Symbol("metadata")), M.litPropertyMetadata ?? (M.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
let O = class extends HTMLElement {
  static addInitializer(e) {
    this._$Ei(), (this.l ?? (this.l = [])).push(e);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(e, i = Xe) {
    if (i.state && (i.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(e) && ((i = Object.create(i)).wrapped = !0), this.elementProperties.set(e, i), !i.noAccessor) {
      const r = Symbol(), s = this.getPropertyDescriptor(e, r, i);
      s !== void 0 && Tt(this.prototype, e, s);
    }
  }
  static getPropertyDescriptor(e, i, r) {
    const { get: s, set: n } = Rt(this.prototype, e) ?? { get() {
      return this[i];
    }, set(o) {
      this[i] = o;
    } };
    return { get: s, set(o) {
      const l = s == null ? void 0 : s.call(this);
      n == null || n.call(this, o), this.requestUpdate(e, l, r);
    }, configurable: !0, enumerable: !0 };
  }
  static getPropertyOptions(e) {
    return this.elementProperties.get(e) ?? Xe;
  }
  static _$Ei() {
    if (this.hasOwnProperty(Z("elementProperties"))) return;
    const e = Bt(this);
    e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(Z("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(Z("properties"))) {
      const i = this.properties, r = [...It(i), ...Ot(i)];
      for (const s of r) this.createProperty(s, i[s]);
    }
    const e = this[Symbol.metadata];
    if (e !== null) {
      const i = litPropertyMetadata.get(e);
      if (i !== void 0) for (const [r, s] of i) this.elementProperties.set(r, s);
    }
    this._$Eh = /* @__PURE__ */ new Map();
    for (const [i, r] of this.elementProperties) {
      const s = this._$Eu(i, r);
      s !== void 0 && this._$Eh.set(s, i);
    }
    this.elementStyles = this.finalizeStyles(this.styles);
  }
  static finalizeStyles(e) {
    const i = [];
    if (Array.isArray(e)) {
      const r = new Set(e.flat(1 / 0).reverse());
      for (const s of r) i.unshift(Qe(s));
    } else e !== void 0 && i.push(Qe(e));
    return i;
  }
  static _$Eu(e, i) {
    const r = i.attribute;
    return r === !1 ? void 0 : typeof r == "string" ? r : typeof e == "string" ? e.toLowerCase() : void 0;
  }
  constructor() {
    super(), this._$Ep = void 0, this.isUpdatePending = !1, this.hasUpdated = !1, this._$Em = null, this._$Ev();
  }
  _$Ev() {
    var e;
    this._$ES = new Promise((i) => this.enableUpdating = i), this._$AL = /* @__PURE__ */ new Map(), this._$E_(), this.requestUpdate(), (e = this.constructor.l) == null || e.forEach((i) => i(this));
  }
  addController(e) {
    var i;
    (this._$EO ?? (this._$EO = /* @__PURE__ */ new Set())).add(e), this.renderRoot !== void 0 && this.isConnected && ((i = e.hostConnected) == null || i.call(e));
  }
  removeController(e) {
    var i;
    (i = this._$EO) == null || i.delete(e);
  }
  _$E_() {
    const e = /* @__PURE__ */ new Map(), i = this.constructor.elementProperties;
    for (const r of i.keys()) this.hasOwnProperty(r) && (e.set(r, this[r]), delete this[r]);
    e.size > 0 && (this._$Ep = e);
  }
  createRenderRoot() {
    const e = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
    return Ht(e, this.constructor.elementStyles), e;
  }
  connectedCallback() {
    var e;
    this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this.enableUpdating(!0), (e = this._$EO) == null || e.forEach((i) => {
      var r;
      return (r = i.hostConnected) == null ? void 0 : r.call(i);
    });
  }
  enableUpdating(e) {
  }
  disconnectedCallback() {
    var e;
    (e = this._$EO) == null || e.forEach((i) => {
      var r;
      return (r = i.hostDisconnected) == null ? void 0 : r.call(i);
    });
  }
  attributeChangedCallback(e, i, r) {
    this._$AK(e, r);
  }
  _$ET(e, i) {
    var n;
    const r = this.constructor.elementProperties.get(e), s = this.constructor._$Eu(e, r);
    if (s !== void 0 && r.reflect === !0) {
      const o = (((n = r.converter) == null ? void 0 : n.toAttribute) !== void 0 ? r.converter : me).toAttribute(i, r.type);
      this._$Em = e, o == null ? this.removeAttribute(s) : this.setAttribute(s, o), this._$Em = null;
    }
  }
  _$AK(e, i) {
    var n, o;
    const r = this.constructor, s = r._$Eh.get(e);
    if (s !== void 0 && this._$Em !== s) {
      const l = r.getPropertyOptions(s), a = typeof l.converter == "function" ? { fromAttribute: l.converter } : ((n = l.converter) == null ? void 0 : n.fromAttribute) !== void 0 ? l.converter : me;
      this._$Em = s;
      const d = a.fromAttribute(i, l.type);
      this[s] = d ?? ((o = this._$Ej) == null ? void 0 : o.get(s)) ?? d, this._$Em = null;
    }
  }
  requestUpdate(e, i, r, s = !1, n) {
    var o;
    if (e !== void 0) {
      const l = this.constructor;
      if (s === !1 && (n = this[e]), r ?? (r = l.getPropertyOptions(e)), !((r.hasChanged ?? Ne)(n, i) || r.useDefault && r.reflect && n === ((o = this._$Ej) == null ? void 0 : o.get(e)) && !this.hasAttribute(l._$Eu(e, r)))) return;
      this.C(e, i, r);
    }
    this.isUpdatePending === !1 && (this._$ES = this._$EP());
  }
  C(e, i, { useDefault: r, reflect: s, wrapped: n }, o) {
    r && !(this._$Ej ?? (this._$Ej = /* @__PURE__ */ new Map())).has(e) && (this._$Ej.set(e, o ?? i ?? this[e]), n !== !0 || o !== void 0) || (this._$AL.has(e) || (this.hasUpdated || r || (i = void 0), this._$AL.set(e, i)), s === !0 && this._$Em !== e && (this._$Eq ?? (this._$Eq = /* @__PURE__ */ new Set())).add(e));
  }
  async _$EP() {
    this.isUpdatePending = !0;
    try {
      await this._$ES;
    } catch (i) {
      Promise.reject(i);
    }
    const e = this.scheduleUpdate();
    return e != null && await e, !this.isUpdatePending;
  }
  scheduleUpdate() {
    return this.performUpdate();
  }
  performUpdate() {
    var r;
    if (!this.isUpdatePending) return;
    if (!this.hasUpdated) {
      if (this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this._$Ep) {
        for (const [n, o] of this._$Ep) this[n] = o;
        this._$Ep = void 0;
      }
      const s = this.constructor.elementProperties;
      if (s.size > 0) for (const [n, o] of s) {
        const { wrapped: l } = o, a = this[n];
        l !== !0 || this._$AL.has(n) || a === void 0 || this.C(n, void 0, o, a);
      }
    }
    let e = !1;
    const i = this._$AL;
    try {
      e = this.shouldUpdate(i), e ? (this.willUpdate(i), (r = this._$EO) == null || r.forEach((s) => {
        var n;
        return (n = s.hostUpdate) == null ? void 0 : n.call(s);
      }), this.update(i)) : this._$EM();
    } catch (s) {
      throw e = !1, this._$EM(), s;
    }
    e && this._$AE(i);
  }
  willUpdate(e) {
  }
  _$AE(e) {
    var i;
    (i = this._$EO) == null || i.forEach((r) => {
      var s;
      return (s = r.hostUpdated) == null ? void 0 : s.call(r);
    }), this.hasUpdated || (this.hasUpdated = !0, this.firstUpdated(e)), this.updated(e);
  }
  _$EM() {
    this._$AL = /* @__PURE__ */ new Map(), this.isUpdatePending = !1;
  }
  get updateComplete() {
    return this.getUpdateComplete();
  }
  getUpdateComplete() {
    return this._$ES;
  }
  shouldUpdate(e) {
    return !0;
  }
  update(e) {
    this._$Eq && (this._$Eq = this._$Eq.forEach((i) => this._$ET(i, this[i]))), this._$EM();
  }
  updated(e) {
  }
  firstUpdated(e) {
  }
};
O.elementStyles = [], O.shadowRootOptions = { mode: "open" }, O[Z("elementProperties")] = /* @__PURE__ */ new Map(), O[Z("finalized")] = /* @__PURE__ */ new Map(), Ce == null || Ce({ ReactiveElement: O }), (M.reactiveElementVersions ?? (M.reactiveElementVersions = [])).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const q = globalThis, Je = (t) => t, ge = q.trustedTypes, et = ge ? ge.createPolicy("lit-html", { createHTML: (t) => t }) : void 0, ht = "$lit$", E = `lit$${Math.random().toFixed(9).slice(2)}$`, ut = "?" + E, Nt = `<${ut}>`, z = document, X = () => z.createComment(""), J = (t) => t === null || typeof t != "object" && typeof t != "function", Le = Array.isArray, Lt = (t) => Le(t) || typeof (t == null ? void 0 : t[Symbol.iterator]) == "function", $e = `[ 	
\f\r]`, Y = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, tt = /-->/g, it = />/g, $ = RegExp(`>|${$e}(?:([^\\s"'>=/]+)(${$e}*=${$e}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), rt = /'/g, st = /"/g, pt = /^(?:script|style|textarea|title)$/i, Gt = (t) => (e, ...i) => ({ _$litType$: t, strings: e, values: i }), C = Gt(1), L = Symbol.for("lit-noChange"), u = Symbol.for("lit-nothing"), nt = /* @__PURE__ */ new WeakMap(), D = z.createTreeWalker(z, 129);
function ft(t, e) {
  if (!Le(t) || !t.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return et !== void 0 ? et.createHTML(e) : e;
}
const Wt = (t, e) => {
  const i = t.length - 1, r = [];
  let s, n = e === 2 ? "<svg>" : e === 3 ? "<math>" : "", o = Y;
  for (let l = 0; l < i; l++) {
    const a = t[l];
    let d, h, c = -1, w = 0;
    for (; w < a.length && (o.lastIndex = w, h = o.exec(a), h !== null); ) w = o.lastIndex, o === Y ? h[1] === "!--" ? o = tt : h[1] !== void 0 ? o = it : h[2] !== void 0 ? (pt.test(h[2]) && (s = RegExp("</" + h[2], "g")), o = $) : h[3] !== void 0 && (o = $) : o === $ ? h[0] === ">" ? (o = s ?? Y, c = -1) : h[1] === void 0 ? c = -2 : (c = o.lastIndex - h[2].length, d = h[1], o = h[3] === void 0 ? $ : h[3] === '"' ? st : rt) : o === st || o === rt ? o = $ : o === tt || o === it ? o = Y : (o = $, s = void 0);
    const _ = o === $ && t[l + 1].startsWith("/>") ? " " : "";
    n += o === Y ? a + Nt : c >= 0 ? (r.push(d), a.slice(0, c) + ht + a.slice(c) + E + _) : a + E + (c === -2 ? l : _);
  }
  return [ft(t, n + (t[i] || "<?>") + (e === 2 ? "</svg>" : e === 3 ? "</math>" : "")), r];
};
class ee {
  constructor({ strings: e, _$litType$: i }, r) {
    let s;
    this.parts = [];
    let n = 0, o = 0;
    const l = e.length - 1, a = this.parts, [d, h] = Wt(e, i);
    if (this.el = ee.createElement(d, r), D.currentNode = this.el.content, i === 2 || i === 3) {
      const c = this.el.content.firstChild;
      c.replaceWith(...c.childNodes);
    }
    for (; (s = D.nextNode()) !== null && a.length < l; ) {
      if (s.nodeType === 1) {
        if (s.hasAttributes()) for (const c of s.getAttributeNames()) if (c.endsWith(ht)) {
          const w = h[o++], _ = s.getAttribute(c).split(E), le = /([.?@])?(.*)/.exec(w);
          a.push({ type: 1, index: n, name: le[2], strings: _, ctor: le[1] === "." ? Vt : le[1] === "?" ? Yt : le[1] === "@" ? Ft : ve }), s.removeAttribute(c);
        } else c.startsWith(E) && (a.push({ type: 6, index: n }), s.removeAttribute(c));
        if (pt.test(s.tagName)) {
          const c = s.textContent.split(E), w = c.length - 1;
          if (w > 0) {
            s.textContent = ge ? ge.emptyScript : "";
            for (let _ = 0; _ < w; _++) s.append(c[_], X()), D.nextNode(), a.push({ type: 2, index: ++n });
            s.append(c[w], X());
          }
        }
      } else if (s.nodeType === 8) if (s.data === ut) a.push({ type: 2, index: n });
      else {
        let c = -1;
        for (; (c = s.data.indexOf(E, c + 1)) !== -1; ) a.push({ type: 7, index: n }), c += E.length - 1;
      }
      n++;
    }
  }
  static createElement(e, i) {
    const r = z.createElement("template");
    return r.innerHTML = e, r;
  }
}
function G(t, e, i = t, r) {
  var o, l;
  if (e === L) return e;
  let s = r !== void 0 ? (o = i._$Co) == null ? void 0 : o[r] : i._$Cl;
  const n = J(e) ? void 0 : e._$litDirective$;
  return (s == null ? void 0 : s.constructor) !== n && ((l = s == null ? void 0 : s._$AO) == null || l.call(s, !1), n === void 0 ? s = void 0 : (s = new n(t), s._$AT(t, i, r)), r !== void 0 ? (i._$Co ?? (i._$Co = []))[r] = s : i._$Cl = s), s !== void 0 && (e = G(t, s._$AS(t, e.values), s, r)), e;
}
class jt {
  constructor(e, i) {
    this._$AV = [], this._$AN = void 0, this._$AD = e, this._$AM = i;
  }
  get parentNode() {
    return this._$AM.parentNode;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  u(e) {
    const { el: { content: i }, parts: r } = this._$AD, s = ((e == null ? void 0 : e.creationScope) ?? z).importNode(i, !0);
    D.currentNode = s;
    let n = D.nextNode(), o = 0, l = 0, a = r[0];
    for (; a !== void 0; ) {
      if (o === a.index) {
        let d;
        a.type === 2 ? d = new re(n, n.nextSibling, this, e) : a.type === 1 ? d = new a.ctor(n, a.name, a.strings, this, e) : a.type === 6 && (d = new Zt(n, this, e)), this._$AV.push(d), a = r[++l];
      }
      o !== (a == null ? void 0 : a.index) && (n = D.nextNode(), o++);
    }
    return D.currentNode = z, s;
  }
  p(e) {
    let i = 0;
    for (const r of this._$AV) r !== void 0 && (r.strings !== void 0 ? (r._$AI(e, r, i), i += r.strings.length - 2) : r._$AI(e[i])), i++;
  }
}
class re {
  get _$AU() {
    var e;
    return ((e = this._$AM) == null ? void 0 : e._$AU) ?? this._$Cv;
  }
  constructor(e, i, r, s) {
    this.type = 2, this._$AH = u, this._$AN = void 0, this._$AA = e, this._$AB = i, this._$AM = r, this.options = s, this._$Cv = (s == null ? void 0 : s.isConnected) ?? !0;
  }
  get parentNode() {
    let e = this._$AA.parentNode;
    const i = this._$AM;
    return i !== void 0 && (e == null ? void 0 : e.nodeType) === 11 && (e = i.parentNode), e;
  }
  get startNode() {
    return this._$AA;
  }
  get endNode() {
    return this._$AB;
  }
  _$AI(e, i = this) {
    e = G(this, e, i), J(e) ? e === u || e == null || e === "" ? (this._$AH !== u && this._$AR(), this._$AH = u) : e !== this._$AH && e !== L && this._(e) : e._$litType$ !== void 0 ? this.$(e) : e.nodeType !== void 0 ? this.T(e) : Lt(e) ? this.k(e) : this._(e);
  }
  O(e) {
    return this._$AA.parentNode.insertBefore(e, this._$AB);
  }
  T(e) {
    this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
  }
  _(e) {
    this._$AH !== u && J(this._$AH) ? this._$AA.nextSibling.data = e : this.T(z.createTextNode(e)), this._$AH = e;
  }
  $(e) {
    var n;
    const { values: i, _$litType$: r } = e, s = typeof r == "number" ? this._$AC(e) : (r.el === void 0 && (r.el = ee.createElement(ft(r.h, r.h[0]), this.options)), r);
    if (((n = this._$AH) == null ? void 0 : n._$AD) === s) this._$AH.p(i);
    else {
      const o = new jt(s, this), l = o.u(this.options);
      o.p(i), this.T(l), this._$AH = o;
    }
  }
  _$AC(e) {
    let i = nt.get(e.strings);
    return i === void 0 && nt.set(e.strings, i = new ee(e)), i;
  }
  k(e) {
    Le(this._$AH) || (this._$AH = [], this._$AR());
    const i = this._$AH;
    let r, s = 0;
    for (const n of e) s === i.length ? i.push(r = new re(this.O(X()), this.O(X()), this, this.options)) : r = i[s], r._$AI(n), s++;
    s < i.length && (this._$AR(r && r._$AB.nextSibling, s), i.length = s);
  }
  _$AR(e = this._$AA.nextSibling, i) {
    var r;
    for ((r = this._$AP) == null ? void 0 : r.call(this, !1, !0, i); e !== this._$AB; ) {
      const s = Je(e).nextSibling;
      Je(e).remove(), e = s;
    }
  }
  setConnected(e) {
    var i;
    this._$AM === void 0 && (this._$Cv = e, (i = this._$AP) == null || i.call(this, e));
  }
}
class ve {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(e, i, r, s, n) {
    this.type = 1, this._$AH = u, this._$AN = void 0, this.element = e, this.name = i, this._$AM = s, this.options = n, r.length > 2 || r[0] !== "" || r[1] !== "" ? (this._$AH = Array(r.length - 1).fill(new String()), this.strings = r) : this._$AH = u;
  }
  _$AI(e, i = this, r, s) {
    const n = this.strings;
    let o = !1;
    if (n === void 0) e = G(this, e, i, 0), o = !J(e) || e !== this._$AH && e !== L, o && (this._$AH = e);
    else {
      const l = e;
      let a, d;
      for (e = n[0], a = 0; a < n.length - 1; a++) d = G(this, l[r + a], i, a), d === L && (d = this._$AH[a]), o || (o = !J(d) || d !== this._$AH[a]), d === u ? e = u : e !== u && (e += (d ?? "") + n[a + 1]), this._$AH[a] = d;
    }
    o && !s && this.j(e);
  }
  j(e) {
    e === u ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
  }
}
class Vt extends ve {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(e) {
    this.element[this.name] = e === u ? void 0 : e;
  }
}
class Yt extends ve {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(e) {
    this.element.toggleAttribute(this.name, !!e && e !== u);
  }
}
class Ft extends ve {
  constructor(e, i, r, s, n) {
    super(e, i, r, s, n), this.type = 5;
  }
  _$AI(e, i = this) {
    if ((e = G(this, e, i, 0) ?? u) === L) return;
    const r = this._$AH, s = e === u && r !== u || e.capture !== r.capture || e.once !== r.once || e.passive !== r.passive, n = e !== u && (r === u || s);
    s && this.element.removeEventListener(this.name, this, r), n && this.element.addEventListener(this.name, this, e), this._$AH = e;
  }
  handleEvent(e) {
    var i;
    typeof this._$AH == "function" ? this._$AH.call(((i = this.options) == null ? void 0 : i.host) ?? this.element, e) : this._$AH.handleEvent(e);
  }
}
class Zt {
  constructor(e, i, r) {
    this.element = e, this.type = 6, this._$AN = void 0, this._$AM = i, this.options = r;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(e) {
    G(this, e);
  }
}
const Se = q.litHtmlPolyfillSupport;
Se == null || Se(ee, re), (q.litHtmlVersions ?? (q.litHtmlVersions = [])).push("3.3.3");
const qt = (t, e, i) => {
  const r = (i == null ? void 0 : i.renderBefore) ?? e;
  let s = r._$litPart$;
  if (s === void 0) {
    const n = (i == null ? void 0 : i.renderBefore) ?? null;
    r._$litPart$ = s = new re(e.insertBefore(X(), n), n, void 0, i ?? {});
  }
  return s._$AI(t), s;
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const P = globalThis;
class U extends O {
  constructor() {
    super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
  }
  createRenderRoot() {
    var i;
    const e = super.createRenderRoot();
    return (i = this.renderOptions).renderBefore ?? (i.renderBefore = e.firstChild), e;
  }
  update(e) {
    const i = this.render();
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = qt(i, this.renderRoot, this.renderOptions);
  }
  connectedCallback() {
    var e;
    super.connectedCallback(), (e = this._$Do) == null || e.setConnected(!0);
  }
  disconnectedCallback() {
    var e;
    super.disconnectedCallback(), (e = this._$Do) == null || e.setConnected(!1);
  }
  render() {
    return L;
  }
}
var ct;
U._$litElement$ = !0, U.finalized = !0, (ct = P.litElementHydrateSupport) == null || ct.call(P, { LitElement: U });
const De = P.litElementPolyfillSupport;
De == null || De({ LitElement: U });
(P.litElementVersions ?? (P.litElementVersions = [])).push("4.2.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const mt = (t) => (e, i) => {
  i !== void 0 ? i.addInitializer(() => {
    customElements.define(t, e);
  }) : customElements.define(t, e);
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Qt = { attribute: !0, type: String, converter: me, reflect: !1, hasChanged: Ne }, Kt = (t = Qt, e, i) => {
  const { kind: r, metadata: s } = i;
  let n = globalThis.litPropertyMetadata.get(s);
  if (n === void 0 && globalThis.litPropertyMetadata.set(s, n = /* @__PURE__ */ new Map()), r === "setter" && ((t = Object.create(t)).wrapped = !0), n.set(i.name, t), r === "accessor") {
    const { name: o } = i;
    return { set(l) {
      const a = e.get.call(this);
      e.set.call(this, l), this.requestUpdate(o, a, t, !0, l);
    }, init(l) {
      return l !== void 0 && this.C(o, void 0, t, l), l;
    } };
  }
  if (r === "setter") {
    const { name: o } = i;
    return function(l) {
      const a = this[o];
      e.call(this, l), this.requestUpdate(o, a, t, !0, l);
    };
  }
  throw Error("Unsupported decorator location: " + r);
};
function se(t) {
  return (e, i) => typeof i == "object" ? Kt(t, e, i) : ((r, s, n) => {
    const o = s.hasOwnProperty(n);
    return s.constructor.createProperty(n, r), o ? Object.getOwnPropertyDescriptor(s, n) : void 0;
  })(t, e, i);
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
function be(t) {
  return se({ ...t, state: !0, attribute: !1 });
}
const Xt = "data:image/png;base64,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", ot = 0, Jt = 100;
function gt(t) {
  return Number.isNaN(t) ? ot : Math.min(Jt, Math.max(ot, t));
}
function ei(t, e, i) {
  if (e < 0 || e >= t.length || i === 0)
    return t.map((s) => ({ ...s }));
  const r = t[e].group;
  return t.map((s) => s.group !== r ? { ...s } : {
    ...s,
    volume: gt(s.volume + i)
  });
}
function ti(t, e, i) {
  if (e < 0 || e >= t.length)
    return t.map((o) => ({ ...o }));
  const r = t[e].volume, n = gt(i) - r;
  return ei(t, e, n);
}
function ii(t, e, i) {
  if (e < 0 || e >= t.length)
    return t.map((s) => ({ ...s }));
  const r = t.find(
    (s, n) => n !== e && s.group === i
  );
  return t.map((s, n) => n !== e ? { ...s } : {
    ...s,
    group: i,
    source: (r == null ? void 0 : r.source) ?? s.source
  });
}
var y, ie, Pe;
class ri extends HTMLElement {
  constructor() {
    super(...arguments);
    Ee(this, ie);
    Ee(this, y, null);
  }
  static get observedAttributes() {
    return ["header"];
  }
  get header() {
    return this.getAttribute("header");
  }
  set header(i) {
    if (i == null || i === "") {
      this.removeAttribute("header");
      return;
    }
    this.setAttribute("header", i);
  }
  connectedCallback() {
    if (this.shadowRoot)
      return;
    const i = this.attachShadow({ mode: "open" });
    i.innerHTML = `
      <style>
        :host {
          display: block;
          background: var(
            --ha-card-background,
            var(--card-background-color, #1a1c1e)
          );
          border-radius: var(--ha-card-border-radius, 12px);
          border: var(--ha-card-border-width, 1px) solid
            var(--ha-card-border-color, var(--divider-color, #3a3d42));
          box-shadow: var(--ha-card-box-shadow, none);
          color: var(--primary-text-color, #f0f0f0);
          overflow: visible;
        }
        .header {
          display: none;
          margin: 0;
          padding: 16px 16px 0;
          font-size: var(--ha-card-header-font-size, 1.2em);
          color: var(--ha-card-header-color, var(--primary-text-color, #f0f0f0));
          font-weight: 500;
        }
        .header[data-visible] {
          display: block;
        }
        .content {
          display: block;
        }
      </style>
      <h1 class="header" part="header"></h1>
      <div class="content"><slot></slot></div>
    `, Ze(this, y, i.querySelector(".header")), Me(this, ie, Pe).call(this);
  }
  attributeChangedCallback() {
    Me(this, ie, Pe).call(this);
  }
}
y = new WeakMap(), ie = new WeakSet(), Pe = function() {
  if (!R(this, y))
    return;
  const i = this.getAttribute("header");
  i ? (R(this, y).textContent = i, R(this, y).setAttribute("data-visible", "")) : (R(this, y).textContent = "", R(this, y).removeAttribute("data-visible"));
};
function si() {
  customElements.get("ha-card") || customElements.define("ha-card", ri);
}
const Q = [
  "a",
  "b",
  "c",
  "d",
  "e",
  "f"
];
function Ge(t) {
  const e = Math.max(1, Math.min(Q.length, Math.floor(t)));
  return Q.slice(0, e);
}
const At = "episode_rsp", ce = ["None", "Sonos"], ni = {
  A: "a",
  B: "b",
  C: "c",
  D: "d",
  E: "e",
  F: "f"
};
function he() {
  return [
    {
      id: "zone-1",
      name: "Zone 1",
      power: !0,
      source: "Sonos",
      volume: 70,
      group: "a",
      sources: [...ce]
    },
    {
      id: "zone-2",
      name: "Zone 2",
      power: !0,
      source: "Sonos",
      volume: 55,
      group: "b",
      sources: [...ce]
    },
    {
      id: "zone-3",
      name: "Zone 3",
      power: !0,
      source: "Sonos",
      volume: 40,
      group: "c",
      sources: [...ce]
    },
    {
      id: "zone-4",
      name: "Zone 4",
      power: !0,
      source: "Sonos",
      volume: 40,
      group: "c",
      sources: [...ce]
    }
  ];
}
function ze(t) {
  return t.map((e) => ({
    ...e,
    sources: [...e.sources]
  }));
}
function oi(t) {
  if (typeof t == "string") {
    const e = t.toLowerCase();
    if (Q.includes(e))
      return e;
    const i = ni[t.toUpperCase()];
    if (i)
      return i;
  }
  return typeof t == "number" && t >= 0 && t < Q.length ? Q[t] : "a";
}
function ai(t) {
  return t.toUpperCase();
}
function li(t, e) {
  var n, o, l;
  if ((n = e.entities) != null && n.length)
    return [...e.entities];
  const i = e.entity;
  if (!i || !(t != null && t.states[i]))
    return [];
  const r = (l = (o = t.entities) == null ? void 0 : o[i]) == null ? void 0 : l.device_id;
  if (!r || !t.entities)
    return [i];
  const s = Object.values(t.entities).filter((a) => {
    var d;
    return !((d = a == null ? void 0 : a.entity_id) != null && d.startsWith("media_player.")) || a.device_id !== r || a.disabled_by || a.hidden_by || a.platform && a.platform !== At ? !1 : !!t.states[a.entity_id];
  }).map((a) => a.entity_id);
  return s.length ? s : [i];
}
function ci(t) {
  const e = t.attributes.volume_level;
  return typeof e != "number" || Number.isNaN(e) ? 0 : Math.round(Math.min(1, Math.max(0, e)) * 100);
}
function di(t) {
  const e = t.attributes.source_list;
  if (Array.isArray(e) && e.length)
    return e.map(String);
  const i = t.attributes.source;
  return i ? [String(i)] : ["None"];
}
const hi = /^(?:EA-RSP(?:-\d+D-\d+)?|Episode(?:\s+Amp)?)\s+/iu;
function ui(t, e) {
  var a, d, h;
  const i = t.attributes.episode_zone_name;
  if (typeof i == "string" && i.trim())
    return i.trim();
  const r = (a = e == null ? void 0 : e.entities) == null ? void 0 : a[t.entity_id];
  for (const c of [r == null ? void 0 : r.name, r == null ? void 0 : r.original_name])
    if (typeof c == "string" && c.trim())
      return c.trim();
  const s = (d = t.attributes.friendly_name) == null ? void 0 : d.trim();
  if (!s)
    return t.entity_id;
  const n = [], o = r != null && r.device_id ? (h = e == null ? void 0 : e.devices) == null ? void 0 : h[r.device_id] : void 0;
  if (o)
    for (const c of [
      o.name_by_user,
      o.name,
      o.model
    ])
      typeof c == "string" && c.trim() && n.push(c.trim());
  let l = s;
  for (const c of n)
    if (l !== c && l.startsWith(`${c} `)) {
      l = l.slice(c.length + 1).trim();
      break;
    }
  return l = l.replace(hi, "").trim(), l || s;
}
function pi(t, e) {
  const i = t.attributes.episode_output_group_label ?? t.attributes.episode_output_group, r = t.attributes.source, s = di(t), n = t.attributes.is_volume_muted === !1;
  return {
    id: t.entity_id,
    entityId: t.entity_id,
    name: ui(t, e),
    power: t.state !== "unavailable" && n,
    source: r ? String(r) : "None",
    volume: ci(t),
    group: oi(i),
    sources: s.includes("None") ? s : ["None", ...s]
  };
}
function at(t) {
  const e = t.attributes.episode_zone_index;
  return typeof e == "number" ? e : Number.MAX_SAFE_INTEGER;
}
function fi(t, e) {
  if (!t)
    return null;
  const i = li(t, e);
  if (!i.length)
    return null;
  const r = i.map((s) => t.states[s]).filter((s) => !!s);
  return r.length ? (r.sort((s, n) => {
    const o = at(s) - at(n);
    return o !== 0 ? o : s.entity_id.localeCompare(n.entity_id);
  }), r.map((s) => pi(s, t))) : null;
}
function ue(t) {
  var e;
  return !!(t != null && t.entity || (e = t == null ? void 0 : t.entities) != null && e.length);
}
const mi = 3e3;
function we(t, e, i, r = Date.now(), s = mi) {
  const n = t.get(e);
  t.set(e, {
    ...n,
    ...i,
    until: r + s
  });
}
function gi(t, e, i = Date.now()) {
  return t.map((r) => {
    const s = r.entityId;
    if (!s)
      return r;
    const n = e.get(s);
    if (!n)
      return r;
    if (n.until < i)
      return e.delete(s), r;
    const o = { until: n.until };
    let l = r.volume, a = r.power, d = r.source, h = r.group;
    return n.volume !== void 0 && (Math.abs(r.volume - n.volume) <= 1 || (o.volume = n.volume, l = n.volume)), n.power !== void 0 && (r.power === n.power || (o.power = n.power, a = n.power)), n.source !== void 0 && (r.source === n.source || (o.source = n.source, d = n.source)), n.group !== void 0 && (r.group === n.group || (o.group = n.group, h = n.group)), o.volume !== void 0 || o.power !== void 0 || o.source !== void 0 || o.group !== void 0 ? e.set(s, o) : e.delete(s), { ...r, volume: l, power: a, source: d, group: h };
  });
}
const Ai = {
  entity: {
    multiple: !1,
    filter: { domain: "media_player" }
  }
}, vi = {
  entity: {
    multiple: !0,
    filter: { domain: "media_player" }
  }
}, bi = [
  {
    name: "title",
    selector: { text: {} }
  },
  {
    name: "entity",
    selector: Ai
  },
  {
    type: "expandable",
    name: "",
    flatten: !0,
    title: "Advanced",
    schema: [
      {
        name: "entities",
        selector: vi
      }
    ]
  }
], wi = {
  title: "Title",
  entity: "Zone entity",
  entities: "Zone entities"
}, xi = {
  title: "Optional heading above the amp chassis.",
  entity: "Any zone media_player on the amp; sibling zones are discovered via the shared device.",
  entities: "Optional explicit list of zone media_players (skips device discovery when set)."
};
function yi(t) {
  if ((t == null ? void 0 : t.zones) != null)
    throw new Error(
      "Draft zones are preview-only; remove zones to use the visual editor."
    );
}
function _i(t) {
  if (t.name)
    return wi[t.name];
}
function Ei(t) {
  if (t.name)
    return xi[t.name];
}
function Mi() {
  return {
    schema: bi,
    computeLabel: _i,
    computeHelper: Ei,
    assertConfig: yi
  };
}
function Ci(t, e) {
  const i = [t ?? [], e ?? []];
  for (const r of i) {
    const s = r.find((n) => n.startsWith("media_player."));
    if (s)
      return s;
  }
  return "media_player.episode_zone_1";
}
function $i(t, e) {
  const i = t.entity_id ?? t.entityId;
  return !i || !i.startsWith("media_player.") || t.platform && t.platform !== "episode_rsp" ? null : {
    config: {
      type: `custom:${e}`,
      entity: i
    }
  };
}
const Si = Ue`
  :host {
    container-type: inline-size;
  }
`, vt = Ue`
  :host {
    display: block;
    width: 100%;
    box-sizing: border-box;
    --ea-chassis: var(--card-background-color, #1a1c1e);
    --ea-chassis-raised: #24272b;
    --ea-chassis-inset: #121416;
    --ea-divider: var(--divider-color, #3a3d42);
    --ea-text: var(--primary-text-color, #f0f0f0);
    --ea-text-muted: var(--secondary-text-color, #9a9a9a);
    --ea-accent: var(--primary-color, #f5a623);
    --ea-meter: #3ec6ff;
    --ea-metal: #c5c8ce;
    --ea-metal-dark: #8a8e96;
    /* Integer px avoids subpixel shimmer. */
    --power-size: 38px;
    --brand-mark-height: var(--power-size);
    color: var(--ea-text);
    font-family: var(
      --ha-font-family-body,
      "Segoe UI",
      system-ui,
      sans-serif
    );
  }

  ha-card {
    /* Hug the mixer; host measures the section cell for wrap. */
    width: fit-content;
    max-width: 100%;
    margin-inline: auto;
    box-sizing: border-box;
    overflow: hidden;
    background:
      linear-gradient(
        180deg,
        rgba(255, 255, 255, 0.04) 0%,
        transparent 28%,
        rgba(0, 0, 0, 0.25) 100%
      ),
      repeating-linear-gradient(
        90deg,
        transparent,
        transparent 2px,
        rgba(255, 255, 255, 0.015) 2px,
        rgba(255, 255, 255, 0.015) 3px
      ),
      var(--ea-chassis);
  }

  .brand-header {
    display: flex;
    justify-content: center;
    align-items: center;
    padding: 0.65rem 1rem 0.2rem;
  }

  /* 3× raster of cropped icon, shown at power button height. */
  .brand-mark {
    display: block;
    height: var(--brand-mark-height);
    width: auto;
  }

  .card-status {
    margin: 0 1.25rem 0.5rem;
    font-size: 0.85rem;
    color: var(--ea-text-muted);
    text-align: center;
  }

  .card-status code {
    font-size: 0.9em;
    color: var(--ea-text);
  }

  .mixer {
    display: grid;
    grid-template-columns: repeat(var(--cols, 4), max-content);
    justify-content: center;
    gap: 0;
    width: max-content;
    max-width: 100%;
    margin-inline: auto;
    padding: 0.75rem 0 1rem;
  }

  episode-zone-strip {
    display: flex;
    flex-direction: column;
    box-sizing: border-box;
    min-width: 0;
    min-height: 0;
    height: 100%;
    /* 10px from source edge to inter-zone divider. */
    padding-inline: 10px;
    border-inline-end: 1px solid
      color-mix(in srgb, var(--ea-divider) 70%, transparent);
  }

  /* Outer padding + clear end-of-row dividers by active column count. */
  .mixer[data-cols="1"] episode-zone-strip {
    padding-inline: 20px;
    border-inline-end: none;
  }

  .mixer[data-cols="2"] episode-zone-strip:nth-child(2n-1) {
    padding-inline-start: 20px;
  }

  .mixer[data-cols="2"] episode-zone-strip:nth-child(2n) {
    padding-inline-end: 20px;
    border-inline-end: none;
  }

  .mixer[data-cols="2"] episode-zone-strip:not(:nth-last-child(-n + 2)) {
    border-block-end: 1px solid
      color-mix(in srgb, var(--ea-divider) 70%, transparent);
    margin-block-end: 0.35rem;
    padding-block-end: 0.35rem;
  }

  .mixer[data-cols="3"] episode-zone-strip:nth-child(3n-2) {
    padding-inline-start: 20px;
  }

  .mixer[data-cols="3"] episode-zone-strip:nth-child(3n) {
    padding-inline-end: 20px;
    border-inline-end: none;
  }

  .mixer[data-cols="3"] episode-zone-strip:not(:nth-last-child(-n + 3)) {
    border-block-end: 1px solid
      color-mix(in srgb, var(--ea-divider) 70%, transparent);
    margin-block-end: 0.35rem;
    padding-block-end: 0.35rem;
  }

  .mixer[data-cols="4"] episode-zone-strip:nth-child(4n-3) {
    padding-inline-start: 20px;
  }

  .mixer[data-cols="4"] episode-zone-strip:nth-child(4n) {
    padding-inline-end: 20px;
    border-inline-end: none;
  }

  .mixer[data-cols="4"] episode-zone-strip:not(:nth-last-child(-n + 4)) {
    border-block-end: 1px solid
      color-mix(in srgb, var(--ea-divider) 70%, transparent);
    margin-block-end: 0.35rem;
    padding-block-end: 0.35rem;
  }

  .strip {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.65rem;
    padding: 0.5rem 0 0.35rem;
    min-width: 0;
    height: 100%;
  }

  .zone-label {
    margin: 0;
    font-size: 0.78rem;
    font-weight: 600;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--ea-text);
    text-align: center;
  }

  .power {
    width: var(--power-size);
    height: var(--power-size);
    border-radius: 50%;
    border: none;
    padding: 0;
    cursor: pointer;
    background:
      radial-gradient(circle at 35% 30%, #3a3d42 0%, #1c1e22 62%, #0d0e10 100%);
    box-shadow:
      inset 0 2px 4px rgba(255, 255, 255, 0.08),
      inset 0 -3px 6px rgba(0, 0, 0, 0.65),
      0 0 0 3px #15171a,
      0 0 0 4px #2e3238;
    color: #4a4e55;
    display: grid;
    place-items: center;
    transition:
      color 160ms ease,
      box-shadow 160ms ease;
  }

  .power svg {
    width: 1.05rem;
    height: 1.05rem;
    display: block;
  }

  .power[aria-pressed="true"] {
    color: var(--ea-accent);
    box-shadow:
      inset 0 2px 4px rgba(255, 255, 255, 0.1),
      inset 0 -3px 6px rgba(0, 0, 0, 0.55),
      0 0 0 3px #15171a,
      0 0 0 4px color-mix(in srgb, var(--ea-accent) 55%, #2e3238),
      0 0 12px color-mix(in srgb, var(--ea-accent) 55%, transparent),
      0 0 22px color-mix(in srgb, var(--ea-accent) 28%, transparent);
  }

  .power:focus-visible,
  .fader-well:focus-visible {
    outline: 2px solid var(--ea-accent);
    outline-offset: 2px;
  }

  .menu-trigger:focus,
  .menu-option:focus {
    outline: none;
  }

  .menu-trigger:focus-visible,
  .menu-option:focus-visible {
    outline: 2px solid var(--ea-accent);
    outline-offset: 1px;
  }

  .field {
    display: flex;
    flex-direction: column;
    align-items: stretch;
    gap: 0.5rem;
    min-width: 0;
  }

  .field:has(.menu[data-kind="source"]) {
    width: 6.5rem;
  }

  .field:has(.menu[data-kind="group"]) {
    width: 3.1rem;
  }

  .field-label {
    font-size: 0.65rem;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--ea-text-muted);
    text-align: center;
  }

  .menu {
    position: relative;
    width: 100%;
  }

  .menu-trigger {
    appearance: none;
    width: 100%;
    border-radius: 0.4rem;
    border: 1px solid #101214;
    color: var(--ea-text);
    font-size: 0.75rem;
    line-height: 1.2;
    padding: 0.35rem 1.15rem;
    text-align: center;
    cursor: pointer;
    background-color: #1a1c20;
    background-image:
      linear-gradient(45deg, transparent 50%, var(--ea-text-muted) 50%),
      linear-gradient(135deg, var(--ea-text-muted) 50%, transparent 50%),
      linear-gradient(180deg, #2c3036 0%, #1a1c20 100%);
    background-position:
      calc(100% - 10px) calc(50% - 2px),
      calc(100% - 6px) calc(50% - 2px),
      0 0;
    background-size:
      4px 4px,
      4px 4px,
      100% 100%;
    background-repeat: no-repeat;
    box-shadow:
      inset 0 1px 0 rgba(255, 255, 255, 0.06),
      0 1px 2px rgba(0, 0, 0, 0.35);
  }

  .menu[data-kind="group"] .menu-trigger {
    padding: 0.35rem 0.85rem;
    letter-spacing: 0.04em;
  }

  .menu-list {
    position: absolute;
    z-index: 5;
    inset-inline: 0;
    top: calc(100% + 0.25rem);
    margin: 0;
    padding: 0.25rem;
    list-style: none;
    border-radius: 0.4rem;
    border: 1px solid #101214;
    background: #1a1c20;
    box-shadow:
      0 8px 18px rgba(0, 0, 0, 0.45),
      inset 0 1px 0 rgba(255, 255, 255, 0.05);
  }

  /* Group sits at the strip footer — open upward so the section does not clip. */
  .menu[data-kind="group"] .menu-list {
    top: auto;
    bottom: calc(100% + 0.25rem);
    z-index: 6;
    box-shadow:
      0 -8px 18px rgba(0, 0, 0, 0.45),
      inset 0 1px 0 rgba(255, 255, 255, 0.05);
  }

  .menu-option {
    appearance: none;
    width: 100%;
    border: none;
    border-radius: 0.3rem;
    background: #1a1c20;
    color: #f0f0f0;
    font-size: 0.75rem;
    text-align: center;
    padding: 0.4rem 0.45rem;
    cursor: pointer;
  }

  .menu-option:hover,
  .menu-option:focus-visible {
    background: #2a2f36;
    color: #f0f0f0;
  }

  .menu-option[data-selected="true"] {
    background: color-mix(in srgb, var(--ea-accent) 22%, #1a1c20);
    color: #f0f0f0;
  }

  .fader-block {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: flex-start;
    gap: 0.45rem;
    width: 100%;
  }

  .fader-row {
    --fader-travel: 14.5rem;
    --fader-well-width: 2.1rem;
    --fader-thumb-across: 1.55rem;
    --fader-thumb-along: 0.85rem;
    --meter-width: 0.55rem;
    --meter-gap: 0.45rem;
    position: relative;
    width: 100%;
    height: var(--fader-travel);
  }

  .meter {
    position: absolute;
    top: 0;
    /* Sit just left of the centered well without shifting the well. */
    right: calc(50% + var(--fader-well-width) / 2 + var(--meter-gap));
    width: var(--meter-width);
    height: var(--fader-travel);
    box-sizing: border-box;
    display: flex;
    flex-direction: column-reverse;
    gap: 1px;
    /* Match thumb travel inset so LED fill aligns with thumb center. */
    padding: calc(var(--fader-thumb-along) / 2) 0;
  }

  .meter-seg {
    flex: 1 1 0;
    border-radius: 0.5px;
    background: #1b1e22;
    box-shadow: inset 0 0 0 1px rgba(0, 0, 0, 0.45);
  }

  .meter-seg[data-on] {
    background: linear-gradient(
      180deg,
      color-mix(in srgb, var(--ea-meter) 85%, white),
      var(--ea-meter)
    );
    box-shadow:
      0 0 4px color-mix(in srgb, var(--ea-meter) 70%, transparent),
      inset 0 0 0 1px color-mix(in srgb, var(--ea-meter) 40%, white);
  }

  .fader-well {
    --fader-volume: 0;
    position: absolute;
    top: 0;
    left: 50%;
    transform: translateX(-50%);
    width: var(--fader-well-width);
    height: var(--fader-travel);
    border-radius: 0.55rem;
    background:
      linear-gradient(90deg, #0c0d0f 0%, #1a1c20 45%, #0c0d0f 100%);
    box-shadow:
      inset 0 0 0 1px #050607,
      inset 3px 0 6px rgba(0, 0, 0, 0.55),
      inset -2px 0 4px rgba(255, 255, 255, 0.03),
      0 1px 0 rgba(255, 255, 255, 0.04);
    cursor: pointer;
    touch-action: none;
    user-select: none;
  }

  .fader-groove {
    position: absolute;
    top: calc(var(--fader-thumb-along) / 2);
    bottom: calc(var(--fader-thumb-along) / 2);
    left: 50%;
    width: 0.28rem;
    transform: translateX(-50%);
    border-radius: 999px;
    background: #050607;
    box-shadow:
      inset 0 0 3px rgba(0, 0, 0, 0.9),
      0 0 0 1px rgba(255, 255, 255, 0.04);
    pointer-events: none;
  }

  .fader-thumb {
    position: absolute;
    left: 50%;
    bottom: calc(
      var(--fader-volume) * (100% - var(--fader-thumb-along)) / 100
    );
    width: var(--fader-thumb-across);
    height: var(--fader-thumb-along);
    transform: translateX(-50%);
    border-radius: 0.18rem;
    border: 1px solid #6f737c;
    background:
      repeating-linear-gradient(
        90deg,
        #9a9ea6 0 1px,
        #d0d3d9 1px 2px
      ),
      linear-gradient(180deg, #e8eaee 0%, #a0a4ac 48%, #6e727a 100%);
    box-shadow:
      0 2px 4px rgba(0, 0, 0, 0.55),
      inset 0 1px 0 rgba(255, 255, 255, 0.55),
      inset 0 -1px 0 rgba(0, 0, 0, 0.35);
    pointer-events: none;
  }

  .volume-readout {
    font-variant-numeric: tabular-nums;
    font-size: 0.75rem;
    color: var(--ea-text-muted);
    letter-spacing: 0.04em;
  }

  .volume-readout strong {
    color: var(--ea-text);
    font-weight: 600;
  }

  /* Dim without opacity on the fader (opacity changed painted thumb size). */
  .strip[data-powered="false"] .menu-trigger {
    opacity: 0.45;
  }

  .strip[data-powered="false"] .fader-well {
    filter: brightness(0.55);
  }

  .strip[data-powered="false"] .meter-seg[data-on] {
    background: #3a3d42;
    box-shadow: none;
  }

  .strip[data-powered="false"] .volume-readout {
    opacity: 0.45;
  }

  @media (prefers-reduced-motion: reduce) {
    .power {
      transition: none;
    }
  }
`, Di = 135;
function F(t) {
  const e = Math.max(1, Math.floor(t) || 1);
  let i;
  e <= 4 ? i = e : e === 6 ? i = 3 : i = 4;
  const r = Math.max(1, Math.ceil(i / 2));
  return {
    preferredCols: i,
    compactCols: r,
    wrapAtPx: i * Di
  };
}
function Pi(t, e) {
  const { preferredCols: i, compactCols: r, wrapAtPx: s } = F(t);
  return e <= 0 ? i : e < s ? r : i;
}
function We(t, e) {
  const i = new Event("haptic", {
    bubbles: !0,
    composed: !0,
    cancelable: !1
  });
  i.detail = e, t.dispatchEvent(i);
}
var zi = Object.defineProperty, Hi = Object.getOwnPropertyDescriptor, bt = (t) => {
  throw TypeError(t);
}, ne = (t, e, i, r) => {
  for (var s = r > 1 ? void 0 : r ? Hi(e, i) : e, n = t.length - 1, o; n >= 0; n--)
    (o = t[n]) && (s = (r ? o(e, i, s) : o(s)) || s);
  return r && s && zi(e, i, s), s;
}, je = (t, e, i) => e.has(t) || bt("Cannot " + i), m = (t, e, i) => (je(t, e, "read from private field"), e.get(t)), I = (t, e, i) => e.has(t) ? bt("Cannot add the same private member more than once") : e instanceof WeakSet ? e.add(t) : e.set(t, i), te = (t, e, i, r) => (je(t, e, "write to private field"), e.set(t, i), i), g = (t, e, i) => (je(t, e, "access private method"), i), b, W, p, He, wt, xt, yt, pe, xe, Ve, _t, ye, j, ke, Et, Mt;
const lt = 32;
let H = class extends U {
  constructor() {
    super(...arguments), I(this, p), this.index = 0, this.groups = Ge(4), this._openMenu = null, I(this, b, null), I(this, W, null), I(this, pe, (t) => {
      if (!this._openMenu)
        return;
      const e = t.composedPath();
      e.includes(this) && e.some(
        (r) => r instanceof HTMLElement && r.classList.contains("menu")
      ) || (this._openMenu = null);
    }), I(this, ye, (t) => {
      m(this, b) && g(this, p, xe).call(this, g(this, p, Ve).call(this, m(this, b), t.clientY), !0);
    }), I(this, j, (t) => {
      if (m(this, b))
        try {
          m(this, b).releasePointerCapture(t.pointerId);
        } catch {
        }
      g(this, p, ke).call(this);
    });
  }
  connectedCallback() {
    super.connectedCallback(), window.addEventListener("pointerdown", m(this, pe), !0);
  }
  disconnectedCallback() {
    g(this, p, ke).call(this), window.removeEventListener("pointerdown", m(this, pe), !0), super.disconnectedCallback();
  }
  render() {
    const t = this.zone;
    if (!t)
      return u;
    const e = Math.round(t.volume), i = Math.round(t.volume / 100 * lt);
    return C`
      <div
        class="strip"
        data-powered=${t.power ? "true" : "false"}
        data-group=${t.group}
      >
        <p class="zone-label">${t.name}</p>

        <button
          class="power"
          type="button"
          aria-label="${t.name} power"
          aria-pressed=${t.power ? "true" : "false"}
          title=${t.power ? "Power on" : "Power off"}
          @click=${g(this, p, Mt)}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path
              fill="currentColor"
              d="M13 3h-2v10h2V3zm4.83 2.17-1.42 1.42A6.92 6.92 0 0 1 19 12a7 7 0 1 1-14 0c0-2.16.98-4.1 2.53-5.41L6.11 5.17A8.96 8.96 0 0 0 3 12a9 9 0 1 0 18 0c0-2.74-1.23-5.2-3.17-6.83z"
            />
          </svg>
        </button>

        <div class="field">
          <span class="field-label" id="source-label-${t.id}">Source</span>
          ${g(this, p, He).call(this, {
      kind: "source",
      labelId: `source-label-${t.id}`,
      ariaLabel: `${t.name} source`,
      display: t.source,
      options: t.sources.map((r) => ({
        value: r,
        label: r,
        selected: t.source === r
      }))
    })}
        </div>

        <div class="fader-block">
          <div class="fader-row">
            <div
              class="meter"
              role="img"
              aria-label="${t.name} level ${e} percent"
            >
              ${Array.from({ length: lt }, (r, s) => {
      const n = s < i;
      return C`<span
                  class="meter-seg"
                  ?data-on=${n}
                ></span>`;
    })}
            </div>

            <div
              class="fader-well"
              role="slider"
              tabindex="0"
              aria-label="${t.name} volume"
              aria-valuemin="0"
              aria-valuemax="100"
              aria-valuenow=${e}
              aria-valuetext="${e} percent"
              style=${`--fader-volume: ${e}`}
              @pointerdown=${g(this, p, _t)}
              @keydown=${g(this, p, Et)}
            >
              <div class="fader-groove" aria-hidden="true"></div>
              <div class="fader-thumb" aria-hidden="true"></div>
            </div>
          </div>

          <div class="volume-readout">
            <strong>${e}</strong>%
          </div>
        </div>

        <div class="field">
          <span class="field-label" id="group-label-${t.id}">Group</span>
          ${g(this, p, He).call(this, {
      kind: "group",
      labelId: `group-label-${t.id}`,
      ariaLabel: `${t.name} zone group`,
      display: t.group.toUpperCase(),
      options: g(this, p, wt).call(this).map((r) => ({
        value: r,
        label: r.toUpperCase(),
        selected: t.group === r
      }))
    })}
        </div>
      </div>
    `;
  }
};
b = /* @__PURE__ */ new WeakMap();
W = /* @__PURE__ */ new WeakMap();
p = /* @__PURE__ */ new WeakSet();
He = function(t) {
  const e = this._openMenu === t.kind;
  return C`
      <div class="menu" data-kind=${t.kind}>
        <button
          class="menu-trigger"
          type="button"
          aria-labelledby=${t.labelId}
          aria-label="${t.ariaLabel}, ${t.display}"
          aria-haspopup="listbox"
          aria-expanded=${e ? "true" : "false"}
          @click=${(i) => g(this, p, xt).call(this, t.kind, i)}
        >
          <span>${t.display}</span>
        </button>
        ${e ? C`
              <ul
                class="menu-list"
                role="listbox"
                aria-label=${t.ariaLabel}
              >
                ${t.options.map(
    (i) => C`
                    <li role="presentation">
                      <button
                        class="menu-option"
                        type="button"
                        role="option"
                        aria-selected=${i.selected ? "true" : "false"}
                        data-selected=${i.selected ? "true" : "false"}
                        @click=${(r) => g(this, p, yt).call(this, t.kind, i.value, r)}
                      >
                        ${i.label}
                      </button>
                    </li>
                  `
  )}
              </ul>
            ` : u}
      </div>
    `;
};
wt = function() {
  const t = this.groups.length ? this.groups : Ge(4);
  return t.includes(this.zone.group) ? t : [...t, this.zone.group];
};
xt = function(t, e) {
  e.stopPropagation(), this._openMenu = this._openMenu === t ? null : t;
};
yt = function(t, e, i) {
  if (i.stopPropagation(), this._openMenu = null, t === "source") {
    this.dispatchEvent(
      new CustomEvent("zone-source", {
        detail: { index: this.index, source: e },
        bubbles: !0,
        composed: !0
      })
    );
    return;
  }
  this.dispatchEvent(
    new CustomEvent("zone-group", {
      detail: { index: this.index, group: e },
      bubbles: !0,
      composed: !0
    })
  );
};
pe = /* @__PURE__ */ new WeakMap();
xe = function(t, e) {
  e && t !== m(this, W) && (te(this, W, t), We(this, "selection")), this.dispatchEvent(
    new CustomEvent("zone-volume", {
      detail: { index: this.index, volume: t },
      bubbles: !0,
      composed: !0
    })
  );
};
Ve = function(t, e) {
  const i = t.getBoundingClientRect(), r = t.querySelector(".fader-thumb"), s = r ? r.getBoundingClientRect().height : i.height * 0.06, n = Math.max(i.height - s, 1), o = e - i.top - s / 2, l = Math.min(Math.max(o, 0), n);
  return Math.round(100 - l / n * 100);
};
_t = function(t) {
  t.preventDefault(), t.stopPropagation(), this._openMenu = null;
  const e = t.currentTarget;
  te(this, b, e), te(this, W, null), e.setPointerCapture(t.pointerId), We(this, "light"), g(this, p, xe).call(this, g(this, p, Ve).call(this, e, t.clientY), !0), e.addEventListener("pointermove", m(this, ye)), e.addEventListener("pointerup", m(this, j)), e.addEventListener("pointercancel", m(this, j));
};
ye = /* @__PURE__ */ new WeakMap();
j = /* @__PURE__ */ new WeakMap();
ke = function() {
  m(this, b) && (m(this, b).removeEventListener("pointermove", m(this, ye)), m(this, b).removeEventListener("pointerup", m(this, j)), m(this, b).removeEventListener("pointercancel", m(this, j)), te(this, b, null), te(this, W, null));
};
Et = function(t) {
  const e = t.shiftKey ? 10 : 1;
  let i;
  switch (t.key) {
    case "ArrowUp":
    case "ArrowRight":
      i = Math.min(100, this.zone.volume + e);
      break;
    case "ArrowDown":
    case "ArrowLeft":
      i = Math.max(0, this.zone.volume - e);
      break;
    case "Home":
      i = 0;
      break;
    case "End":
      i = 100;
      break;
    case "PageUp":
      i = Math.min(100, this.zone.volume + 10);
      break;
    case "PageDown":
      i = Math.max(0, this.zone.volume - 10);
      break;
    default:
      return;
  }
  t.preventDefault(), t.stopPropagation(), g(this, p, xe).call(this, i, !0);
};
Mt = function(t) {
  t.stopPropagation(), this._openMenu = null, We(this, "medium"), this.dispatchEvent(
    new CustomEvent("zone-power", {
      detail: { index: this.index, power: !this.zone.power },
      bubbles: !0,
      composed: !0
    })
  );
};
H.styles = [
  vt,
  Ue`
      :host {
        display: flex;
        flex-direction: column;
        /* Content-sized for max-content mixer tracks; avoid 100% +
           size-containment collapse when the card wraps to 2 columns. */
        width: max-content;
        max-width: 100%;
        height: 100%;
      }

      /* Shorter faders when the section cell is under a 4-strip row (~540px). */
      @container (max-width: 540px) {
        .fader-row {
          --fader-travel: 12rem;
          height: var(--fader-travel);
        }
      }

      @media (max-width: 640px) {
        .fader-row {
          --fader-travel: 12rem;
          height: var(--fader-travel);
        }
      }
    `
];
ne([
  se({ attribute: !1 })
], H.prototype, "zone", 2);
ne([
  se({ type: Number })
], H.prototype, "index", 2);
ne([
  se({ attribute: !1 })
], H.prototype, "groups", 2);
ne([
  be()
], H.prototype, "_openMenu", 2);
H = ne([
  mt("episode-zone-strip")
], H);
var ki = Object.defineProperty, Ti = Object.getOwnPropertyDescriptor, Ct = (t) => {
  throw TypeError(t);
}, oe = (t, e, i, r) => {
  for (var s = r > 1 ? void 0 : r ? Ti(e, i) : e, n = t.length - 1, o; n >= 0; n--)
    (o = t[n]) && (s = (r ? o(e, i, s) : o(s)) || s);
  return r && s && ki(e, i, s), s;
}, Ye = (t, e, i) => e.has(t) || Ct("Cannot " + i), v = (t, e, i) => (Ye(t, e, "read from private field"), i ? i.call(t) : e.get(t)), S = (t, e, i) => e.has(t) ? Ct("Cannot add the same private member more than once") : e instanceof WeakSet ? e.add(t) : e.set(t, i), x = (t, e, i, r) => (Ye(t, e, "write to private field"), e.set(t, i), i), A = (t, e, i) => (Ye(t, e, "access private method"), i), N, K, Ae, V, T, B, f, fe, Te, ae, $t, St, Re, Dt, Pt;
const Ie = "episode-amp-card", Ri = "Episode Amplifier", Ii = "Multi-zone volume, power, source, and group controls for Episode EA-RSP amplifiers.";
let k = class extends U {
  constructor() {
    super(...arguments), S(this, f), this._zones = he(), this._cols = F(4).preferredCols, S(this, N, !1), S(this, K, 0), S(this, Ae, 0), S(this, V, null), S(this, T, /* @__PURE__ */ new Map()), S(this, B, null);
  }
  static getStubConfig(t, e, i) {
    return {
      entity: Ci(e, i)
    };
  }
  static getConfigForm() {
    return Mi();
  }
  setConfig(t) {
    var e;
    if (!t || typeof t != "object")
      throw new Error("Invalid configuration for episode-amp-card");
    this._config = {
      ...t,
      entities: t.entities ? [...t.entities] : void 0,
      zones: t.zones ? ze(t.zones) : void 0
    }, ue(this._config) ? A(this, f, Te).call(this) : this._zones = ze(
      (e = this._config.zones) != null && e.length ? this._config.zones : he()
    );
  }
  getCardSize() {
    const t = this._cols || F(this._zones.length).preferredCols, e = Math.max(1, Math.ceil(this._zones.length / t));
    return Math.max(3, 2 + e * 2);
  }
  getGridOptions() {
    return {
      columns: "full",
      rows: "auto",
      min_columns: 6,
      min_rows: 6
    };
  }
  connectedCallback() {
    super.connectedCallback(), x(this, B, new ResizeObserver((t) => {
      var i;
      const e = ((i = t[0]) == null ? void 0 : i.contentRect.width) ?? this.clientWidth;
      A(this, f, fe).call(this, e);
    })), v(this, B).observe(this);
  }
  disconnectedCallback() {
    var t;
    (t = v(this, B)) == null || t.disconnect(), x(this, B, null), super.disconnectedCallback();
  }
  willUpdate(t) {
    t.has("hass") && ue(this._config) && A(this, f, Te).call(this), t.has("_zones") && A(this, f, fe).call(this, this.clientWidth || F(this._zones.length).wrapAtPx);
  }
  firstUpdated() {
    si(), this._config || this.setConfig({ zones: he() }), A(this, f, fe).call(this, this.clientWidth);
  }
  render() {
    const e = ue(this._config) && this.hass && this._zones.every((s) => !s.entityId), i = F(this._zones.length), r = this._cols;
    return C`
      <ha-card>
        <div class="brand-header">
          <img
            class="brand-mark"
            src=${Xt}
            alt="Episode"
            draggable="false"
          />
        </div>
        ${e ? C`<p class="card-status">
              Zone media players not found. Check
              <code>entity</code> / <code>entities</code> in the card config.
            </p>` : u}
        <div
          class="mixer"
          role="group"
          aria-label="Amplifier zones"
          data-cols=${r}
          style=${`--cols: ${r}; --cols-preferred: ${i.preferredCols}; --cols-compact: ${i.compactCols}`}
        >
          ${this._zones.map(
      (s, n) => C`
              <episode-zone-strip
                .zone=${s}
                .index=${n}
                .groups=${Ge(this._zones.length)}
                @zone-power=${A(this, f, $t)}
                @zone-source=${A(this, f, St)}
                @zone-volume=${A(this, f, Dt)}
                @zone-group=${A(this, f, Pt)}
              ></episode-zone-strip>
            `
    )}
        </div>
      </ha-card>
    `;
  }
};
N = /* @__PURE__ */ new WeakMap();
K = /* @__PURE__ */ new WeakMap();
Ae = /* @__PURE__ */ new WeakMap();
V = /* @__PURE__ */ new WeakMap();
T = /* @__PURE__ */ new WeakMap();
B = /* @__PURE__ */ new WeakMap();
f = /* @__PURE__ */ new WeakSet();
fe = function(t) {
  const e = Pi(this._zones.length, t || 0);
  e !== this._cols && (this._cols = e);
};
Te = function() {
  var e, i;
  if (v(this, N))
    return;
  const t = fi(this.hass, this._config ?? {});
  if (t != null && t.length) {
    this._zones = gi(t, v(this, T));
    return;
  }
  if (ue(this._config)) {
    this._zones = [];
    return;
  }
  this._zones = ze(
    (i = (e = this._config) == null ? void 0 : e.zones) != null && i.length ? this._config.zones : he()
  );
};
ae = function(t, e, i, r) {
  const s = this.hass;
  !(s != null && s.callService) || !r || s.callService(t, e, i, { entity_id: r });
};
$t = function(t) {
  const { index: e, power: i } = t.detail, r = this._zones[e];
  r && (this._zones = this._zones.map(
    (s, n) => n === e ? { ...s, power: i } : s
  ), r.entityId && we(v(this, T), r.entityId, { power: i }), A(this, f, ae).call(this, "media_player", "volume_mute", { is_volume_muted: !i }, r.entityId));
};
St = function(t) {
  const { index: e, source: i } = t.detail, r = this._zones[e];
  r && (this._zones = this._zones.map(
    (s, n) => n === e ? { ...s, source: i } : s
  ), r.entityId && we(v(this, T), r.entityId, { source: i }), A(this, f, ae).call(this, "media_player", "select_source", { source: i }, r.entityId));
};
Re = function() {
  const t = v(this, V);
  this._zones.forEach((e, i) => {
    e.entityId && (t && e.volume === t[i] || (we(v(this, T), e.entityId, { volume: e.volume }), A(this, f, ae).call(this, "media_player", "volume_set", { volume_level: e.volume / 100 }, e.entityId)));
  }), x(this, V, this._zones.map((e) => e.volume));
};
Dt = function(t) {
  const { index: e, volume: i } = t.detail;
  v(this, N) || x(this, V, this._zones.map((r) => r.volume)), x(this, N, !0), this._zones = ti(this._zones, e, i), window.clearTimeout(v(this, K)), x(this, K, window.setTimeout(() => {
    A(this, f, Re).call(this);
  }, 120)), window.clearTimeout(v(this, Ae)), x(this, Ae, window.setTimeout(() => {
    window.clearTimeout(v(this, K)), A(this, f, Re).call(this), x(this, N, !1), x(this, V, null);
  }, 400));
};
Pt = function(t) {
  const { index: e, group: i } = t.detail, r = this._zones[e];
  if (r) {
    this._zones = ii(this._zones, e, i);
    for (const s of this._zones)
      s.entityId && we(v(this, T), s.entityId, {
        group: s.group,
        source: s.source
      });
    A(this, f, ae).call(this, At, "set_output_group", { group: ai(i) }, r.entityId);
  }
};
k.styles = [vt, Si];
oe([
  se({ attribute: !1 })
], k.prototype, "hass", 2);
oe([
  be()
], k.prototype, "_config", 2);
oe([
  be()
], k.prototype, "_zones", 2);
oe([
  be()
], k.prototype, "_cols", 2);
k = oe([
  mt(Ie)
], k);
window.customCards = window.customCards || [];
window.customCards.push({
  type: Ie,
  name: Ri,
  description: Ii,
  preview: !0,
  documentationURL: "https://github.com/shr00mie/episode-amp-card",
  getEntitySuggestion: (t, e) => {
    var s, n;
    const i = e.entity_id ?? e.entityId;
    if (!i)
      return null;
    const r = (n = (s = t.entities) == null ? void 0 : s[i]) == null ? void 0 : n.platform;
    return $i({ entity_id: i, platform: r }, Ie);
  }
});
export {
  Ii as CARD_DESCRIPTION,
  Ri as CARD_NAME,
  Ie as CARD_TYPE,
  k as EpisodeAmpCard,
  he as createDraftZones
};
