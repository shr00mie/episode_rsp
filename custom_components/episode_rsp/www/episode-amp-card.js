var Ne = (s) => {
  throw TypeError(s);
};
var be = (s, t, e) => t.has(s) || Ne("Cannot " + e);
var c = (s, t, e) => (be(s, t, "read from private field"), e ? e.call(s) : t.get(s)), b = (s, t, e) => t.has(s) ? Ne("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(s) : t.set(s, e), p = (s, t, e, i) => (be(s, t, "write to private field"), i ? i.call(s, e) : t.set(s, e), e), h = (s, t, e) => (be(s, t, "access private method"), e);
/**
 * @license
 * Copyright 2019 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const de = globalThis, Te = de.ShadowRoot && (de.ShadyCSS === void 0 || de.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, ke = Symbol(), Le = /* @__PURE__ */ new WeakMap();
let it = class {
  constructor(t, e, i) {
    if (this._$cssResult$ = !0, i !== ke) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = t, this.t = e;
  }
  get styleSheet() {
    let t = this.o;
    const e = this.t;
    if (Te && t === void 0) {
      const i = e !== void 0 && e.length === 1;
      i && (t = Le.get(e)), t === void 0 && ((this.o = t = new CSSStyleSheet()).replaceSync(this.cssText), i && Le.set(e, t));
    }
    return t;
  }
  toString() {
    return this.cssText;
  }
};
const xt = (s) => new it(typeof s == "string" ? s : s + "", void 0, ke), Re = (s, ...t) => {
  const e = s.length === 1 ? s[0] : t.reduce((i, r, o) => i + ((n) => {
    if (n._$cssResult$ === !0) return n.cssText;
    if (typeof n == "number") return n;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + n + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(r) + s[o + 1], s[0]);
  return new it(e, s, ke);
}, yt = (s, t) => {
  if (Te) s.adoptedStyleSheets = t.map((e) => e instanceof CSSStyleSheet ? e : e.styleSheet);
  else for (const e of t) {
    const i = document.createElement("style"), r = de.litNonce;
    r !== void 0 && i.setAttribute("nonce", r), i.textContent = e.cssText, s.appendChild(i);
  }
}, je = Te ? (s) => s : (s) => s instanceof CSSStyleSheet ? ((t) => {
  let e = "";
  for (const i of t.cssRules) e += i.cssText;
  return xt(e);
})(s) : s;
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const { is: Et, defineProperty: _t, getOwnPropertyDescriptor: Ct, getOwnPropertyNames: Mt, getOwnPropertySymbols: $t, getPrototypeOf: St } = Object, H = globalThis, Ge = H.trustedTypes, Dt = Ge ? Ge.emptyScript : "", ve = H.reactiveElementPolyfillSupport, q = (s, t) => s, ue = { toAttribute(s, t) {
  switch (t) {
    case Boolean:
      s = s ? Dt : null;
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
} }, Ie = (s, t) => !Et(s, t), Ve = { attribute: !0, type: String, converter: ue, reflect: !1, useDefault: !1, hasChanged: Ie };
Symbol.metadata ?? (Symbol.metadata = Symbol("metadata")), H.litPropertyMetadata ?? (H.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
let U = class extends HTMLElement {
  static addInitializer(t) {
    this._$Ei(), (this.l ?? (this.l = [])).push(t);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(t, e = Ve) {
    if (e.state && (e.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(t) && ((e = Object.create(e)).wrapped = !0), this.elementProperties.set(t, e), !e.noAccessor) {
      const i = Symbol(), r = this.getPropertyDescriptor(t, i, e);
      r !== void 0 && _t(this.prototype, t, r);
    }
  }
  static getPropertyDescriptor(t, e, i) {
    const { get: r, set: o } = Ct(this.prototype, t) ?? { get() {
      return this[e];
    }, set(n) {
      this[e] = n;
    } };
    return { get: r, set(n) {
      const l = r == null ? void 0 : r.call(this);
      o == null || o.call(this, n), this.requestUpdate(t, l, i);
    }, configurable: !0, enumerable: !0 };
  }
  static getPropertyOptions(t) {
    return this.elementProperties.get(t) ?? Ve;
  }
  static _$Ei() {
    if (this.hasOwnProperty(q("elementProperties"))) return;
    const t = St(this);
    t.finalize(), t.l !== void 0 && (this.l = [...t.l]), this.elementProperties = new Map(t.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(q("finalized"))) return;
    if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(q("properties"))) {
      const e = this.properties, i = [...Mt(e), ...$t(e)];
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
      for (const r of i) e.unshift(je(r));
    } else t !== void 0 && e.push(je(t));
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
    return yt(t, this.constructor.elementStyles), t;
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
    var o;
    const i = this.constructor.elementProperties.get(t), r = this.constructor._$Eu(t, i);
    if (r !== void 0 && i.reflect === !0) {
      const n = (((o = i.converter) == null ? void 0 : o.toAttribute) !== void 0 ? i.converter : ue).toAttribute(e, i.type);
      this._$Em = t, n == null ? this.removeAttribute(r) : this.setAttribute(r, n), this._$Em = null;
    }
  }
  _$AK(t, e) {
    var o, n;
    const i = this.constructor, r = i._$Eh.get(t);
    if (r !== void 0 && this._$Em !== r) {
      const l = i.getPropertyOptions(r), a = typeof l.converter == "function" ? { fromAttribute: l.converter } : ((o = l.converter) == null ? void 0 : o.fromAttribute) !== void 0 ? l.converter : ue;
      this._$Em = r;
      const u = a.fromAttribute(e, l.type);
      this[r] = u ?? ((n = this._$Ej) == null ? void 0 : n.get(r)) ?? u, this._$Em = null;
    }
  }
  requestUpdate(t, e, i, r = !1, o) {
    var n;
    if (t !== void 0) {
      const l = this.constructor;
      if (r === !1 && (o = this[t]), i ?? (i = l.getPropertyOptions(t)), !((i.hasChanged ?? Ie)(o, e) || i.useDefault && i.reflect && o === ((n = this._$Ej) == null ? void 0 : n.get(t)) && !this.hasAttribute(l._$Eu(t, i)))) return;
      this.C(t, e, i);
    }
    this.isUpdatePending === !1 && (this._$ES = this._$EP());
  }
  C(t, e, { useDefault: i, reflect: r, wrapped: o }, n) {
    i && !(this._$Ej ?? (this._$Ej = /* @__PURE__ */ new Map())).has(t) && (this._$Ej.set(t, n ?? e ?? this[t]), o !== !0 || n !== void 0) || (this._$AL.has(t) || (this.hasUpdated || i || (e = void 0), this._$AL.set(t, e)), r === !0 && this._$Em !== t && (this._$Eq ?? (this._$Eq = /* @__PURE__ */ new Set())).add(t));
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
        for (const [o, n] of this._$Ep) this[o] = n;
        this._$Ep = void 0;
      }
      const r = this.constructor.elementProperties;
      if (r.size > 0) for (const [o, n] of r) {
        const { wrapped: l } = n, a = this[o];
        l !== !0 || this._$AL.has(o) || a === void 0 || this.C(o, void 0, n, a);
      }
    }
    let t = !1;
    const e = this._$AL;
    try {
      t = this.shouldUpdate(e), t ? (this.willUpdate(e), (i = this._$EO) == null || i.forEach((r) => {
        var o;
        return (o = r.hostUpdate) == null ? void 0 : o.call(r);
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
U.elementStyles = [], U.shadowRootOptions = { mode: "open" }, U[q("elementProperties")] = /* @__PURE__ */ new Map(), U[q("finalized")] = /* @__PURE__ */ new Map(), ve == null || ve({ ReactiveElement: U }), (H.reactiveElementVersions ?? (H.reactiveElementVersions = [])).push("2.1.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Q = globalThis, Ye = (s) => s, pe = Q.trustedTypes, We = pe ? pe.createPolicy("lit-html", { createHTML: (s) => s }) : void 0, rt = "$lit$", _ = `lit$${Math.random().toFixed(9).slice(2)}$`, st = "?" + _, Pt = `<${st}>`, I = document, X = () => I.createComment(""), J = (s) => s === null || typeof s != "object" && typeof s != "function", Be = Array.isArray, Ht = (s) => Be(s) || typeof (s == null ? void 0 : s[Symbol.iterator]) == "function", we = `[ 	
\f\r]`, W = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, Fe = /-->/g, Ze = />/g, z = RegExp(`>|${we}(?:([^\\s"'>=/]+)(${we}*=${we}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g"), qe = /'/g, Qe = /"/g, ot = /^(?:script|style|textarea|title)$/i, zt = (s) => (t, ...e) => ({ _$litType$: s, strings: t, values: e }), C = zt(1), V = Symbol.for("lit-noChange"), A = Symbol.for("lit-nothing"), Ke = /* @__PURE__ */ new WeakMap(), T = I.createTreeWalker(I, 129);
function nt(s, t) {
  if (!Be(s) || !s.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return We !== void 0 ? We.createHTML(t) : t;
}
const Tt = (s, t) => {
  const e = s.length - 1, i = [];
  let r, o = t === 2 ? "<svg>" : t === 3 ? "<math>" : "", n = W;
  for (let l = 0; l < e; l++) {
    const a = s[l];
    let u, g, d = -1, w = 0;
    for (; w < a.length && (n.lastIndex = w, g = n.exec(a), g !== null); ) w = n.lastIndex, n === W ? g[1] === "!--" ? n = Fe : g[1] !== void 0 ? n = Ze : g[2] !== void 0 ? (ot.test(g[2]) && (r = RegExp("</" + g[2], "g")), n = z) : g[3] !== void 0 && (n = z) : n === z ? g[0] === ">" ? (n = r ?? W, d = -1) : g[1] === void 0 ? d = -2 : (d = n.lastIndex - g[2].length, u = g[1], n = g[3] === void 0 ? z : g[3] === '"' ? Qe : qe) : n === Qe || n === qe ? n = z : n === Fe || n === Ze ? n = W : (n = z, r = void 0);
    const E = n === z && s[l + 1].startsWith("/>") ? " " : "";
    o += n === W ? a + Pt : d >= 0 ? (i.push(u), a.slice(0, d) + rt + a.slice(d) + _ + E) : a + _ + (d === -2 ? l : E);
  }
  return [nt(s, o + (s[e] || "<?>") + (t === 2 ? "</svg>" : t === 3 ? "</math>" : "")), i];
};
class ee {
  constructor({ strings: t, _$litType$: e }, i) {
    let r;
    this.parts = [];
    let o = 0, n = 0;
    const l = t.length - 1, a = this.parts, [u, g] = Tt(t, e);
    if (this.el = ee.createElement(u, i), T.currentNode = this.el.content, e === 2 || e === 3) {
      const d = this.el.content.firstChild;
      d.replaceWith(...d.childNodes);
    }
    for (; (r = T.nextNode()) !== null && a.length < l; ) {
      if (r.nodeType === 1) {
        if (r.hasAttributes()) for (const d of r.getAttributeNames()) if (d.endsWith(rt)) {
          const w = g[n++], E = r.getAttribute(d).split(_), se = /([.?@])?(.*)/.exec(w);
          a.push({ type: 1, index: o, name: se[2], strings: E, ctor: se[1] === "." ? Rt : se[1] === "?" ? It : se[1] === "@" ? Bt : me }), r.removeAttribute(d);
        } else d.startsWith(_) && (a.push({ type: 6, index: o }), r.removeAttribute(d));
        if (ot.test(r.tagName)) {
          const d = r.textContent.split(_), w = d.length - 1;
          if (w > 0) {
            r.textContent = pe ? pe.emptyScript : "";
            for (let E = 0; E < w; E++) r.append(d[E], X()), T.nextNode(), a.push({ type: 2, index: ++o });
            r.append(d[w], X());
          }
        }
      } else if (r.nodeType === 8) if (r.data === st) a.push({ type: 2, index: o });
      else {
        let d = -1;
        for (; (d = r.data.indexOf(_, d + 1)) !== -1; ) a.push({ type: 7, index: o }), d += _.length - 1;
      }
      o++;
    }
  }
  static createElement(t, e) {
    const i = I.createElement("template");
    return i.innerHTML = t, i;
  }
}
function Y(s, t, e = s, i) {
  var n, l;
  if (t === V) return t;
  let r = i !== void 0 ? (n = e._$Co) == null ? void 0 : n[i] : e._$Cl;
  const o = J(t) ? void 0 : t._$litDirective$;
  return (r == null ? void 0 : r.constructor) !== o && ((l = r == null ? void 0 : r._$AO) == null || l.call(r, !1), o === void 0 ? r = void 0 : (r = new o(s), r._$AT(s, e, i)), i !== void 0 ? (e._$Co ?? (e._$Co = []))[i] = r : e._$Cl = r), r !== void 0 && (t = Y(s, r._$AS(s, t.values), r, i)), t;
}
class kt {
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
    let o = T.nextNode(), n = 0, l = 0, a = i[0];
    for (; a !== void 0; ) {
      if (n === a.index) {
        let u;
        a.type === 2 ? u = new ie(o, o.nextSibling, this, t) : a.type === 1 ? u = new a.ctor(o, a.name, a.strings, this, t) : a.type === 6 && (u = new Ot(o, this, t)), this._$AV.push(u), a = i[++l];
      }
      n !== (a == null ? void 0 : a.index) && (o = T.nextNode(), n++);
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
    t = Y(this, t, e), J(t) ? t === A || t == null || t === "" ? (this._$AH !== A && this._$AR(), this._$AH = A) : t !== this._$AH && t !== V && this._(t) : t._$litType$ !== void 0 ? this.$(t) : t.nodeType !== void 0 ? this.T(t) : Ht(t) ? this.k(t) : this._(t);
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
    var o;
    const { values: e, _$litType$: i } = t, r = typeof i == "number" ? this._$AC(t) : (i.el === void 0 && (i.el = ee.createElement(nt(i.h, i.h[0]), this.options)), i);
    if (((o = this._$AH) == null ? void 0 : o._$AD) === r) this._$AH.p(e);
    else {
      const n = new kt(r, this), l = n.u(this.options);
      n.p(e), this.T(l), this._$AH = n;
    }
  }
  _$AC(t) {
    let e = Ke.get(t.strings);
    return e === void 0 && Ke.set(t.strings, e = new ee(t)), e;
  }
  k(t) {
    Be(this._$AH) || (this._$AH = [], this._$AR());
    const e = this._$AH;
    let i, r = 0;
    for (const o of t) r === e.length ? e.push(i = new ie(this.O(X()), this.O(X()), this, this.options)) : i = e[r], i._$AI(o), r++;
    r < e.length && (this._$AR(i && i._$AB.nextSibling, r), e.length = r);
  }
  _$AR(t = this._$AA.nextSibling, e) {
    var i;
    for ((i = this._$AP) == null ? void 0 : i.call(this, !1, !0, e); t !== this._$AB; ) {
      const r = Ye(t).nextSibling;
      Ye(t).remove(), t = r;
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
  constructor(t, e, i, r, o) {
    this.type = 1, this._$AH = A, this._$AN = void 0, this.element = t, this.name = e, this._$AM = r, this.options = o, i.length > 2 || i[0] !== "" || i[1] !== "" ? (this._$AH = Array(i.length - 1).fill(new String()), this.strings = i) : this._$AH = A;
  }
  _$AI(t, e = this, i, r) {
    const o = this.strings;
    let n = !1;
    if (o === void 0) t = Y(this, t, e, 0), n = !J(t) || t !== this._$AH && t !== V, n && (this._$AH = t);
    else {
      const l = t;
      let a, u;
      for (t = o[0], a = 0; a < o.length - 1; a++) u = Y(this, l[i + a], e, a), u === V && (u = this._$AH[a]), n || (n = !J(u) || u !== this._$AH[a]), u === A ? t = A : t !== A && (t += (u ?? "") + o[a + 1]), this._$AH[a] = u;
    }
    n && !r && this.j(t);
  }
  j(t) {
    t === A ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, t ?? "");
  }
}
class Rt extends me {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(t) {
    this.element[this.name] = t === A ? void 0 : t;
  }
}
class It extends me {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(t) {
    this.element.toggleAttribute(this.name, !!t && t !== A);
  }
}
class Bt extends me {
  constructor(t, e, i, r, o) {
    super(t, e, i, r, o), this.type = 5;
  }
  _$AI(t, e = this) {
    if ((t = Y(this, t, e, 0) ?? A) === V) return;
    const i = this._$AH, r = t === A && i !== A || t.capture !== i.capture || t.once !== i.once || t.passive !== i.passive, o = t !== A && (i === A || r);
    r && this.element.removeEventListener(this.name, this, i), o && this.element.addEventListener(this.name, this, t), this._$AH = t;
  }
  handleEvent(t) {
    var e;
    typeof this._$AH == "function" ? this._$AH.call(((e = this.options) == null ? void 0 : e.host) ?? this.element, t) : this._$AH.handleEvent(t);
  }
}
class Ot {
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
const Ut = (s, t, e) => {
  const i = (e == null ? void 0 : e.renderBefore) ?? t;
  let r = i._$litPart$;
  if (r === void 0) {
    const o = (e == null ? void 0 : e.renderBefore) ?? null;
    i._$litPart$ = r = new ie(t.insertBefore(X(), o), o, void 0, e ?? {});
  }
  return r._$AI(s), r;
};
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const R = globalThis;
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
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(t), this._$Do = Ut(e, this.renderRoot, this.renderOptions);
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
var tt;
N._$litElement$ = !0, N.finalized = !0, (tt = R.litElementHydrateSupport) == null || tt.call(R, { LitElement: N });
const ye = R.litElementPolyfillSupport;
ye == null || ye({ LitElement: N });
(R.litElementVersions ?? (R.litElementVersions = [])).push("4.2.2");
/**
 * @license
 * Copyright 2017 Google LLC
 * SPDX-License-Identifier: BSD-3-Clause
 */
const Nt = { attribute: !0, type: String, converter: ue, reflect: !1, hasChanged: Ie }, Lt = (s = Nt, t, e) => {
  const { kind: i, metadata: r } = e;
  let o = globalThis.litPropertyMetadata.get(r);
  if (o === void 0 && globalThis.litPropertyMetadata.set(r, o = /* @__PURE__ */ new Map()), i === "setter" && ((s = Object.create(s)).wrapped = !0), o.set(e.name, s), i === "accessor") {
    const { name: n } = e;
    return { set(l) {
      const a = t.get.call(this);
      t.set.call(this, l), this.requestUpdate(n, a, s, !0, l);
    }, init(l) {
      return l !== void 0 && this.C(n, void 0, s, l), l;
    } };
  }
  if (i === "setter") {
    const { name: n } = e;
    return function(l) {
      const a = this[n];
      t.call(this, l), this.requestUpdate(n, a, s, !0, l);
    };
  }
  throw Error("Unsupported decorator location: " + i);
};
function re(s) {
  return (t, e) => typeof e == "object" ? Lt(s, t, e) : ((i, r, o) => {
    const n = r.hasOwnProperty(o);
    return r.constructor.createProperty(o, i), n ? Object.getOwnPropertyDescriptor(r, o) : void 0;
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
const jt = "data:image/png;base64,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";
function at(s, t) {
  customElements.get(s) || customElements.define(s, t);
  const e = () => {
    customElements.get(s) !== t && customElements.define(s, t);
  };
  customElements.whenDefined("home-assistant").then(e).catch(() => {
  }), globalThis.setTimeout(e, 2e3);
}
const Xe = 0, Gt = 100;
function lt(s) {
  return Number.isNaN(s) ? Xe : Math.min(Gt, Math.max(Xe, s));
}
function Vt(s, t, e) {
  if (t < 0 || t >= s.length || e === 0)
    return s.map((r) => ({ ...r }));
  const i = s[t].group;
  return s.map((r) => r.group !== i ? { ...r } : {
    ...r,
    volume: lt(r.volume + e)
  });
}
function Yt(s, t, e) {
  if (t < 0 || t >= s.length)
    return s.map((n) => ({ ...n }));
  const i = s[t].volume, o = lt(e) - i;
  return Vt(s, t, o);
}
function Wt(s, t, e) {
  if (t < 0 || t >= s.length)
    return s.map((r) => ({ ...r }));
  const i = s.find(
    (r, o) => o !== t && r.group === e
  );
  return s.map((r, o) => o !== t ? { ...r } : {
    ...r,
    group: e,
    source: (i == null ? void 0 : i.source) ?? r.source
  });
}
var x, te, Ce;
class Ft extends HTMLElement {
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
    `, p(this, x, e.querySelector(".header")), h(this, te, Ce).call(this);
  }
  attributeChangedCallback() {
    h(this, te, Ce).call(this);
  }
}
x = new WeakMap(), te = new WeakSet(), Ce = function() {
  if (!c(this, x))
    return;
  const e = this.getAttribute("header");
  e ? (c(this, x).textContent = e, c(this, x).setAttribute("data-visible", "")) : (c(this, x).textContent = "", c(this, x).removeAttribute("data-visible"));
};
function Zt() {
  customElements.get("ha-card") || customElements.define("ha-card", Ft);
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
const dt = "episode_rsp", oe = ["None", "Sonos"], qt = {
  A: "a",
  B: "b",
  C: "c",
  D: "d",
  E: "e",
  F: "f"
};
function ne() {
  return [
    {
      id: "zone-1",
      name: "Zone 1",
      power: !0,
      source: "Sonos",
      volume: 70,
      group: "a",
      sources: [...oe]
    },
    {
      id: "zone-2",
      name: "Zone 2",
      power: !0,
      source: "Sonos",
      volume: 55,
      group: "b",
      sources: [...oe]
    },
    {
      id: "zone-3",
      name: "Zone 3",
      power: !0,
      source: "Sonos",
      volume: 40,
      group: "c",
      sources: [...oe]
    },
    {
      id: "zone-4",
      name: "Zone 4",
      power: !0,
      source: "Sonos",
      volume: 40,
      group: "c",
      sources: [...oe]
    }
  ];
}
function Ee(s) {
  return s.map((t) => ({
    ...t,
    sources: [...t.sources]
  }));
}
function Qt(s) {
  if (typeof s == "string") {
    const t = s.toLowerCase();
    if (K.includes(t))
      return t;
    const e = qt[s.toUpperCase()];
    if (e)
      return e;
  }
  return typeof s == "number" && s >= 0 && s < K.length ? K[s] : "a";
}
function Kt(s) {
  return s.toUpperCase();
}
function Xt(s, t) {
  var o, n, l;
  if ((o = t.entities) != null && o.length)
    return [...t.entities];
  const e = t.entity;
  if (!e || !(s != null && s.states[e]))
    return [];
  const i = (l = (n = s.entities) == null ? void 0 : n[e]) == null ? void 0 : l.device_id;
  if (!i || !s.entities)
    return [e];
  const r = Object.values(s.entities).filter((a) => {
    var u;
    return !((u = a == null ? void 0 : a.entity_id) != null && u.startsWith("media_player.")) || a.device_id !== i || a.disabled_by || a.hidden_by || a.platform && a.platform !== dt ? !1 : !!s.states[a.entity_id];
  }).map((a) => a.entity_id);
  return r.length ? r : [e];
}
function Jt(s) {
  const t = s.attributes.volume_level;
  return typeof t != "number" || Number.isNaN(t) ? 0 : Math.round(Math.min(1, Math.max(0, t)) * 100);
}
function ei(s) {
  const t = s.attributes.source_list;
  if (Array.isArray(t) && t.length)
    return t.map(String);
  const e = s.attributes.source;
  return e ? [String(e)] : ["None"];
}
const ti = /^(?:EA-RSP(?:-\d+D-\d+)?|Episode(?:\s+Amp)?)\s+/iu;
function ii(s, t) {
  var a, u, g;
  const e = s.attributes.episode_zone_name;
  if (typeof e == "string" && e.trim())
    return e.trim();
  const i = (a = t == null ? void 0 : t.entities) == null ? void 0 : a[s.entity_id];
  for (const d of [i == null ? void 0 : i.name, i == null ? void 0 : i.original_name])
    if (typeof d == "string" && d.trim())
      return d.trim();
  const r = (u = s.attributes.friendly_name) == null ? void 0 : u.trim();
  if (!r)
    return s.entity_id;
  const o = [], n = i != null && i.device_id ? (g = t == null ? void 0 : t.devices) == null ? void 0 : g[i.device_id] : void 0;
  if (n)
    for (const d of [
      n.name_by_user,
      n.name,
      n.model
    ])
      typeof d == "string" && d.trim() && o.push(d.trim());
  let l = r;
  for (const d of o)
    if (l !== d && l.startsWith(`${d} `)) {
      l = l.slice(d.length + 1).trim();
      break;
    }
  return l = l.replace(ti, "").trim(), l || r;
}
function ri(s, t) {
  const e = s.attributes.episode_output_group_label ?? s.attributes.episode_output_group, i = s.attributes.source, r = ei(s), o = s.attributes.is_volume_muted === !1;
  return {
    id: s.entity_id,
    entityId: s.entity_id,
    name: ii(s, t),
    power: s.state !== "unavailable" && o,
    source: i ? String(i) : "None",
    volume: Jt(s),
    group: Qt(e),
    sources: r.includes("None") ? r : ["None", ...r]
  };
}
function Je(s) {
  const t = s.attributes.episode_zone_index;
  return typeof t == "number" ? t : Number.MAX_SAFE_INTEGER;
}
function si(s, t) {
  if (!s)
    return null;
  const e = Xt(s, t);
  if (!e.length)
    return null;
  const i = e.map((r) => s.states[r]).filter((r) => !!r);
  return i.length ? (i.sort((r, o) => {
    const n = Je(r) - Je(o);
    return n !== 0 ? n : r.entity_id.localeCompare(o.entity_id);
  }), i.map((r) => ri(r, s))) : null;
}
function ae(s) {
  var t;
  return !!(s != null && s.entity || (t = s == null ? void 0 : s.entities) != null && t.length);
}
const oi = 3e3;
function le(s, t, e, i = Date.now(), r = oi) {
  const o = s.get(t);
  s.set(t, {
    ...o,
    ...e,
    until: i + r
  });
}
function ni(s, t, e = Date.now()) {
  return s.map((i) => {
    const r = i.entityId;
    if (!r)
      return i;
    const o = t.get(r);
    if (!o)
      return i;
    if (o.until < e)
      return t.delete(r), i;
    const n = { until: o.until };
    let l = i.volume, a = i.power, u = i.source, g = i.group;
    return o.volume !== void 0 && (Math.abs(i.volume - o.volume) <= 1 || (n.volume = o.volume, l = o.volume)), o.power !== void 0 && (i.power === o.power || (n.power = o.power, a = o.power)), o.source !== void 0 && (i.source === o.source || (n.source = o.source, u = o.source)), o.group !== void 0 && (i.group === o.group || (n.group = o.group, g = o.group)), n.volume !== void 0 || n.power !== void 0 || n.source !== void 0 || n.group !== void 0 ? t.set(r, n) : t.delete(r), { ...i, volume: l, power: a, source: u, group: g };
  });
}
const ai = {
  entity: {
    multiple: !1,
    filter: { domain: "media_player" }
  }
}, li = {
  entity: {
    multiple: !0,
    filter: { domain: "media_player" }
  }
}, di = [
  {
    name: "title",
    selector: { text: {} }
  },
  {
    name: "entity",
    selector: ai
  },
  {
    type: "expandable",
    name: "",
    flatten: !0,
    title: "Advanced",
    schema: [
      {
        name: "entities",
        selector: li
      }
    ]
  }
], ci = {
  title: "Title",
  entity: "Zone entity",
  entities: "Zone entities"
}, hi = {
  title: "Optional heading above the amp chassis.",
  entity: "Any zone media_player on the amp; sibling zones are discovered via the shared device.",
  entities: "Optional explicit list of zone media_players (skips device discovery when set)."
};
function ui(s) {
  if ((s == null ? void 0 : s.zones) != null)
    throw new Error(
      "Draft zones are preview-only; remove zones to use the visual editor."
    );
}
function pi(s) {
  if (s.name)
    return ci[s.name];
}
function mi(s) {
  if (s.name)
    return hi[s.name];
}
function fi() {
  return {
    schema: di,
    computeLabel: pi,
    computeHelper: mi,
    assertConfig: ui
  };
}
function gi(s, t) {
  const e = [s ?? [], t ?? []];
  for (const i of e) {
    const r = i.find((o) => o.startsWith("media_player."));
    if (r)
      return r;
  }
  return "media_player.episode_zone_1";
}
function Ai(s, t) {
  const e = s.entity_id ?? s.entityId;
  return !e || !e.startsWith("media_player.") || s.platform && s.platform !== "episode_rsp" ? null : {
    config: {
      type: `custom:${t}`,
      entity: e
    }
  };
}
const bi = Re`
  :host {
    container-type: inline-size;
  }
`, ct = Re`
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
`, vi = 135;
function F(s) {
  const t = Math.max(1, Math.floor(s) || 1);
  let e;
  t <= 4 ? e = t : t === 6 ? e = 3 : e = 4;
  const i = Math.max(1, Math.ceil(e / 2));
  return {
    preferredCols: e,
    compactCols: i,
    wrapAtPx: e * vi
  };
}
function wi(s, t) {
  const { preferredCols: e, compactCols: i, wrapAtPx: r } = F(s);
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
var xi = Object.defineProperty, ge = (s, t, e, i) => {
  for (var r = void 0, o = s.length - 1, n; o >= 0; o--)
    (n = s[o]) && (r = n(t, e, r) || r);
  return r && xi(t, e, r), r;
};
const et = 32, yi = "episode-zone-strip";
var v, M, m, $e, ht, ut, pt, L, ce, Se, mt, j, $, De, ft, gt;
const Oe = class Oe extends N {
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
        (o) => o instanceof HTMLElement && o.classList.contains("menu")
      ) || (this._openMenu = null);
    }), p(this, j, (e) => {
      c(this, v) && h(this, m, ce).call(this, h(this, m, Se).call(this, c(this, v), e.clientY), !0);
    }), p(this, $, (e) => {
      if (c(this, v))
        try {
          c(this, v).releasePointerCapture(e.pointerId);
        } catch {
        }
      h(this, m, De).call(this);
    });
  }
  connectedCallback() {
    super.connectedCallback(), window.addEventListener("pointerdown", c(this, L), !0);
  }
  disconnectedCallback() {
    h(this, m, De).call(this), window.removeEventListener("pointerdown", c(this, L), !0), super.disconnectedCallback();
  }
  render() {
    const e = this.zone;
    if (!e)
      return A;
    const i = Math.round(e.volume), r = Math.round(e.volume / 100 * et);
    return C`
      <div
        class="strip"
        data-powered=${e.power ? "true" : "false"}
        data-group=${e.group}
      >
        <p class="zone-label">${e.name}</p>

        <button
          class="power"
          type="button"
          aria-label="${e.name} power"
          aria-pressed=${e.power ? "true" : "false"}
          title=${e.power ? "Power on" : "Power off"}
          @click=${h(this, m, gt)}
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
          ${h(this, m, $e).call(this, {
      kind: "source",
      labelId: `source-label-${e.id}`,
      ariaLabel: `${e.name} source`,
      display: e.source,
      options: e.sources.map((o) => ({
        value: o,
        label: o,
        selected: e.source === o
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
              ${Array.from({ length: et }, (o, n) => {
      const l = n < r;
      return C`<span
                  class="meter-seg"
                  ?data-on=${l}
                ></span>`;
    })}
            </div>

            <div
              class="fader-well"
              role="slider"
              tabindex="0"
              aria-label="${e.name} volume"
              aria-valuemin="0"
              aria-valuemax="100"
              aria-valuenow=${i}
              aria-valuetext="${i} percent"
              style=${`--fader-volume: ${i}`}
              @pointerdown=${h(this, m, mt)}
              @keydown=${h(this, m, ft)}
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
          ${h(this, m, $e).call(this, {
      kind: "group",
      labelId: `group-label-${e.id}`,
      ariaLabel: `${e.name} zone group`,
      display: e.group.toUpperCase(),
      options: h(this, m, ht).call(this).map((o) => ({
        value: o,
        label: o.toUpperCase(),
        selected: e.group === o
      }))
    })}
        </div>
      </div>
    `;
  }
};
v = new WeakMap(), M = new WeakMap(), m = new WeakSet(), $e = function(e) {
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
          @click=${(r) => h(this, m, ut).call(this, e.kind, r)}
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
                        @click=${(o) => h(this, m, pt).call(this, e.kind, r.value, o)}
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
}, ht = function() {
  const e = this.groups.length ? this.groups : Me(4);
  return e.includes(this.zone.group) ? e : [...e, this.zone.group];
}, ut = function(e, i) {
  i.stopPropagation(), this._openMenu = this._openMenu === e ? null : e;
}, pt = function(e, i, r) {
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
}, Se = function(e, i) {
  const r = e.getBoundingClientRect(), o = e.querySelector(".fader-thumb"), n = o ? o.getBoundingClientRect().height : r.height * 0.06, l = Math.max(r.height - n, 1), a = i - r.top - n / 2, u = Math.min(Math.max(a, 0), l);
  return Math.round(100 - u / l * 100);
}, mt = function(e) {
  e.preventDefault(), e.stopPropagation(), this._openMenu = null;
  const i = e.currentTarget;
  p(this, v, i), p(this, M, null), i.setPointerCapture(e.pointerId), _e(this, "light"), h(this, m, ce).call(this, h(this, m, Se).call(this, i, e.clientY), !0), i.addEventListener("pointermove", c(this, j)), i.addEventListener("pointerup", c(this, $)), i.addEventListener("pointercancel", c(this, $));
}, j = new WeakMap(), $ = new WeakMap(), De = function() {
  c(this, v) && (c(this, v).removeEventListener("pointermove", c(this, j)), c(this, v).removeEventListener("pointerup", c(this, $)), c(this, v).removeEventListener("pointercancel", c(this, $)), p(this, v, null), p(this, M, null));
}, ft = function(e) {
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
  e.preventDefault(), e.stopPropagation(), h(this, m, ce).call(this, r, !0);
}, gt = function(e) {
  e.stopPropagation(), this._openMenu = null, _e(this, "medium"), this.dispatchEvent(
    new CustomEvent("zone-power", {
      detail: { index: this.index, power: !this.zone.power },
      bubbles: !0,
      composed: !0
    })
  );
}, Oe.styles = [
  ct,
  Re`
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
let B = Oe;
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
at(yi, B);
var Ei = Object.defineProperty, Ae = (s, t, e, i) => {
  for (var r = void 0, o = s.length - 1, n; o >= 0; o--)
    (n = s[o]) && (r = n(t, e, r) || r);
  return r && Ei(t, e, r), r;
};
const Pe = "episode-amp-card", _i = "Episode Amplifier", Ci = "Multi-zone volume, power, source, and group controls for Episode EA-RSP amplifiers.";
var S, k, G, D, y, P, f, he, He, Z, At, bt, ze, vt, wt;
const Ue = class Ue extends N {
  constructor() {
    super(...arguments);
    b(this, f);
    b(this, S);
    b(this, k);
    b(this, G);
    b(this, D);
    b(this, y);
    b(this, P);
    this._zones = ne(), this._cols = F(4).preferredCols, p(this, S, !1), p(this, k, 0), p(this, G, 0), p(this, D, null), p(this, y, /* @__PURE__ */ new Map()), p(this, P, null);
  }
  static getStubConfig(e, i, r) {
    return {
      entity: gi(i, r)
    };
  }
  static getConfigForm() {
    return fi();
  }
  setConfig(e) {
    var i;
    if (!e || typeof e != "object")
      throw new Error("Invalid configuration for episode-amp-card");
    this._config = {
      ...e,
      entities: e.entities ? [...e.entities] : void 0,
      zones: e.zones ? Ee(e.zones) : void 0
    }, ae(this._config) ? h(this, f, He).call(this) : this._zones = Ee(
      (i = this._config.zones) != null && i.length ? this._config.zones : ne()
    );
  }
  getCardSize() {
    const e = this._cols || F(this._zones.length).preferredCols, i = Math.max(1, Math.ceil(this._zones.length / e));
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
    super.connectedCallback(), p(this, P, new ResizeObserver((e) => {
      var r;
      const i = ((r = e[0]) == null ? void 0 : r.contentRect.width) ?? this.clientWidth;
      h(this, f, he).call(this, i);
    })), c(this, P).observe(this);
  }
  disconnectedCallback() {
    var e;
    (e = c(this, P)) == null || e.disconnect(), p(this, P, null), super.disconnectedCallback();
  }
  willUpdate(e) {
    e.has("hass") && ae(this._config) && h(this, f, He).call(this), e.has("_zones") && h(this, f, he).call(this, this.clientWidth || F(this._zones.length).wrapAtPx);
  }
  firstUpdated() {
    Zt(), this._config || this.setConfig({ zones: ne() }), h(this, f, he).call(this, this.clientWidth);
  }
  render() {
    const i = ae(this._config) && this.hass && this._zones.every((n) => !n.entityId), r = F(this._zones.length), o = this._cols;
    return C`
      <ha-card>
        <div class="brand-header">
          <img
            class="brand-mark"
            src=${jt}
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
          data-cols=${o}
          style=${`--cols: ${o}; --cols-preferred: ${r.preferredCols}; --cols-compact: ${r.compactCols}`}
        >
          ${this._zones.map(
      (n, l) => C`
              <episode-zone-strip
                .zone=${n}
                .index=${l}
                .groups=${Me(this._zones.length)}
                @zone-power=${h(this, f, At)}
                @zone-source=${h(this, f, bt)}
                @zone-volume=${h(this, f, vt)}
                @zone-group=${h(this, f, wt)}
              ></episode-zone-strip>
            `
    )}
        </div>
      </ha-card>
    `;
  }
};
S = new WeakMap(), k = new WeakMap(), G = new WeakMap(), D = new WeakMap(), y = new WeakMap(), P = new WeakMap(), f = new WeakSet(), he = function(e) {
  const i = wi(this._zones.length, e || 0);
  i !== this._cols && (this._cols = i);
}, He = function() {
  var i, r;
  if (c(this, S))
    return;
  const e = si(this.hass, this._config ?? {});
  if (e != null && e.length) {
    this._zones = ni(e, c(this, y));
    return;
  }
  if (ae(this._config)) {
    this._zones = [];
    return;
  }
  this._zones = Ee(
    (r = (i = this._config) == null ? void 0 : i.zones) != null && r.length ? this._config.zones : ne()
  );
}, Z = function(e, i, r, o) {
  const n = this.hass;
  !(n != null && n.callService) || !o || n.callService(e, i, r, { entity_id: o });
}, At = function(e) {
  const { index: i, power: r } = e.detail, o = this._zones[i];
  o && (this._zones = this._zones.map(
    (n, l) => l === i ? { ...n, power: r } : n
  ), o.entityId && le(c(this, y), o.entityId, { power: r }), h(this, f, Z).call(this, "media_player", "volume_mute", { is_volume_muted: !r }, o.entityId));
}, bt = function(e) {
  const { index: i, source: r } = e.detail, o = this._zones[i];
  o && (this._zones = this._zones.map(
    (n, l) => l === i ? { ...n, source: r } : n
  ), o.entityId && le(c(this, y), o.entityId, { source: r }), h(this, f, Z).call(this, "media_player", "select_source", { source: r }, o.entityId));
}, ze = function() {
  const e = c(this, D);
  this._zones.forEach((i, r) => {
    i.entityId && (e && i.volume === e[r] || (le(c(this, y), i.entityId, { volume: i.volume }), h(this, f, Z).call(this, "media_player", "volume_set", { volume_level: i.volume / 100 }, i.entityId)));
  }), p(this, D, this._zones.map((i) => i.volume));
}, vt = function(e) {
  const { index: i, volume: r } = e.detail;
  c(this, S) || p(this, D, this._zones.map((o) => o.volume)), p(this, S, !0), this._zones = Yt(this._zones, i, r), window.clearTimeout(c(this, k)), p(this, k, window.setTimeout(() => {
    h(this, f, ze).call(this);
  }, 120)), window.clearTimeout(c(this, G)), p(this, G, window.setTimeout(() => {
    window.clearTimeout(c(this, k)), h(this, f, ze).call(this), p(this, S, !1), p(this, D, null);
  }, 400));
}, wt = function(e) {
  const { index: i, group: r } = e.detail, o = this._zones[i];
  if (o) {
    this._zones = Wt(this._zones, i, r);
    for (const n of this._zones)
      n.entityId && le(c(this, y), n.entityId, {
        group: n.group,
        source: n.source
      });
    h(this, f, Z).call(this, dt, "set_output_group", { group: Kt(r) }, o.entityId);
  }
}, Ue.styles = [ct, bi];
let O = Ue;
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
at(Pe, O);
window.customCards = window.customCards || [];
window.customCards.push({
  type: Pe,
  name: _i,
  description: Ci,
  preview: !0,
  documentationURL: "https://github.com/shr00mie/episode_rsp",
  getEntitySuggestion: (s, t) => {
    var r, o;
    const e = t.entity_id ?? t.entityId;
    if (!e)
      return null;
    const i = (o = (r = s.entities) == null ? void 0 : r[e]) == null ? void 0 : o.platform;
    return Ai({ entity_id: e, platform: i }, Pe);
  }
});
export {
  Ci as CARD_DESCRIPTION,
  _i as CARD_NAME,
  Pe as CARD_TYPE,
  O as EpisodeAmpCard,
  ne as createDraftZones
};
