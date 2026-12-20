var Le = (s) => {
  throw TypeError(s);
};
var be = (s, t, e) => t.has(s) || Le("Cannot " + e);
var c = (s, t, e) => (be(s, t, "read from private field"), e ? e.call(s) : t.get(s)), b = (s, t, e) => t.has(s) ? Le("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(s) : t.set(s, e), p = (s, t, e, i) => (be(s, t, "write to private field"), i ? i.call(s, e) : t.set(s, e), e), u = (s, t, e) => (be(s, t, "access private method"), e);
/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const de = globalThis, Re = de.ShadowRoot && (de.ShadyCSS === void 0 || de.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, ke = Symbol(), je = /* @__PURE__ */ new WeakMap();
let st = class {
  constructor(t, e, i) {
    if (this._$cssResult$ = !0, i !== ke) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = t, this.t = e;
  }
  get styleSheet() {
    let t = this.o;
    const e = this.t;
    if (Re && t === void 0) {
      const i = e !== void 0 && e.length === 1;
      i && (t = je.get(e)), t === void 0 && ((this.o = t = new CSSStyleSheet()).replaceSync(this.cssText), i && je.set(e, t));
    }
    return t;
  }
  toString() {
    return this.cssText;
  }
};
const Et = (s) => new st(typeof s == "string" ? s : s + "", void 0, ke), Ie = (s, ...t) => {
  const e = s.length === 1 ? s[0] : t.reduce((i, r, n) => i + ((o) => {
    if (o._$cssResult$ === !0) return o.cssText;
    if (typeof o == "number") return o;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + o + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(r) + s[n + 1], s[0]);
  return new st(e, s, ke);
}, _t = (s, t) => {
  if (Re) s.adoptedStyleSheets = t.map((e) => e instanceof CSSStyleSheet ? e : e.styleSheet);
  else for (const e of t) {
    const i = document.createElement("style"), r = de.litNonce;
    r !== void 0 && i.setAttribute("nonce", r), i.textContent = e.cssText, s.appendChild(i);
  }
}, Ge = Re ? (s) => s : (s) => s instanceof CSSStyleSheet ? ((t) => {
  let e = "";
  for (const i of t.cssRules) e += i.cssText;
  return Et(e);
})(s) : s;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { is: Ct, defineProperty: Mt, getOwnPropertyDescriptor: $t, getOwnPropertyNames: St, getOwnPropertySymbols: zt, getPrototypeOf: Dt } = Object, P = globalThis, Ve = P.trustedTypes, Pt = Ve ? Ve.emptyScript : "", ve = P.reactiveElementPolyfillSupport, q = (s, t) => s, he = { toAttribute(s, t) {
  switch (t) {
    case Boolean:
      s = s ? Pt : null;
      break;
    case Object:
    case Array:
      s = s == null ? s : JSON.stringify(s);
  }
  return s;
}, fromAttribute(s, t) {
  let e = s;
  switch (t) {
    case Boolean:
      e = s !== null;
      break;
    case Number:
      e = s === null ? null : Number(s);
      break;
    case Object:
    case Array:
      try {
        e = JSON.parse(s);
      } catch {
        e = null;
      }
  }
  return e;
} }, Be = (s, t) => !Ct(s, t), Ye = { attribute: !0, type: String, converter: he, reflect: !1, useDefault: !1, hasChanged: Be };
Symbol.metadata ?? (Symbol.metadata = Symbol("metadata")), P.litPropertyMetadata ?? (P.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
let U = class extends HTMLElement {
  static addInitializer(t) {
    this._$Ei(), (this.l ?? (this.l = [])).push(t);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(t, e = Ye) {
    if (e.state && (e.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(t) && ((e = Object.create(e)).wrapped = !0), this.elementProperties.set(t, e), !e.noAccessor) {
      const i = Symbol(), r = this.getPropertyDescriptor(t, i, e);
      r !== void 0 && Mt(this.prototype, t, r);
    }
  }
  static getPropertyDescriptor(t, e, i) {
    const { get: r, set: n } = $t(this.prototype, t) ?? { get() {
      return this[e];
    }, set(o) {
      this[e] = o;
    } };
    return { get: r, set(o) {
      const l = r == null ? void 0 : r.call(this);
      n == null || n.call(this, o), this.requestUpdate(t, l, i);
    }, configurable: !0, enumerable: !0 };
  }
  static getPropertyOptions(t) {
    return this.elementProperties.get(t) ?? Ye;
  }
  static _$Ei() {
    if (this.hasOwnProperty(q("elementProperties"))) return;
    const t = Dt(this);
    t.finalize(), t.l !== void 0 && (this.l = [...t.l]), this.elementProperties = new Map(t.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(q("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(q("properties"))) {
      const e = this.properties, i = [...St(e), ...zt(e)];
      for (const r of i) this.createProperty(r, e[r]);
    }
    const t = this[Symbol.metadata];
    if (t !== null) {
      const e = litPropertyMetadata.get(t);
      if (e !== void 0) for (const [i, r] of e) this.elementProperties.set(i, r);
    }
    this._$Eh = /* @__PURE__ */ new Map();
    for (const [e, i] of this.elementProperties) {
      const r = this._$Eu(e, i);
      r !== void 0 && this._$Eh.set(r, e);
    }
    this.elementStyles = this.finalizeStyles(this.styles);
  }
  static finalizeStyles(t) {
    const e = [];
    if (Array.isArray(t)) {
      const i = new Set(t.flat(1 / 0).reverse());
      for (const r of i) e.unshift(Ge(r));
    } else t !== void 0 && e.push(Ge(t));
    return e;
  }
  static _$Eu(t, e) {
    const i = e.attribute;
    return i === !1 ? void 0 : typeof i == "string" ? i : typeof t == "string" ? t.toLowerCase() : void 0;
  }
  constructor() {
    super(), this._$Ep = void 0, this.isUpdatePending = !1, this.hasUpdated = !1, this._$Em = null, this._$Ev();
  }
  _$Ev() {
    var t;
    this._$ES = new Promise((e) => this.enableUpdating = e), this._$AL = /* @__PURE__ */ new Map(), this._$E_(), this.requestUpdate(), (t = this.constructor.l) == null || t.forEach((e) => e(this));
  }
  addController(t) {
    var e;
    (this._$EO ?? (this._$EO = /* @__PURE__ */ new Set())).add(t), this.renderRoot !== void 0 && this.isConnected && ((e = t.hostConnected) == null || e.call(t));
  }
  removeController(t) {
    var e;
    (e = this._$EO) == null || e.delete(t);
  }
  _$E_() {
    const t = /* @__PURE__ */ new Map(), e = this.constructor.elementProperties;
    for (const i of e.keys()) this.hasOwnProperty(i) && (t.set(i, this[i]), delete this[i]);
    t.size > 0 && (this._$Ep = t);
  }
  createRenderRoot() {
    const t = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
    return _t(t, this.constructor.elementStyles), t;
  }
  connectedCallback() {
    var t;
    this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this.enableUpdating(!0), (t = this._$EO) == null || t.forEach((e) => {
      var i;
      return (i = e.hostConnected) == null ? void 0 : i.call(e);
    });
  }
  enableUpdating(t) {
  }
  disconnectedCallback() {
    var t;
    (t = this._$EO) == null || t.forEach((e) => {
      var i;
      return (i = e.hostDisconnected) == null ? void 0 : i.call(e);
    });
  }
  attributeChangedCallback(t, e, i) {
    this._$AK(t, i);
  }
  _$ET(t, e) {
    var n;
    const i = this.constructor.elementProperties.get(t), r = this.constructor._$Eu(t, i);
    if (r !== void 0 && i.reflect === !0) {
      const o = (((n = i.converter) == null ? void 0 : n.toAttribute) !== void 0 ? i.converter : he).toAttribute(e, i.type);
      this._$Em = t, o == null ? this.removeAttribute(r) : this.setAttribute(r, o), this._$Em = null;
    }
  }
  _$AK(t, e) {
    var n, o;
    const i = this.constructor, r = i._$Eh.get(t);
    if (r !== void 0 && this._$Em !== r) {
      const l = i.getPropertyOptions(r), a = typeof l.converter == "function" ? { fromAttribute: l.converter } : ((n = l.converter) == null ? void 0 : n.fromAttribute) !== void 0 ? l.converter : he;
      this._$Em = r;
      const h = a.fromAttribute(e, l.type);
      this[r] = h ?? ((o = this._$Ej) == null ? void 0 : o.get(r)) ?? h, this._$Em = null;
    }
  }
  requestUpdate(t, e, i, r = !1, n) {
    var o;
    if (t !== void 0) {
      const l = this.constructor;
      if (r === !1 && (n = this[t]), i ?? (i = l.getPropertyOptions(t)), !((i.hasChanged ?? Be)(n, e) || i.useDefault && i.reflect && n === ((o = this._$Ej) == null ? void 0 : o.get(t)) && !this.hasAttribute(l._$Eu(t, i)))) return;
      this.C(t, e, i);
    }
    this.isUpdatePending === !1 && (this._$ES = this._$EP());
  }
  C(t, e, { useDefault: i, reflect: r, wrapped: n }, o) {
    i && !(this._$Ej ?? (this._$Ej = /* @__PURE__ */ new Map())).has(t) && (this._$Ej.set(t, o ?? e ?? this[t]), n !== !0 || o !== void 0) || (this._$AL.has(t) || (this.hasUpdated || i || (e = void 0), this._$AL.set(t, e)), r === !0 && this._$Em !== t && (this._$Eq ?? (this._$Eq = /* @__PURE__ */ new Set())).add(t));
  }
  async _$EP() {
    this.isUpdatePending = !0;
    try {
      await this._$ES;
    } catch (e) {
      Promise.reject(e);
    }
    const t = this.scheduleUpdate();
    return t != null && await t, !this.isUpdatePending;
  }
  scheduleUpdate() {
    return this.performUpdate();
  }
  performUpdate() {
    var i;
    if (!this.isUpdatePending) return;
    if (!this.hasUpdated) {
      if (this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this._$Ep) {
        for (const [n, o] of this._$Ep) this[n] = o;
        this._$Ep = void 0;
      }
      const r = this.constructor.elementProperties;
      if (r.size > 0) for (const [n, o] of r) {
        const { wrapped: l } = o, a = this[n];
        l !== !0 || this._$AL.has(n) || a === void 0 || this.C(n, void 0, o, a);
      }
    }
    let t = !1;
    const e = this._$AL;
    try {
      t = this.shouldUpdate(e), t ? (this.willUpdate(e), (i = this._$EO) == null || i.forEach((r) => {
        var n;
        return (n = r.hostUpdate) == null ? void 0 : n.call(r);
      }), this.update(e)) : this._$EM();
    } catch (r) {
      throw t = !1, this._$EM(), r;
    }
    t && this._$AE(e);
  }
  willUpdate(t) {
  }
  _$AE(t) {
    var e;
    (e = this._$EO) == null || e.forEach((i) => {
      var r;
      return (r = i.hostUpdated) == null ? void 0 : r.call(i);
    }), this.hasUpdated || (this.hasUpdated = !0, this.firstUpdated(t)), this.updated(t);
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
  shouldUpdate(t) {
    return !0;
  }
  update(t) {
    this._$Eq && (this._$Eq = this._$Eq.forEach((e) => this._$ET(e, this[e]))), this._$EM();
  }
  updated(t) {
  }
  firstUpdated(t) {
  }
};
U.elementStyles = [], U.shadowRootOptions = { mode: "open" }, U[q("elementProperties")] = /* @__PURE__ */ new Map(), U[q("finalized")] = /* @__PURE__ */ new Map(), ve == null || ve({ ReactiveElement: U }), (P.reactiveElementVersions ?? (P.reactiveElementVersions = [])).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Q = globalThis, Fe = (s) => s, pe = Q.trustedTypes, We = pe ? pe.createPolicy("lit-html", { createHTML: (s) => s }) : void 0, nt = "$lit$", _ = `lit$${Math.random().toFixed(9).slice(2)}$`, ot = "?" + _, Ht = `<${ot}>`, I = document, X = () => I.createComment(""), J = (s) => s === null || typeof s != "object" && typeof s != "function", Oe = Array.isArray, Tt = (s) => Oe(s) || typeof (s == null ? void 0 : s[Symbol.iterator]) == "function", we = `[ 	
\f\r]`, F = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, Ze = /-->/g, qe = />/g, H = RegExp(`>|${we}(?:([^\\s"'>=/]+)(${we}*=${we}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), Qe = /'/g, Ke = /"/g, at = /^(?:script|style|textarea|title)$/i, Rt = (s) => (t, ...e) => ({ _$litType$: s, strings: t, values: e }), C = Rt(1), V = Symbol.for("lit-noChange"), A = Symbol.for("lit-nothing"), Xe = /* @__PURE__ */ new WeakMap(), T = I.createTreeWalker(I, 129);
function lt(s, t) {
  if (!Oe(s) || !s.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return We !== void 0 ? We.createHTML(t) : t;
}
const kt = (s, t) => {
  const e = s.length - 1, i = [];
  let r, n = t === 2 ? "<svg>" : t === 3 ? "<math>" : "", o = F;
  for (let l = 0; l < e; l++) {
    const a = s[l];
    let h, g, d = -1, w = 0;
    for (; w < a.length && (o.lastIndex = w, g = o.exec(a), g !== null); ) w = o.lastIndex, o === F ? g[1] === "!--" ? o = Ze : g[1] !== void 0 ? o = qe : g[2] !== void 0 ? (at.test(g[2]) && (r = RegExp("</" + g[2], "g")), o = H) : g[3] !== void 0 && (o = H) : o === H ? g[0] === ">" ? (o = r ?? F, d = -1) : g[1] === void 0 ? d = -2 : (d = o.lastIndex - g[2].length, h = g[1], o = g[3] === void 0 ? H : g[3] === '"' ? Ke : Qe) : o === Ke || o === Qe ? o = H : o === Ze || o === qe ? o = F : (o = H, r = void 0);
    const E = o === H && s[l + 1].startsWith("/>") ? " " : "";
    n += o === F ? a + Ht : d >= 0 ? (i.push(h), a.slice(0, d) + nt + a.slice(d) + _ + E) : a + _ + (d === -2 ? l : E);
  }
  return [lt(s, n + (s[e] || "<?>") + (t === 2 ? "</svg>" : t === 3 ? "</math>" : "")), i];
};
class ee {
  constructor({ strings: t, _$litType$: e }, i) {
    let r;
    this.parts = [];
    let n = 0, o = 0;
    const l = t.length - 1, a = this.parts, [h, g] = kt(t, e);
    if (this.el = ee.createElement(h, i), T.currentNode = this.el.content, e === 2 || e === 3) {
      const d = this.el.content.firstChild;
      d.replaceWith(...d.childNodes);
    }
    for (; (r = T.nextNode()) !== null && a.length < l; ) {
      if (r.nodeType === 1) {
        if (r.hasAttributes()) for (const d of r.getAttributeNames()) if (d.endsWith(nt)) {
          const w = g[o++], E = r.getAttribute(d).split(_), se = /([.?@])?(.*)/.exec(w);
          a.push({ type: 1, index: n, name: se[2], strings: E, ctor: se[1] === "." ? Bt : se[1] === "?" ? Ot : se[1] === "@" ? Ut : me }), r.removeAttribute(d);
        } else d.startsWith(_) && (a.push({ type: 6, index: n }), r.removeAttribute(d));
        if (at.test(r.tagName)) {
          const d = r.textContent.split(_), w = d.length - 1;
          if (w > 0) {
            r.textContent = pe ? pe.emptyScript : "";
            for (let E = 0; E < w; E++) r.append(d[E], X()), T.nextNode(), a.push({ type: 2, index: ++n });
            r.append(d[w], X());
          }
        }
      } else if (r.nodeType === 8) if (r.data === ot) a.push({ type: 2, index: n });
      else {
        let d = -1;
        for (; (d = r.data.indexOf(_, d + 1)) !== -1; ) a.push({ type: 7, index: n }), d += _.length - 1;
      }
      n++;
    }
  }
  static createElement(t, e) {
    const i = I.createElement("template");
    return i.innerHTML = t, i;
  }
}
function Y(s, t, e = s, i) {
  var o, l;
  if (t === V) return t;
  let r = i !== void 0 ? (o = e._$Co) == null ? void 0 : o[i] : e._$Cl;
  const n = J(t) ? void 0 : t._$litDirective$;
  return (r == null ? void 0 : r.constructor) !== n && ((l = r == null ? void 0 : r._$AO) == null || l.call(r, !1), n === void 0 ? r = void 0 : (r = new n(s), r._$AT(s, e, i)), i !== void 0 ? (e._$Co ?? (e._$Co = []))[i] = r : e._$Cl = r), r !== void 0 && (t = Y(s, r._$AS(s, t.values), r, i)), t;
}
class It {
  constructor(t, e) {
    this._$AV = [], this._$AN = void 0, this._$AD = t, this._$AM = e;
  }
  get parentNode() {
    return this._$AM.parentNode;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  u(t) {
    const { el: { content: e }, parts: i } = this._$AD, r = ((t == null ? void 0 : t.creationScope) ?? I).importNode(e, !0);
    T.currentNode = r;
    let n = T.nextNode(), o = 0, l = 0, a = i[0];
    for (; a !== void 0; ) {
      if (o === a.index) {
        let h;
        a.type === 2 ? h = new ie(n, n.nextSibling, this, t) : a.type === 1 ? h = new a.ctor(n, a.name, a.strings, this, t) : a.type === 6 && (h = new Nt(n, this, t)), this._$AV.push(h), a = i[++l];
      }
      o !== (a == null ? void 0 : a.index) && (n = T.nextNode(), o++);
    }
    return T.currentNode = I, r;
  }
  p(t) {
    let e = 0;
    for (const i of this._$AV) i !== void 0 && (i.strings !== void 0 ? (i._$AI(t, i, e), e += i.strings.length - 2) : i._$AI(t[e])), e++;
  }
}
class ie {
  get _$AU() {
    var t;
    return ((t = this._$AM) == null ? void 0 : t._$AU) ?? this._$Cv;
  }
  constructor(t, e, i, r) {
    this.type = 2, this._$AH = A, this._$AN = void 0, this._$AA = t, this._$AB = e, this._$AM = i, this.options = r, this._$Cv = (r == null ? void 0 : r.isConnected) ?? !0;
  }
  get parentNode() {
    let t = this._$AA.parentNode;
    const e = this._$AM;
    return e !== void 0 && (t == null ? void 0 : t.nodeType) === 11 && (t = e.parentNode), t;
  }
  get startNode() {
    return this._$AA;
  }
  get endNode() {
    return this._$AB;
  }
  _$AI(t, e = this) {
    t = Y(this, t, e), J(t) ? t === A || t == null || t === "" ? (this._$AH !== A && this._$AR(), this._$AH = A) : t !== this._$AH && t !== V && this._(t) : t._$litType$ !== void 0 ? this.$(t) : t.nodeType !== void 0 ? this.T(t) : Tt(t) ? this.k(t) : this._(t);
  }
  O(t) {
    return this._$AA.parentNode.insertBefore(t, this._$AB);
  }
  T(t) {
    this._$AH !== t && (this._$AR(), this._$AH = this.O(t));
  }
  _(t) {
    this._$AH !== A && J(this._$AH) ? this._$AA.nextSibling.data = t : this.T(I.createTextNode(t)), this._$AH = t;
  }
  $(t) {
    var n;
    const { values: e, _$litType$: i } = t, r = typeof i == "number" ? this._$AC(t) : (i.el === void 0 && (i.el = ee.createElement(lt(i.h, i.h[0]), this.options)), i);
    if (((n = this._$AH) == null ? void 0 : n._$AD) === r) this._$AH.p(e);
    else {
      const o = new It(r, this), l = o.u(this.options);
      o.p(e), this.T(l), this._$AH = o;
    }
  }
  _$AC(t) {
    let e = Xe.get(t.strings);
    return e === void 0 && Xe.set(t.strings, e = new ee(t)), e;
  }
  k(t) {
    Oe(this._$AH) || (this._$AH = [], this._$AR());
    const e = this._$AH;
    let i, r = 0;
    for (const n of t) r === e.length ? e.push(i = new ie(this.O(X()), this.O(X()), this, this.options)) : i = e[r], i._$AI(n), r++;
    r < e.length && (this._$AR(i && i._$AB.nextSibling, r), e.length = r);
  }
  _$AR(t = this._$AA.nextSibling, e) {
    var i;
    for ((i = this._$AP) == null ? void 0 : i.call(this, !1, !0, e); t !== this._$AB; ) {
      const r = Fe(t).nextSibling;
      Fe(t).remove(), t = r;
    }
  }
  setConnected(t) {
    var e;
    this._$AM === void 0 && (this._$Cv = t, (e = this._$AP) == null || e.call(this, t));
  }
}
class me {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(t, e, i, r, n) {
    this.type = 1, this._$AH = A, this._$AN = void 0, this.element = t, this.name = e, this._$AM = r, this.options = n, i.length > 2 || i[0] !== "" || i[1] !== "" ? (this._$AH = Array(i.length - 1).fill(new String()), this.strings = i) : this._$AH = A;
  }
  _$AI(t, e = this, i, r) {
    const n = this.strings;
    let o = !1;
    if (n === void 0) t = Y(this, t, e, 0), o = !J(t) || t !== this._$AH && t !== V, o && (this._$AH = t);
    else {
      const l = t;
      let a, h;
      for (t = n[0], a = 0; a < n.length - 1; a++) h = Y(this, l[i + a], e, a), h === V && (h = this._$AH[a]), o || (o = !J(h) || h !== this._$AH[a]), h === A ? t = A : t !== A && (t += (h ?? "") + n[a + 1]), this._$AH[a] = h;
    }
    o && !r && this.j(t);
  }
  j(t) {
    t === A ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, t ?? "");
  }
}
class Bt extends me {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(t) {
    this.element[this.name] = t === A ? void 0 : t;
  }
}
class Ot extends me {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(t) {
    this.element.toggleAttribute(this.name, !!t && t !== A);
  }
}
class Ut extends me {
  constructor(t, e, i, r, n) {
    super(t, e, i, r, n), this.type = 5;
  }
  _$AI(t, e = this) {
    if ((t = Y(this, t, e, 0) ?? A) === V) return;
    const i = this._$AH, r = t === A && i !== A || t.capture !== i.capture || t.once !== i.once || t.passive !== i.passive, n = t !== A && (i === A || r);
    r && this.element.removeEventListener(this.name, this, i), n && this.element.addEventListener(this.name, this, t), this._$AH = t;
  }
  handleEvent(t) {
    var e;
    typeof this._$AH == "function" ? this._$AH.call(((e = this.options) == null ? void 0 : e.host) ?? this.element, t) : this._$AH.handleEvent(t);
  }
}
class Nt {
  constructor(t, e, i) {
    this.element = t, this.type = 6, this._$AN = void 0, this._$AM = e, this.options = i;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(t) {
    Y(this, t);
  }
}
const xe = Q.litHtmlPolyfillSupport;
xe == null || xe(ee, ie), (Q.litHtmlVersions ?? (Q.litHtmlVersions = [])).push("3.3.3");
const Lt = (s, t, e) => {
  const i = (e == null ? void 0 : e.renderBefore) ?? t;
  let r = i._$litPart$;
  if (r === void 0) {
    const n = (e == null ? void 0 : e.renderBefore) ?? null;
    i._$litPart$ = r = new ie(t.insertBefore(X(), n), n, void 0, e ?? {});
  }
  return r._$AI(s), r;
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const k = globalThis;
class N extends U {
  constructor() {
    super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
  }
  createRenderRoot() {
    var e;
    const t = super.createRenderRoot();
    return (e = this.renderOptions).renderBefore ?? (e.renderBefore = t.firstChild), t;
  }
  update(t) {
    const e = this.render();
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(t), this._$Do = Lt(e, this.renderRoot, this.renderOptions);
  }
  connectedCallback() {
    var t;
    super.connectedCallback(), (t = this._$Do) == null || t.setConnected(!0);
  }
  disconnectedCallback() {
    var t;
    super.disconnectedCallback(), (t = this._$Do) == null || t.setConnected(!1);
  }
  render() {
    return V;
  }
}
var rt;
N._$litElement$ = !0, N.finalized = !0, (rt = k.litElementHydrateSupport) == null || rt.call(k, { LitElement: N });
const ye = k.litElementPolyfillSupport;
ye == null || ye({ LitElement: N });
(k.litElementVersions ?? (k.litElementVersions = [])).push("4.2.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const jt = { attribute: !0, type: String, converter: he, reflect: !1, hasChanged: Be }, Gt = (s = jt, t, e) => {
  const { kind: i, metadata: r } = e;
  let n = globalThis.litPropertyMetadata.get(r);
  if (n === void 0 && globalThis.litPropertyMetadata.set(r, n = /* @__PURE__ */ new Map()), i === "setter" && ((s = Object.create(s)).wrapped = !0), n.set(e.name, s), i === "accessor") {
    const { name: o } = e;
    return { set(l) {
      const a = t.get.call(this);
      t.set.call(this, l), this.requestUpdate(o, a, s, !0, l);
    }, init(l) {
      return l !== void 0 && this.C(o, void 0, s, l), l;
    } };
  }
  if (i === "setter") {
    const { name: o } = e;
    return function(l) {
      const a = this[o];
      t.call(this, l), this.requestUpdate(o, a, s, !0, l);
    };
  }
  throw Error("Unsupported decorator location: " + i);
};
function re(s) {
  return (t, e) => typeof e == "object" ? Gt(s, t, e) : ((i, r, n) => {
    const o = r.hasOwnProperty(n);
    return r.constructor.createProperty(n, i), o ? Object.getOwnPropertyDescriptor(r, n) : void 0;
  })(s, t, e);
}
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
function fe(s) {
  return re({ ...s, state: !0, attribute: !1 });
}
const Vt = "data:image/png;base64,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";
function dt(s, t) {
  customElements.get(s) || customElements.define(s, t);
  const e = () => {
    customElements.get(s) !== t && customElements.define(s, t);
  };
  customElements.whenDefined("home-assistant").then(e).catch(() => {
  }), globalThis.setTimeout(e, 2e3);
}
const Je = 0, Yt = 100;
function ct(s) {
  return Number.isNaN(s) ? Je : Math.min(Yt, Math.max(Je, s));
}
function Ft(s, t, e) {
  if (t < 0 || t >= s.length || e === 0)
    return s.map((r) => ({ ...r }));
  const i = s[t].group;
  return s.map((r) => r.group !== i || r.unavailable ? { ...r } : {
    ...r,
    volume: ct(r.volume + e)
  });
}
function Wt(s, t, e) {
  if (t < 0 || t >= s.length)
    return s.map((o) => ({ ...o }));
  const i = s[t].volume, n = ct(e) - i;
  return Ft(s, t, n);
}
function Zt(s, t, e) {
  if (t < 0 || t >= s.length)
    return s.map((r) => ({ ...r }));
  const i = s.find(
    (r, n) => n !== t && r.group === e
  );
  return s.map((r, n) => n !== t ? { ...r } : {
    ...r,
    group: e,
    source: (i == null ? void 0 : i.source) ?? r.source
  });
}
var x, te, Ce;
class qt extends HTMLElement {
  constructor() {
    super(...arguments);
    b(this, te);
    b(this, x, null);
  }
  static get observedAttributes() {
    return ["header"];
  }
  get header() {
    return this.getAttribute("header");
  }
  set header(e) {
    if (e == null || e === "") {
      this.removeAttribute("header");
      return;
    }
    this.setAttribute("header", e);
  }
  connectedCallback() {
    if (this.shadowRoot)
      return;
    const e = this.attachShadow({ mode: "open" });
    e.innerHTML = `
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
    `, p(this, x, e.querySelector(".header")), u(this, te, Ce).call(this);
  }
  attributeChangedCallback() {
    u(this, te, Ce).call(this);
  }
}
x = new WeakMap(), te = new WeakSet(), Ce = function() {
  if (!c(this, x))
    return;
  const e = this.getAttribute("header");
  e ? (c(this, x).textContent = e, c(this, x).setAttribute("data-visible", "")) : (c(this, x).textContent = "", c(this, x).removeAttribute("data-visible"));
};
function Qt() {
  customElements.get("ha-card") || customElements.define("ha-card", qt);
}
const K = [
  "a",
  "b",
  "c",
  "d",
  "e",
  "f"
];
function Me(s) {
  const t = Math.max(1, Math.min(K.length, Math.floor(s)));
  return K.slice(0, t);
}
const ut = "episode_rsp", ne = ["None", "Sonos"], Kt = {
  A: "a",
  B: "b",
  C: "c",
  D: "d",
  E: "e",
  F: "f"
};
function oe() {
  return [
    {
      id: "zone-1",
      name: "Zone 1",
      power: !0,
      source: "Sonos",
      volume: 70,
      group: "a",
      sources: [...ne]
    },
    {
      id: "zone-2",
      name: "Zone 2",
      power: !0,
      source: "Sonos",
      volume: 55,
      group: "b",
      sources: [...ne]
    },
    {
      id: "zone-3",
      name: "Zone 3",
      power: !0,
      source: "Sonos",
      volume: 40,
      group: "c",
      sources: [...ne]
    },
    {
      id: "zone-4",
      name: "Zone 4",
      power: !0,
      source: "Sonos",
      volume: 40,
      group: "c",
      sources: [...ne]
    }
  ];
}
function Ee(s) {
  return s.map((t) => ({
    ...t,
    sources: [...t.sources]
  }));
}
function Xt(s) {
  if (typeof s == "string") {
    const t = s.toLowerCase();
    if (K.includes(t))
      return t;
    const e = Kt[s.toUpperCase()];
    if (e)
      return e;
  }
  return typeof s == "number" && s >= 0 && s < K.length ? K[s] : "a";
}
function Jt(s) {
  return s.toUpperCase();
}
function ei(s, t) {
  var n, o, l;
  if ((n = t.entities) != null && n.length)
    return [...t.entities];
  const e = t.entity;
  if (!e || !(s != null && s.states[e]))
    return [];
  const i = (l = (o = s.entities) == null ? void 0 : o[e]) == null ? void 0 : l.device_id;
  if (!i || !s.entities)
    return [e];
  const r = Object.values(s.entities).filter((a) => {
    var h;
    return !((h = a == null ? void 0 : a.entity_id) != null && h.startsWith("media_player.")) || a.device_id !== i || a.disabled_by || a.hidden_by || a.platform && a.platform !== ut ? !1 : !!s.states[a.entity_id];
  }).map((a) => a.entity_id);
  return r.length ? r : [e];
}
function ti(s) {
  const t = s.attributes.volume_level;
  return typeof t != "number" || Number.isNaN(t) ? 0 : Math.round(Math.min(1, Math.max(0, t)) * 100);
}
function ii(s) {
  const t = s.attributes.source_list;
  if (Array.isArray(t) && t.length)
    return t.map(String);
  const e = s.attributes.source;
  return e ? [String(e)] : ["None"];
}
const ri = /^(?:EA-RSP(?:-\d+D-\d+)?|Episode(?:\s+Amp)?)\s+/iu;
function si(s, t) {
  var a, h, g;
  const e = s.attributes.episode_zone_name;
  if (typeof e == "string" && e.trim())
    return e.trim();
  const i = (a = t == null ? void 0 : t.entities) == null ? void 0 : a[s.entity_id];
  for (const d of [i == null ? void 0 : i.name, i == null ? void 0 : i.original_name])
    if (typeof d == "string" && d.trim())
      return d.trim();
  const r = (h = s.attributes.friendly_name) == null ? void 0 : h.trim();
  if (!r)
    return s.entity_id;
  const n = [], o = i != null && i.device_id ? (g = t == null ? void 0 : t.devices) == null ? void 0 : g[i.device_id] : void 0;
  if (o)
    for (const d of [
      o.name_by_user,
      o.name,
      o.model
    ])
      typeof d == "string" && d.trim() && n.push(d.trim());
  let l = r;
  for (const d of n)
    if (l !== d && l.startsWith(`${d} `)) {
      l = l.slice(d.length + 1).trim();
      break;
    }
  return l = l.replace(ri, "").trim(), l || r;
}
function et(s, t) {
  const e = s.attributes.episode_output_group_label ?? s.attributes.episode_output_group, i = s.attributes.source, r = ii(s), n = s.attributes.is_volume_muted === !1;
  return {
    id: s.entity_id,
    entityId: s.entity_id,
    name: si(s, t),
    power: s.state !== "unavailable" && n,
    source: i ? String(i) : "None",
    volume: ti(s),
    group: Xt(e),
    sources: r.includes("None") ? r : ["None", ...r]
  };
}
const $e = /* @__PURE__ */ new Map();
function ni(s) {
  return s.state === "unavailable";
}
function tt(s) {
  var e;
  const t = s.attributes.episode_zone_index;
  return typeof t == "number" ? t : ((e = $e.get(s.entity_id)) == null ? void 0 : e.index) ?? Number.MAX_SAFE_INTEGER;
}
function oi(s, t) {
  if (!s)
    return null;
  const e = ei(s, t);
  if (!e.length)
    return null;
  const i = e.map((r) => s.states[r]).filter((r) => !!r);
  return i.length ? (i.sort((r, n) => {
    const o = tt(r) - tt(n);
    return o !== 0 ? o : r.entity_id.localeCompare(n.entity_id);
  }), i.map((r) => {
    const n = $e.get(r.entity_id);
    if (ni(r)) {
      const a = (n == null ? void 0 : n.zone) ?? et(r, s);
      return {
        ...a,
        id: r.entity_id,
        entityId: r.entity_id,
        sources: [...a.sources],
        unavailable: !0
      };
    }
    const o = et(r, s), l = r.attributes.episode_zone_index;
    return $e.set(r.entity_id, {
      index: typeof l == "number" ? l : (n == null ? void 0 : n.index) ?? Number.MAX_SAFE_INTEGER,
      zone: { ...o, sources: [...o.sources], unavailable: !1 }
    }), { ...o, unavailable: !1 };
  })) : null;
}
function ae(s) {
  var t;
  return !!(s != null && s.entity || (t = s == null ? void 0 : s.entities) != null && t.length);
}
const ai = 3e3;
function le(s, t, e, i = Date.now(), r = ai) {
  const n = s.get(t);
  s.set(t, {
    ...n,
    ...e,
    until: i + r
  });
}
function li(s, t, e = Date.now()) {
  return s.map((i) => {
    const r = i.entityId;
    if (!r)
      return i;
    const n = t.get(r);
    if (!n)
      return i;
    if (n.until < e)
      return t.delete(r), i;
    const o = { until: n.until };
    let l = i.volume, a = i.power, h = i.source, g = i.group;
    return n.volume !== void 0 && (Math.abs(i.volume - n.volume) <= 1 || (o.volume = n.volume, l = n.volume)), n.power !== void 0 && (i.power === n.power || (o.power = n.power, a = n.power)), n.source !== void 0 && (i.source === n.source || (o.source = n.source, h = n.source)), n.group !== void 0 && (i.group === n.group || (o.group = n.group, g = n.group)), o.volume !== void 0 || o.power !== void 0 || o.source !== void 0 || o.group !== void 0 ? t.set(r, o) : t.delete(r), { ...i, volume: l, power: a, source: h, group: g };
  });
}
const di = {
  entity: {
    multiple: !1,
    filter: { domain: "media_player" }
  }
}, ci = {
  entity: {
    multiple: !0,
    filter: { domain: "media_player" }
  }
}, ui = [
  {
    name: "title",
    selector: { text: {} }
  },
  {
    name: "entity",
    selector: di
  },
  {
    type: "expandable",
    name: "",
    flatten: !0,
    title: "Advanced",
    schema: [
      {
        name: "entities",
        selector: ci
      }
    ]
  }
], hi = {
  title: "Title",
  entity: "Zone entity",
  entities: "Zone entities"
}, pi = {
  title: "Optional heading above the amp chassis.",
  entity: "Any zone media_player on the amp; sibling zones are discovered via the shared device.",
  entities: "Optional explicit list of zone media_players (skips device discovery when set)."
};
function mi(s) {
  if ((s == null ? void 0 : s.zones) != null)
    throw new Error(
      "Draft zones are preview-only; remove zones to use the visual editor."
    );
}
function fi(s) {
  if (s.name)
    return hi[s.name];
}
function gi(s) {
  if (s.name)
    return pi[s.name];
}
function Ai() {
  return {
    schema: ui,
    computeLabel: fi,
    computeHelper: gi,
    assertConfig: mi
  };
}
function bi(s, t) {
  const e = [s ?? [], t ?? []];
  for (const i of e) {
    const r = i.find((n) => n.startsWith("media_player."));
    if (r)
      return r;
  }
  return "media_player.episode_zone_1";
}
function vi(s, t) {
  const e = s.entity_id ?? s.entityId;
  return !e || !e.startsWith("media_player.") || s.platform && s.platform !== "episode_rsp" ? null : {
    config: {
      type: `custom:${t}`,
      entity: e
    }
  };
}
const wi = Ie`
  :host {
    container-type: inline-size;
  }
`, ht = Ie`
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
`, xi = 135;
function W(s) {
  const t = Math.max(1, Math.floor(s) || 1);
  let e;
  t <= 4 ? e = t : t === 6 ? e = 3 : e = 4;
  const i = Math.max(1, Math.ceil(e / 2));
  return {
    preferredCols: e,
    compactCols: i,
    wrapAtPx: e * xi
  };
}
function yi(s, t) {
  const { preferredCols: e, compactCols: i, wrapAtPx: r } = W(s);
  return t <= 0 ? e : t < r ? i : e;
}
function _e(s, t) {
  const e = new Event("haptic", {
    bubbles: !0,
    composed: !0,
    cancelable: !1
  });
  e.detail = t, s.dispatchEvent(e);
}
var Ei = Object.defineProperty, ge = (s, t, e, i) => {
  for (var r = void 0, n = s.length - 1, o; n >= 0; n--)
    (o = s[n]) && (r = o(t, e, r) || r);
  return r && Ei(t, e, r), r;
};
const it = 32, _i = "episode-zone-strip";
var v, M, m, Se, pt, mt, ft, L, ce, ze, gt, j, $, De, At, bt;
const Ue = class Ue extends N {
  constructor() {
    super(...arguments);
    b(this, m);
    b(this, v);
    b(this, M);
    b(this, L);
    b(this, j);
    b(this, $);
    this.index = 0, this.groups = Me(4), this._openMenu = null, p(this, v, null), p(this, M, null), p(this, L, (e) => {
      if (!this._openMenu)
        return;
      const i = e.composedPath();
      i.includes(this) && i.some(
        (n) => n instanceof HTMLElement && n.classList.contains("menu")
      ) || (this._openMenu = null);
    }), p(this, j, (e) => {
      c(this, v) && u(this, m, ce).call(this, u(this, m, ze).call(this, c(this, v), e.clientY), !0);
    }), p(this, $, (e) => {
      if (c(this, v))
        try {
          c(this, v).releasePointerCapture(e.pointerId);
        } catch {
        }
      u(this, m, De).call(this);
    });
  }
  connectedCallback() {
    super.connectedCallback(), window.addEventListener("pointerdown", c(this, L), !0);
  }
  disconnectedCallback() {
    u(this, m, De).call(this), window.removeEventListener("pointerdown", c(this, L), !0), super.disconnectedCallback();
  }
  render() {
    const e = this.zone;
    if (!e)
      return A;
    const i = Math.round(e.volume), r = Math.round(e.volume / 100 * it);
    return C`
      <div
        class="strip"
        data-powered=${e.power ? "true" : "false"}
        data-group=${e.group}
        data-unavailable=${e.unavailable ? "true" : "false"}
      >
        <p class="zone-label">${e.name}</p>

        <button
          class="power"
          type="button"
          aria-label="${e.name} power"
          aria-pressed=${e.power ? "true" : "false"}
          title=${e.power ? "Power on" : "Power off"}
          ?disabled=${!!e.unavailable}
          @click=${u(this, m, bt)}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path
              fill="currentColor"
              d="M13 3h-2v10h2V3zm4.83 2.17-1.42 1.42A6.92 6.92 0 0 1 19 12a7 7 0 1 1-14 0c0-2.16.98-4.1 2.53-5.41L6.11 5.17A8.96 8.96 0 0 0 3 12a9 9 0 1 0 18 0c0-2.74-1.23-5.2-3.17-6.83z"
            />
          </svg>
        </button>

        <div class="field">
          <span class="field-label" id="source-label-${e.id}">Source</span>
          ${u(this, m, Se).call(this, {
      kind: "source",
      labelId: `source-label-${e.id}`,
      ariaLabel: `${e.name} source`,
      display: e.source,
      options: e.sources.map((n) => ({
        value: n,
        label: n,
        selected: e.source === n
      }))
    })}
        </div>

        <div class="fader-block">
          <div class="fader-row">
            <div
              class="meter"
              role="img"
              aria-label="${e.name} level ${i} percent"
            >
              ${Array.from({ length: it }, (n, o) => {
      const l = o < r;
      return C`<span
                  class="meter-seg"
                  ?data-on=${l}
                ></span>`;
    })}
            </div>

            <div
              class="fader-well"
              role="slider"
              tabindex=${e.unavailable ? "-1" : "0"}
              aria-disabled=${e.unavailable ? "true" : "false"}
              aria-label="${e.name} volume"
              aria-valuemin="0"
              aria-valuemax="100"
              aria-valuenow=${i}
              aria-valuetext="${i} percent"
              style=${`--fader-volume: ${i}`}
              @pointerdown=${u(this, m, gt)}
              @keydown=${u(this, m, At)}
            >
              <div class="fader-groove" aria-hidden="true"></div>
              <div class="fader-thumb" aria-hidden="true"></div>
            </div>
          </div>

          <div class="volume-readout">
            <strong>${i}</strong>%
          </div>
        </div>

        <div class="field">
          <span class="field-label" id="group-label-${e.id}">Group</span>
          ${u(this, m, Se).call(this, {
      kind: "group",
      labelId: `group-label-${e.id}`,
      ariaLabel: `${e.name} zone group`,
      display: e.group.toUpperCase(),
      options: u(this, m, pt).call(this).map((n) => ({
        value: n,
        label: n.toUpperCase(),
        selected: e.group === n
      }))
    })}
        </div>
      </div>
    `;
  }
};
v = new WeakMap(), M = new WeakMap(), m = new WeakSet(), Se = function(e) {
  const i = this._openMenu === e.kind;
  return C`
      <div class="menu" data-kind=${e.kind}>
        <button
          class="menu-trigger"
          type="button"
          aria-labelledby=${e.labelId}
          aria-label="${e.ariaLabel}, ${e.display}"
          aria-haspopup="listbox"
          aria-expanded=${i ? "true" : "false"}
          ?disabled=${!!this.zone.unavailable}
          @click=${(r) => u(this, m, mt).call(this, e.kind, r)}
        >
          <span>${e.display}</span>
        </button>
        ${i ? C`
              <ul
                class="menu-list"
                role="listbox"
                aria-label=${e.ariaLabel}
              >
                ${e.options.map(
    (r) => C`
                    <li role="presentation">
                      <button
                        class="menu-option"
                        type="button"
                        role="option"
                        aria-selected=${r.selected ? "true" : "false"}
                        data-selected=${r.selected ? "true" : "false"}
                        @click=${(n) => u(this, m, ft).call(this, e.kind, r.value, n)}
                      >
                        ${r.label}
                      </button>
                    </li>
                  `
  )}
              </ul>
            ` : A}
      </div>
    `;
}, pt = function() {
  const e = this.groups.length ? this.groups : Me(4);
  return e.includes(this.zone.group) ? e : [...e, this.zone.group];
}, mt = function(e, i) {
  i.stopPropagation(), !this.zone.unavailable && (this._openMenu = this._openMenu === e ? null : e);
}, ft = function(e, i, r) {
  if (r.stopPropagation(), this._openMenu = null, e === "source") {
    this.dispatchEvent(
      new CustomEvent("zone-source", {
        detail: { index: this.index, source: i },
        bubbles: !0,
        composed: !0
      })
    );
    return;
  }
  this.dispatchEvent(
    new CustomEvent("zone-group", {
      detail: { index: this.index, group: i },
      bubbles: !0,
      composed: !0
    })
  );
}, L = new WeakMap(), ce = function(e, i) {
  i && e !== c(this, M) && (p(this, M, e), _e(this, "selection")), this.dispatchEvent(
    new CustomEvent("zone-volume", {
      detail: { index: this.index, volume: e },
      bubbles: !0,
      composed: !0
    })
  );
}, ze = function(e, i) {
  const r = e.getBoundingClientRect(), n = e.querySelector(".fader-thumb"), o = n ? n.getBoundingClientRect().height : r.height * 0.06, l = Math.max(r.height - o, 1), a = i - r.top - o / 2, h = Math.min(Math.max(a, 0), l);
  return Math.round(100 - h / l * 100);
}, gt = function(e) {
  if (e.preventDefault(), e.stopPropagation(), this.zone.unavailable)
    return;
  this._openMenu = null;
  const i = e.currentTarget;
  p(this, v, i), p(this, M, null), i.setPointerCapture(e.pointerId), _e(this, "light"), u(this, m, ce).call(this, u(this, m, ze).call(this, i, e.clientY), !0), i.addEventListener("pointermove", c(this, j)), i.addEventListener("pointerup", c(this, $)), i.addEventListener("pointercancel", c(this, $));
}, j = new WeakMap(), $ = new WeakMap(), De = function() {
  c(this, v) && (c(this, v).removeEventListener("pointermove", c(this, j)), c(this, v).removeEventListener("pointerup", c(this, $)), c(this, v).removeEventListener("pointercancel", c(this, $)), p(this, v, null), p(this, M, null));
}, At = function(e) {
  if (this.zone.unavailable)
    return;
  const i = e.shiftKey ? 10 : 1;
  let r;
  switch (e.key) {
    case "ArrowUp":
    case "ArrowRight":
      r = Math.min(100, this.zone.volume + i);
      break;
    case "ArrowDown":
    case "ArrowLeft":
      r = Math.max(0, this.zone.volume - i);
      break;
    case "Home":
      r = 0;
      break;
    case "End":
      r = 100;
      break;
    case "PageUp":
      r = Math.min(100, this.zone.volume + 10);
      break;
    case "PageDown":
      r = Math.max(0, this.zone.volume - 10);
      break;
    default:
      return;
  }
  e.preventDefault(), e.stopPropagation(), u(this, m, ce).call(this, r, !0);
}, bt = function(e) {
  e.stopPropagation(), !this.zone.unavailable && (this._openMenu = null, _e(this, "medium"), this.dispatchEvent(
    new CustomEvent("zone-power", {
      detail: { index: this.index, power: !this.zone.power },
      bubbles: !0,
      composed: !0
    })
  ));
}, Ue.styles = [
  ht,
  Ie`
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
let B = Ue;
ge([
  re({ attribute: !1 })
], B.prototype, "zone");
ge([
  re({ type: Number })
], B.prototype, "index");
ge([
  re({ attribute: !1 })
], B.prototype, "groups");
ge([
  fe()
], B.prototype, "_openMenu");
dt(_i, B);
var Ci = Object.defineProperty, Ae = (s, t, e, i) => {
  for (var r = void 0, n = s.length - 1, o; n >= 0; n--)
    (o = s[n]) && (r = o(t, e, r) || r);
  return r && Ci(t, e, r), r;
};
const Pe = "episode-amp-card", Mi = "Episode Amplifier", $i = "Multi-zone volume, power, source, and group controls for Episode EA-RSP amplifiers.";
var S, R, G, z, y, D, f, ue, He, Z, vt, wt, Te, xt, yt;
const Ne = class Ne extends N {
  constructor() {
    super(...arguments);
    b(this, f);
    b(this, S);
    b(this, R);
    b(this, G);
    b(this, z);
    b(this, y);
    b(this, D);
    this._zones = oe(), this._cols = W(4).preferredCols, p(this, S, !1), p(this, R, 0), p(this, G, 0), p(this, z, null), p(this, y, /* @__PURE__ */ new Map()), p(this, D, null);
  }
  static getStubConfig(e, i, r) {
    return {
      entity: bi(i, r)
    };
  }
  static getConfigForm() {
    return Ai();
  }
  setConfig(e) {
    var i;
    if (!e || typeof e != "object")
      throw new Error("Invalid configuration for episode-amp-card");
    this._config = {
      ...e,
      entities: e.entities ? [...e.entities] : void 0,
      zones: e.zones ? Ee(e.zones) : void 0
    }, ae(this._config) ? u(this, f, He).call(this) : this._zones = Ee(
      (i = this._config.zones) != null && i.length ? this._config.zones : oe()
    );
  }
  getCardSize() {
    const e = this._cols || W(this._zones.length).preferredCols, i = Math.max(1, Math.ceil(this._zones.length / e));
    return Math.max(3, 2 + i * 2);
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
    super.connectedCallback(), p(this, D, new ResizeObserver((e) => {
      var r;
      const i = ((r = e[0]) == null ? void 0 : r.contentRect.width) ?? this.clientWidth;
      u(this, f, ue).call(this, i);
    })), c(this, D).observe(this);
  }
  disconnectedCallback() {
    var e;
    (e = c(this, D)) == null || e.disconnect(), p(this, D, null), super.disconnectedCallback();
  }
  willUpdate(e) {
    e.has("hass") && ae(this._config) && u(this, f, He).call(this), e.has("_zones") && u(this, f, ue).call(this, this.clientWidth || W(this._zones.length).wrapAtPx);
  }
  firstUpdated() {
    Qt(), this._config || this.setConfig({ zones: oe() }), u(this, f, ue).call(this, this.clientWidth);
  }
  render() {
    const i = ae(this._config) && this.hass && this._zones.every((o) => !o.entityId), r = W(this._zones.length), n = this._cols;
    return C`
      <ha-card>
        <div class="brand-header">
          <img
            class="brand-mark"
            src=${Vt}
            alt="Episode"
            draggable="false"
          />
        </div>
        ${i ? C`<p class="card-status">
              Zone media players not found. Check
              <code>entity</code> / <code>entities</code> in the card config.
            </p>` : A}
        <div
          class="mixer"
          role="group"
          aria-label="Amplifier zones"
          data-cols=${n}
          style=${`--cols: ${n}; --cols-preferred: ${r.preferredCols}; --cols-compact: ${r.compactCols}`}
        >
          ${this._zones.map(
      (o, l) => C`
              <episode-zone-strip
                .zone=${o}
                .index=${l}
                .groups=${Me(this._zones.length)}
                @zone-power=${u(this, f, vt)}
                @zone-source=${u(this, f, wt)}
                @zone-volume=${u(this, f, xt)}
                @zone-group=${u(this, f, yt)}
              ></episode-zone-strip>
            `
    )}
        </div>
      </ha-card>
    `;
  }
};
S = new WeakMap(), R = new WeakMap(), G = new WeakMap(), z = new WeakMap(), y = new WeakMap(), D = new WeakMap(), f = new WeakSet(), ue = function(e) {
  const i = yi(this._zones.length, e || 0);
  i !== this._cols && (this._cols = i);
}, He = function() {
  var i, r;
  if (c(this, S))
    return;
  const e = oi(this.hass, this._config ?? {});
  if (e != null && e.length) {
    this._zones = li(e, c(this, y));
    return;
  }
  if (ae(this._config)) {
    this._zones = [];
    return;
  }
  this._zones = Ee(
    (r = (i = this._config) == null ? void 0 : i.zones) != null && r.length ? this._config.zones : oe()
  );
}, Z = function(e, i, r, n) {
  const o = this.hass;
  !(o != null && o.callService) || !n || o.callService(e, i, r, { entity_id: n });
}, vt = function(e) {
  const { index: i, power: r } = e.detail, n = this._zones[i];
  !n || n.unavailable || (this._zones = this._zones.map(
    (o, l) => l === i ? { ...o, power: r } : o
  ), n.entityId && le(c(this, y), n.entityId, { power: r }), u(this, f, Z).call(this, "media_player", "volume_mute", { is_volume_muted: !r }, n.entityId));
}, wt = function(e) {
  const { index: i, source: r } = e.detail, n = this._zones[i];
  !n || n.unavailable || (this._zones = this._zones.map(
    (o, l) => l === i ? { ...o, source: r } : o
  ), n.entityId && le(c(this, y), n.entityId, { source: r }), u(this, f, Z).call(this, "media_player", "select_source", { source: r }, n.entityId));
}, Te = function() {
  const e = c(this, z);
  this._zones.forEach((i, r) => {
    !i.entityId || i.unavailable || e && i.volume === e[r] || (le(c(this, y), i.entityId, { volume: i.volume }), u(this, f, Z).call(this, "media_player", "volume_set", { volume_level: i.volume / 100 }, i.entityId));
  }), p(this, z, this._zones.map((i) => i.volume));
}, xt = function(e) {
  var n;
  const { index: i, volume: r } = e.detail;
  (n = this._zones[i]) != null && n.unavailable || (c(this, S) || p(this, z, this._zones.map((o) => o.volume)), p(this, S, !0), this._zones = Wt(this._zones, i, r), window.clearTimeout(c(this, R)), p(this, R, window.setTimeout(() => {
    u(this, f, Te).call(this);
  }, 120)), window.clearTimeout(c(this, G)), p(this, G, window.setTimeout(() => {
    window.clearTimeout(c(this, R)), u(this, f, Te).call(this), p(this, S, !1), p(this, z, null);
  }, 400)));
}, yt = function(e) {
  const { index: i, group: r } = e.detail, n = this._zones[i];
  if (!(!n || n.unavailable)) {
    this._zones = Zt(this._zones, i, r);
    for (const o of this._zones)
      o.entityId && le(c(this, y), o.entityId, {
        group: o.group,
        source: o.source
      });
    u(this, f, Z).call(this, ut, "set_output_group", { group: Jt(r) }, n.entityId);
  }
}, Ne.styles = [ht, wi];
let O = Ne;
Ae([
  re({ attribute: !1 })
], O.prototype, "hass");
Ae([
  fe()
], O.prototype, "_config");
Ae([
  fe()
], O.prototype, "_zones");
Ae([
  fe()
], O.prototype, "_cols");
dt(Pe, O);
window.customCards = window.customCards || [];
window.customCards.push({
  type: Pe,
  name: Mi,
  description: $i,
  preview: !0,
  documentationURL: "https://github.com/shr00mie/episode_rsp",
  getEntitySuggestion: (s, t) => {
    var r, n;
    const e = t.entity_id ?? t.entityId;
    if (!e)
      return null;
    const i = (n = (r = s.entities) == null ? void 0 : r[e]) == null ? void 0 : n.platform;
    return vi({ entity_id: e, platform: i }, Pe);
  }
});
export {
  $i as CARD_DESCRIPTION,
  Mi as CARD_NAME,
  Pe as CARD_TYPE,
  O as EpisodeAmpCard,
  oe as createDraftZones
};
