/* Briefing de início · Digital Galaxy
   ------------------------------------------------------------------
   Tudo vem de config.js: etapas, perguntas, opções e serviços.
   - Etapas com indicador, voltar/continuar e revisão antes do envio.
   - Campos complementares aparecem conforme os serviços marcados (tags).
   - Rascunho salvo neste aparelho (localStorage) para continuar depois.
   - Anexos vão para o Google Drive pelo Apps Script, em partes de 3 MB,
     com andamento real; nada é marcado como enviado sem a resposta do script.
   - Envio com identificador único: clicar duas vezes ou reenviar não duplica. */
(function () {
  "use strict";

  var cfg = window.FORM_CONFIG;
  var $ = function (id) { return document.getElementById(id); };
  var DRAFT_KEY = "dg_briefing_v1";
  var CHUNK = 3 * 1024 * 1024;            // múltiplo de 3: os pedaços em base64 podem ser emendados
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------------------------------------------------------- */
  /* Ícones (traço 1.75, 24×24)                                        */
  /* ---------------------------------------------------------------- */
  var ICONS = {
    social: "M7 4h10a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3Zm5 4.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7ZM16.8 7.2h.01",
    calendar: "M4 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7Zm0 3h16M8 3v4m8-4v4m-8 7h3m-3 3h6",
    palette: "M12 3a9 9 0 1 0 0 18c1.1 0 1.6-.8 1.6-1.6 0-.5-.2-.9-.5-1.2a1.6 1.6 0 0 1 1.2-2.7H16a5 5 0 0 0 5-5c0-4.1-4-7.5-9-7.5ZM7.5 11.5h.01M10 7.5h.01M14.5 7.5h.01M17 11h.01",
    target: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-4.5a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9Zm0-3.5a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z",
    brand: "M12 3 4 7v6c0 4.4 3.4 7.6 8 8 4.6-.4 8-3.6 8-8V7l-8-4Zm-3 9 2 2 4-4",
    site: "M3 6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6Zm0 3h18M6.5 6.5h.01M9 6.5h.01",
    camera: "M4 8a2 2 0 0 1 2-2h1.5L9 4h6l1.5 2H18a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8Zm8 8a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z",
    chat: "M20 12a8 8 0 0 1-11.6 7.1L4 20l1-4.2A8 8 0 1 1 20 12ZM8.5 12h.01M12 12h.01M15.5 12h.01",
    plus: "M12 5v14M5 12h14",
    check: "M20 6 9 17l-5-5",
    half: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-18v18",
    spark: "M12 3v4m0 10v4M3 12h4m10 0h4M6 6l2.5 2.5m7 7L18 18m0-12-2.5 2.5m-7 7L6 18",
    empty: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM5.6 5.6l12.8 12.8",
    instagram: "M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4Zm5 5a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm5.5-1.5h.01",
    facebook: "M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8Z",
    tiktok: "M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5M14 3c0 2.8 2.2 5 5 5",
    linkedin: "M4 9h4v11H4V9Zm2-5a2 2 0 1 1 0 4 2 2 0 0 1 0-4Zm5 5h4v1.6c.6-1 1.8-1.8 3.4-1.8 2.6 0 3.6 1.7 3.6 4.4V20h-4v-6c0-1.2-.4-2-1.6-2-1.3 0-1.4 1-1.4 2V20h-4V9Z",
    youtube: "M3 8.5C3 6.6 4.6 5 6.5 5h11C19.4 5 21 6.6 21 8.5v7c0 1.9-1.6 3.5-3.5 3.5h-11A3.5 3.5 0 0 1 3 15.5v-7Zm7.5.5v6l5-3-5-3Z",
    pin: "M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21Zm0-9a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z",
    cart: "M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6.2M10 21h.01M17 21h.01",
    more: "M5 12h.01M12 12h.01M19 12h.01",
    none: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm-3-9h6",
    upload: "M12 16V4m0 0-4.5 4.5M12 4l4.5 4.5M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3",
    file: "M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Zm0 0v5h5",
    trash: "M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2",
    link: "M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1",
    arrow: "M5 12h14m-6-6 6 6-6 6",
    back: "M19 12H5m6 6-6-6 6-6",
    edit: "M4 20h4L19 9l-4-4L4 16v4Zm9-13 4 4",
    retry: "M4 12a8 8 0 0 1 14-5.3L20 9M20 4v5h-5M20 12a8 8 0 0 1-14 5.3L4 15m0 5v-5h5",
    close: "M6 6l12 12M18 6 6 18"
  };
  function svg(name, size) {
    var ns = "http://www.w3.org/2000/svg";
    var s = document.createElementNS(ns, "svg");
    s.setAttribute("viewBox", "0 0 24 24");
    s.setAttribute("width", size || 20);
    s.setAttribute("height", size || 20);
    s.setAttribute("aria-hidden", "true");
    s.setAttribute("focusable", "false");
    var p = document.createElementNS(ns, "path");
    p.setAttribute("d", ICONS[name] || ICONS.more);
    p.setAttribute("fill", "none");
    p.setAttribute("stroke", "currentColor");
    p.setAttribute("stroke-width", "1.75");
    p.setAttribute("stroke-linecap", "round");
    p.setAttribute("stroke-linejoin", "round");
    s.appendChild(p);
    return s;
  }

  /* ---------------------------------------------------------------- */
  /* Utilidades                                                        */
  /* ---------------------------------------------------------------- */
  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      var v = attrs[k];
      if (v === undefined || v === null || v === false) return;
      if (k === "className") node.className = v;
      else if (k === "text") node.textContent = v;
      else node.setAttribute(k, v === true ? "" : v);
    });
    (children || []).forEach(function (c) { if (c) node.appendChild(typeof c === "string" ? document.createTextNode(c) : c); });
    return node;
  }
  function uid() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    var a = new Uint8Array(16); crypto.getRandomValues(a);
    return Array.prototype.map.call(a, function (b) { return ("0" + b.toString(16)).slice(-2); }).join("");
  }
  function slug(s) { return String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, ""); }
  function fmtSize(n) { return n >= 1048576 ? (n / 1048576).toFixed(1).replace(".", ",") + " MB" : Math.max(1, Math.round(n / 1024)) + " KB"; }
  function optLabel(o) { return typeof o === "string" ? o : o.label; }

  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var DOMAIN = /^(https?:\/\/)?([\w-]+\.)+[a-z]{2,}(:\d+)?(\/[^\s]*)?$/i;
  var HANDLE = /^@[\w.]{1,40}$/;
  function phoneDigits(v) { return String(v || "").replace(/\D/g, ""); }
  function validPhone(v) { var d = phoneDigits(v); return String(v).trim().charAt(0) === "+" ? d.length >= 8 && d.length <= 15 : d.length === 10 || d.length === 11; }
  function maskPhone(v) {
    if (String(v).trim().charAt(0) === "+") return v;
    var d = phoneDigits(v).slice(0, 11);
    if (d.length <= 2) return d.length ? "(" + d : "";
    if (d.length <= 6) return "(" + d.slice(0, 2) + ") " + d.slice(2);
    if (d.length <= 10) return "(" + d.slice(0, 2) + ") " + d.slice(2, 6) + "-" + d.slice(6);
    return "(" + d.slice(0, 2) + ") " + d.slice(2, 7) + "-" + d.slice(7);
  }
  /** Link digitado → endereço completo (aceita @perfil quando permitido) */
  function normalizeLink(v, handleBase) {
    var s = String(v || "").trim();
    if (!s) return "";
    if (HANDLE.test(s)) return handleBase ? handleBase + s.slice(1) : s;
    if (DOMAIN.test(s) && !/^https?:\/\//i.test(s)) return "https://" + s;
    return s;
  }
  function validLink(v, allowHandle) {
    var s = String(v || "").trim();
    return (allowHandle && HANDLE.test(s)) || DOMAIN.test(s);
  }
  var HANDLE_BASE = { instagram: "https://instagram.com/", tiktok: "https://tiktok.com/@" };

  /* ---------------------------------------------------------------- */
  /* Estado                                                            */
  /* ---------------------------------------------------------------- */
  var S = {
    values: {},          // respostas
    files: {},           // name → [{ key, name, size, status, progress, id, url, error }]
    session: uid(),      // pasta dos anexos no Drive
    sid: uid(),          // identificador do envio (evita duplicar)
    step: 0,             // índice na lista de etapas visíveis (length = revisão)
    reached: 0,
    sending: false
  };
  var fieldIndex = {};   // name → definição
  var stepEls = [];      // elementos das etapas (na ordem de cfg.steps)

  function fieldsOf(list) {
    var out = [];
    (list || []).forEach(function (f) { if (f.type === "section") out = out.concat(fieldsOf(f.fields).map(function (x) { return Object.assign({ _when: f.when }, x); })); else out.push(f); });
    return out;
  }
  cfg.steps.forEach(function (st) { fieldsOf(st.fields).forEach(function (f) { fieldIndex[f.name] = f; }); });

  function tags() {
    var chosen = S.values.servicos || [];
    var t = {};
    cfg.services.forEach(function (s) { if (chosen.indexOf(s.label) !== -1) (s.tags || []).forEach(function (x) { t[x] = true; }); });
    return t;
  }
  function allowed(when) {
    if (!when || !when.tags) return true;
    var t = tags();
    return when.tags.some(function (x) { return t[x]; });
  }
  function visibleSteps() { return cfg.steps.filter(function (st) { return allowed(st.when); }); }
  function fieldVisible(f) { return allowed(f._when) && allowed(f.when); }
  function optionsOf(f) { return f.optionsFrom === "services" ? cfg.services : (f.options || []); }

  /* ---------------------------------------------------------------- */
  /* Rascunho neste aparelho                                           */
  /* ---------------------------------------------------------------- */
  var saveTimer = null;
  function saveDraft() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(function () {
      try {
        var files = {};
        Object.keys(S.files).forEach(function (k) { files[k] = S.files[k].filter(function (x) { return x.status === "done"; }).map(function (x) { return { key: x.key, name: x.name, size: x.size, status: "done", progress: 1, id: x.id, url: x.url }; }); });
        localStorage.setItem(DRAFT_KEY, JSON.stringify({ values: S.values, files: files, session: S.session, sid: S.sid, step: S.step, reached: S.reached, at: Date.now() }));
        $("save-state").textContent = "Salvo neste aparelho";
      } catch (_) { /* sem armazenamento: segue sem rascunho */ }
    }, 400);
  }
  function readDraft() {
    try { var d = JSON.parse(localStorage.getItem(DRAFT_KEY) || "null"); return d && d.values ? d : null; } catch (_) { return null; }
  }
  function clearDraft() { try { localStorage.removeItem(DRAFT_KEY); } catch (_) {} }

  /* ---------------------------------------------------------------- */
  /* Renderização dos campos                                           */
  /* ---------------------------------------------------------------- */
  function fieldShell(f, control, opts) {
    opts = opts || {};
    var id = "f-" + f.name;
    var isGroup = opts.group;
    var label = f.label ? el(isGroup ? "legend" : "label", { className: "field__label", for: isGroup ? null : id }, [
      f.label, f.optional ? el("span", { className: "field__opt", text: " (opcional)" }) : null
    ]) : null;
    var wrap = el(isGroup ? "fieldset" : "div", {
      className: "field field--" + f.type + (f.width === "half" ? " field--half" : ""),
      "data-field": f.name
    }, [label, f.hint ? el("p", { className: "field__hint", id: id + "-hint", text: f.hint }) : null, control,
      el("p", { className: "field__error", id: id + "-err", role: "alert", hidden: true })]);
    return wrap;
  }

  function choiceControl(f, kind) {
    var multiple = f.multiple !== false && (f.multiple || kind === "channels");
    var type = multiple ? "checkbox" : "radio";
    var list = optionsOf(f).slice();
    if (f.none) list.push({ label: f.none, icon: "none", _none: true });
    if (f.other) list.push({ label: f.other, icon: "more", _other: true });
    var grid = el("div", { className: (kind === "chips" ? "chips" : "cards") + (f.compact ? " cards--compact" : "") + (f.days ? " chips--days" : ""), role: multiple ? "group" : "radiogroup" });
    list.forEach(function (o) {
      var label = optLabel(o);
      var input = el("input", { type: type, name: f.name, value: label, className: "choice__input", "data-other": o._other ? "1" : null, "data-none": o._none ? "1" : null });
      var parts = [input];
      if (kind !== "chips") parts.push(el("span", { className: "card__icon" }, [svg(o.icon || "more", 22)]));
      parts.push(el("span", { className: kind === "chips" ? "chip__label" : "card__label", text: label }));
      parts.push(el("span", { className: kind === "chips" ? "chip__check" : "card__check" }, [svg("check", 14)]));
      grid.appendChild(el("label", { className: kind === "chips" ? "chip" : "card" }, parts));
    });
    var extra = el("div", { className: "choice__extra" });
    if (f.other) {
      extra.appendChild(el("div", { className: "other", "data-other-box": f.name, hidden: true }, [
        el("label", { className: "sr-only", for: "f-" + f.name + "-outro", text: "Qual?" }),
        el("input", { className: "input", id: "f-" + f.name + "-outro", name: f.name + "__outro", maxlength: 200, placeholder: kind === "channels" ? "Qual canal? Cole o link também" : "Qual? Escreva aqui" })
      ]));
    }
    if (kind === "channels") {
      list.forEach(function (o) {
        if (o._other || o._none) return;
        var key = f.name + "__" + slug(o.label);
        extra.appendChild(el("div", { className: "linkrow", "data-link-for": o.label, hidden: true }, [
          el("label", { className: "linkrow__label", for: "f-" + key }, [svg(o.icon || "link", 18), "Link do " + o.label]),
          el("input", { className: "input", id: "f-" + key, name: key, inputmode: "url", autocomplete: "off", placeholder: o.link || "Link", maxlength: 300, "data-handle": o.handle ? "1" : null })
        ]));
      });
    }
    return fieldShell(f, el("div", {}, [grid, extra]), { group: true });
  }

  function textControl(f) {
    var id = "f-" + f.name;
    var common = { id: id, name: f.name, maxlength: f.maxlength, placeholder: f.placeholder, autocomplete: f.autocomplete || "off", "aria-describedby": f.hint ? id + "-hint" : null };
    var input;
    if (f.type === "textarea") input = el("textarea", Object.assign({ className: "input textarea", rows: f.rows || 3 }, common));
    else input = el("input", Object.assign({ className: "input", type: f.type === "tel" ? "tel" : f.type === "email" ? "email" : "text",
      inputmode: f.type === "tel" ? "tel" : f.type === "email" ? "email" : f.inputmode }, common));
    return fieldShell(f, input);
  }

  function linksControl(f) {
    var list = el("div", { className: "links", "data-links": f.name });
    var add = el("button", { type: "button", className: "btn btn--link", "data-add-link": f.name }, [svg("plus", 16), "Adicionar outro link"]);
    return fieldShell(f, el("div", {}, [list, add]), { group: true });
  }
  function renderLinks(f) {
    var box = document.querySelector('[data-links="' + f.name + '"]');
    var vals = (S.values[f.name] && S.values[f.name].length) ? S.values[f.name] : [""];
    box.innerHTML = "";
    vals.forEach(function (v, i) {
      var input = el("input", { className: "input", name: f.name + "__" + i, "data-link-index": i, "data-links-of": f.name, inputmode: "url", autocomplete: "off",
        placeholder: f.placeholder || "https://", maxlength: 300, "aria-label": f.label + " " + (i + 1) });
      input.value = v;
      var row = el("div", { className: "links__row" }, [svg("link", 18), input]);
      if (vals.length > 1) row.appendChild(el("button", { type: "button", className: "icon-btn", "data-remove-link": f.name, "data-index": i, "aria-label": "Remover link " + (i + 1) }, [svg("close", 16)]));
      box.appendChild(row);
    });
    var addBtn = document.querySelector('[data-add-link="' + f.name + '"]');
    addBtn.hidden = vals.length >= (f.max || 5);
  }

  function uploadControl(f) {
    var id = "f-" + f.name;
    var accept = cfg.uploads.accept.map(function (x) { return "." + x; }).join(",");
    var zone = el("label", { className: "drop", for: id, "data-drop": f.name }, [
      el("span", { className: "drop__icon" }, [svg("upload", 24)]),
      el("span", { className: "drop__title" }, [el("b", { text: "Clique para escolher" }), " ou arraste os arquivos aqui"]),
      el("span", { className: "drop__meta", text: "Imagens, PDF, vídeos, apresentações e arquivos de design · até " + cfg.uploads.maxFileMB + " MB cada" }),
      el("input", { type: "file", id: id, className: "sr-only", multiple: true, accept: accept, "data-upload": f.name })
    ]);
    return fieldShell(f, el("div", {}, [zone, el("ul", { className: "files", "data-files": f.name, "aria-live": "polite" })]), { group: true });
  }

  function renderField(f) {
    if (f.type === "section") {
      var sec = el("div", { className: "section", "data-section": "1" }, [el("p", { className: "section__title" }, [svg("spark", 16), f.title])]);
      var grid = el("div", { className: "fields" });
      f.fields.forEach(function (x) { grid.appendChild(renderField(Object.assign({ _when: f.when }, x))); });
      sec.appendChild(grid);
      sec._when = f.when;
      return sec;
    }
    var node;
    if (f.type === "cards" || f.type === "chips" || f.type === "channels") node = choiceControl(f, f.type);
    else if (f.type === "links") node = linksControl(f);
    else if (f.type === "upload") node = uploadControl(f);
    else node = textControl(f);
    node._when = f.when;
    return node;
  }

  function renderSteps() {
    var root = $("steps");
    cfg.steps.forEach(function (st, i) {
      var grid = el("div", { className: "fields" });
      st.fields.forEach(function (f) { grid.appendChild(renderField(f)); });
      var screen = el("div", { className: "screen", "data-step": st.id, tabindex: "-1", hidden: true, "aria-labelledby": "t-" + st.id }, [
        el("p", { className: "screen__eyebrow", "data-eyebrow": "1" }),
        el("h2", { className: "screen__title", id: "t-" + st.id, text: st.title }),
        st.help ? el("p", { className: "screen__help", text: st.help }) : null,
        grid
      ]);
      root.appendChild(screen);
      stepEls[i] = screen;
    });
  }

  /* ---------------------------------------------------------------- */
  /* Estado ↔ tela                                                     */
  /* ---------------------------------------------------------------- */
  function syncChoice(f) {
    var inputs = document.querySelectorAll('[data-field="' + f.name + '"] .choice__input');
    var multiple = inputs.length && inputs[0].type === "checkbox";
    var val = S.values[f.name];
    inputs.forEach(function (inp) {
      inp.checked = multiple ? (val || []).indexOf(inp.value) !== -1 : val === inp.value;
      inp.closest(".card, .chip").classList.toggle("is-on", inp.checked);
    });
    var otherBox = document.querySelector('[data-other-box="' + f.name + '"]');
    if (otherBox) {
      var on = multiple ? (val || []).indexOf(f.other) !== -1 : val === f.other;
      otherBox.hidden = !on;
      otherBox.querySelector("input").value = S.values[f.name + "__outro"] || "";
    }
    if (f.type === "channels") {
      document.querySelectorAll('[data-field="' + f.name + '"] [data-link-for]').forEach(function (row) {
        row.hidden = (val || []).indexOf(row.dataset.linkFor) === -1;
        var input = row.querySelector("input");
        input.value = S.values[input.name] || "";
      });
    }
  }

  function syncAll() {
    Object.keys(fieldIndex).forEach(function (name) {
      var f = fieldIndex[name];
      if (f.type === "cards" || f.type === "chips" || f.type === "channels") syncChoice(f);
      else if (f.type === "links") renderLinks(f);
      else if (f.type === "upload") renderFiles(f);
      else {
        var input = document.querySelector('[data-field="' + f.name + '"] .input');
        if (input) input.value = S.values[f.name] || "";
      }
    });
    applyConditions();
  }

  function applyConditions() {
    document.querySelectorAll("#steps .field, #steps .section").forEach(function (node) {
      if (node._when) node.hidden = !allowed(node._when);
    });
    updateStepper();
  }

  function onChoice(input) {
    var name = input.name;
    var f = fieldIndex[name];
    if (!f) return;
    if (input.type === "checkbox") {
      var list = (S.values[name] || []).slice();
      var idx = list.indexOf(input.value);
      if (input.checked && idx === -1) list.push(input.value);
      if (!input.checked && idx !== -1) list.splice(idx, 1);
      // "Ainda não estamos em nenhum" desmarca os demais (e vice-versa)
      if (input.dataset.none && input.checked) list = [input.value];
      else if (f.none && input.checked) list = list.filter(function (x) { return x !== f.none; });
      S.values[name] = list;
    } else {
      S.values[name] = input.value;
    }
    syncChoice(f);
    if (name === "servicos") applyConditions();
    clearError(f);
    saveDraft();
    // Ao abrir o "Outros"/link, o cursor já vai para o campo
    if (input.checked && input.dataset.other) document.querySelector('[data-other-box="' + name + '"] input').focus();
    if (input.checked && f.type === "channels" && !input.dataset.other && !input.dataset.none) {
      var row = document.querySelector('[data-field="' + name + '"] [data-link-for="' + CSS.escape(input.value) + '"] input');
      if (row && !row.value) row.focus({ preventScroll: true });
    }
  }

  /* ---------------------------------------------------------------- */
  /* Validação                                                         */
  /* ---------------------------------------------------------------- */
  function setError(f, msg) {
    var wrap = document.querySelector('[data-field="' + f.name + '"]');
    if (!wrap) return;
    var box = wrap.querySelector(".field__error");
    box.textContent = msg || "";
    box.hidden = !msg;
    wrap.classList.toggle("is-invalid", Boolean(msg));
    wrap.querySelectorAll(".input").forEach(function (i) { if (msg) { i.setAttribute("aria-invalid", "true"); i.setAttribute("aria-errormessage", box.id); } else i.removeAttribute("aria-invalid"); });
  }
  function clearError(f) { setError(f, ""); }

  function problem(f) {
    var v = S.values[f.name];
    var empty = v === undefined || v === null || v === "" || (Array.isArray(v) && !v.filter(Boolean).length);
    if (f.type === "cards" || f.type === "chips" || f.type === "channels") {
      if (f.required && empty) return f.type === "channels" ? "Marque pelo menos um canal (ou que ainda não estão em nenhum)." : (Array.isArray(v) || f.multiple ? "Escolha pelo menos uma opção." : "Escolha uma opção.");
      var list = Array.isArray(v) ? v : v ? [v] : [];
      if (f.other && list.indexOf(f.other) !== -1 && !String(S.values[f.name + "__outro"] || "").trim()) return "Conte qual é a opção \"" + f.other + "\".";
      if (f.type === "channels") {
        for (var i = 0; i < f.options.length; i++) {
          var o = f.options[i];
          if (list.indexOf(o.label) === -1) continue;
          var link = String(S.values[f.name + "__" + slug(o.label)] || "").trim();
          if (!link) return "Cole o link ou @ do " + o.label + ".";
          if (!validLink(link, o.handle)) return "O link do " + o.label + " não parece válido. Ex.: " + (o.handle ? "@suaempresa" : "suaempresa.com.br");
        }
      }
      return "";
    }
    if (f.type === "links") {
      var bad = (v || []).filter(function (x) { return String(x).trim() && !validLink(x, true); });
      if (bad.length) return "Confira o link \"" + bad[0] + "\": use o endereço completo ou o @ do perfil.";
      if (f.required && empty) return "Informe pelo menos um link.";
      return "";
    }
    if (f.type === "upload") {
      var files = S.files[f.name] || [];
      if (files.some(function (x) { return x.status === "sending" || x.status === "waiting"; })) return "Aguarde terminar o envio dos arquivos.";
      if (files.some(function (x) { return x.status === "error"; })) return "Algum arquivo não foi enviado: tente de novo ou remova.";
      if (f.required && !files.length) return "Anexe pelo menos um arquivo.";
      return "";
    }
    var s = String(v || "").trim();
    if (!s) return f.required ? "Este campo é obrigatório." : "";
    if (f.type === "email" && !EMAIL.test(s)) return "Confira o e-mail (ex.: nome@empresa.com.br).";
    if (f.type === "tel" && !validPhone(s)) return "Informe o telefone com DDD (ex.: (11) 91234-5678).";
    if (f.validate === "url" && !validLink(s, false)) return "Confira o endereço (ex.: suaempresa.com.br).";
    return "";
  }

  function validateStep(st, focus) {
    var first = null;
    fieldsOf(st.fields).forEach(function (f) {
      if (!fieldVisible(f)) { clearError(f); return; }
      var msg = problem(f);
      setError(f, msg);
      if (msg && !first) first = f;
    });
    if (first && focus) {
      var wrap = document.querySelector('[data-field="' + first.name + '"]');
      var target = wrap.querySelector(".input[aria-invalid], .input:not([hidden]), .choice__input, input[type=file]");
      wrap.scrollIntoView({ block: "center", behavior: reduceMotion ? "auto" : "smooth" });
      if (target) setTimeout(function () { target.focus({ preventScroll: true }); }, reduceMotion ? 0 : 250);
      wrap.classList.remove("shake"); void wrap.offsetWidth; wrap.classList.add("shake");
    }
    return !first;
  }

  /* ---------------------------------------------------------------- */
  /* Navegação                                                         */
  /* ---------------------------------------------------------------- */
  function updateStepper() {
    var steps = visibleSteps();
    var list = $("stepper-list");
    list.innerHTML = "";
    steps.concat([{ id: "_review", nav: "Revisão" }]).forEach(function (st, i) {
      var state = i < S.step ? "done" : i === S.step ? "current" : "todo";
      var reachable = i <= S.reached;
      var btn = el(reachable ? "button" : "span", { type: reachable ? "button" : null, className: "stepper__item is-" + state, "data-go": reachable ? i : null,
        "aria-current": state === "current" ? "step" : null }, [
        el("span", { className: "stepper__dot" }, [state === "done" ? svg("check", 14) : String(i + 1)]),
        el("span", { className: "stepper__label", text: st.nav || st.title })
      ]);
      list.appendChild(el("li", {}, [btn]));
    });
    var total = steps.length;
    var atReview = S.step >= total;
    $("stepper-mobile").textContent = atReview ? "Revisão final" : "Etapa " + (S.step + 1) + " de " + total + " · " + (steps[S.step] ? steps[S.step].nav : "");
    $("stepper-fill").style.width = Math.round((Math.min(S.step, total) / total) * 100) + "%";
    // "Etapa X de Y" muda quando um serviço acrescenta ou tira uma etapa
    var currentStep = steps[S.step];
    if (currentStep) stepEls[cfg.steps.indexOf(currentStep)].querySelector("[data-eyebrow]").textContent = "Etapa " + (S.step + 1) + " de " + total;
  }

  function show(i, opts) {
    opts = opts || {};
    var steps = visibleSteps();
    i = Math.max(0, Math.min(i, steps.length));
    var forward = i > S.step;
    S.step = i;
    S.reached = Math.max(S.reached, i);
    stepEls.forEach(function (n) { n.hidden = true; n.classList.remove("is-in", "is-in-back"); });
    $("review").hidden = true;
    var screen;
    if (i === steps.length) { renderReview(); screen = $("review"); }
    else {
      screen = stepEls[cfg.steps.indexOf(steps[i])];
      screen.querySelector("[data-eyebrow]").textContent = "Etapa " + (i + 1) + " de " + steps.length;
    }
    screen.hidden = false;
    if (!reduceMotion && !opts.instant) { void screen.offsetWidth; screen.classList.add(forward ? "is-in" : "is-in-back"); }
    $("back").hidden = false;
    label("back", i === 0 ? "Início" : cfg.texts.back);
    label("next", i === steps.length ? cfg.texts.submit : i === steps.length - 1 ? cfg.texts.review : cfg.texts.next);
    $("next").classList.toggle("btn--send", i === steps.length);
    $("form-error").hidden = true;
    updateStepper();
    saveDraft();
    window.scrollTo({ top: 0, behavior: reduceMotion || opts.instant ? "auto" : "smooth" });
    if (!opts.noFocus) screen.focus({ preventScroll: true });
  }

  function label(id, text) { $(id).querySelector(".btn__label").textContent = text; }

  function next() {
    if (S.sending) return;
    var steps = visibleSteps();
    if (S.step < steps.length) {
      if (!validateStep(steps[S.step], true)) return;
      show(S.step + 1);
      return;
    }
    submit();
  }
  function back() {
    if (S.sending) return;
    if (S.step === 0) { openWelcome(); return; }
    show(S.step - 1);
  }

  function openWelcome() {
    $("briefing").hidden = true;
    $("stepper").hidden = true;
    $("welcome").hidden = false;
    $("welcome").classList.add("is-active");
    document.body.classList.remove("is-filling");
    $("welcome").focus({ preventScroll: true });
  }
  function startForm(at) {
    $("welcome").hidden = true;
    $("briefing").hidden = false;
    $("stepper").hidden = false;
    document.body.classList.add("is-filling");
    syncAll();
    show(at || 0, { instant: true });
  }

  /* ---------------------------------------------------------------- */
  /* Revisão                                                           */
  /* ---------------------------------------------------------------- */
  function display(f) {
    var v = S.values[f.name];
    if (f.type === "cards" || f.type === "chips") {
      var list = Array.isArray(v) ? v : v ? [v] : [];
      return list.map(function (x) { return x === f.other ? f.other + ": " + (S.values[f.name + "__outro"] || "") : x; }).join(f.days ? ", " : " · ");
    }
    if (f.type === "channels") {
      return (v || []).map(function (x) {
        if (x === f.other) return f.other + ": " + (S.values[f.name + "__outro"] || "");
        if (x === f.none) return x;
        var o = f.options.filter(function (op) { return op.label === x; })[0];
        return x + ": " + normalizeLink(S.values[f.name + "__" + slug(x)], o && o.handle ? HANDLE_BASE[slug(x)] : null);
      }).join("\n");
    }
    if (f.type === "links") return (v || []).filter(function (x) { return String(x).trim(); }).map(function (x) { return normalizeLink(x); }).join("\n");
    if (f.type === "upload") return (S.files[f.name] || []).filter(function (x) { return x.status === "done"; }).map(function (x) { return x.name + " (" + fmtSize(x.size) + ")"; }).join("\n");
    return String(v || "").trim();
  }

  function renderReview() {
    var box = $("review-list");
    box.innerHTML = "";
    visibleSteps().forEach(function (st, i) {
      var rows = [];
      fieldsOf(st.fields).forEach(function (f) {
        if (!fieldVisible(f)) return;
        var text = display(f);
        if (!text && !f.required) return;
        rows.push(el("div", { className: "review__row" }, [
          el("dt", { text: f.label || st.nav }),
          el("dd", { className: text ? "" : "is-empty", text: text || "Não informado" })
        ]));
      });
      box.appendChild(el("section", { className: "review__card" }, [
        el("div", { className: "review__head" }, [
          el("p", { className: "review__title" }, [el("span", { className: "review__num", text: String(i + 1) }), st.nav]),
          el("button", { type: "button", className: "btn btn--link", "data-go": i, "aria-label": "Editar " + st.nav }, [svg("edit", 16), "Editar"])
        ]),
        rows.length ? el("dl", { className: "review__list" }, rows) : el("p", { className: "review__none", text: "Nada preenchido nesta etapa." })
      ]));
    });
  }

  /* ---------------------------------------------------------------- */
  /* Anexos                                                            */
  /* ---------------------------------------------------------------- */
  function renderFiles(f) {
    var ul = document.querySelector('[data-files="' + f.name + '"]');
    if (!ul) return;
    ul.innerHTML = "";
    (S.files[f.name] || []).forEach(function (x) {
      var pct = Math.round((x.progress || 0) * 100);
      var status = x.status === "done" ? "Enviado" : x.status === "error" ? (x.error || "Não enviado") : x.status === "waiting" ? "Na fila" : "Enviando… " + pct + "%";
      var bar = el("span", { className: "file__bar", role: "progressbar", "aria-valuemin": "0", "aria-valuemax": "100", "aria-valuenow": String(pct), "aria-label": "Envio de " + x.name }, [el("span", {})]);
      bar.firstChild.style.width = pct + "%";
      var actions = el("span", { className: "file__actions" }, [
        x.status === "error" ? el("button", { type: "button", className: "icon-btn", "data-retry": f.name, "data-key": x.key, "aria-label": "Tentar enviar " + x.name + " de novo", title: "Tentar de novo" }, [svg("retry", 16)]) : null,
        el("button", { type: "button", className: "icon-btn", "data-remove-file": f.name, "data-key": x.key, "aria-label": "Remover " + x.name, title: "Remover", disabled: x.status === "sending" ? true : null }, [svg("trash", 16)])
      ]);
      ul.appendChild(el("li", { className: "file is-" + x.status }, [
        el("span", { className: "file__icon" }, [svg(x.status === "done" ? "check" : "file", 18)]),
        el("span", { className: "file__info" }, [
          el("span", { className: "file__name", text: x.name }),
          el("span", { className: "file__meta", text: fmtSize(x.size) + " · " + status })
        ]),
        actions,
        x.status === "done" || x.status === "error" ? null : bar
      ]));
    });
  }

  function totalFiles() { return Object.keys(S.files).reduce(function (t, k) { return t + S.files[k].length; }, 0); }

  function addFiles(f, fileList) {
    var errors = [];
    var list = S.files[f.name] = S.files[f.name] || [];
    Array.prototype.forEach.call(fileList, function (file) {
      var ext = (file.name.split(".").pop() || "").toLowerCase();
      if (cfg.uploads.accept.indexOf(ext) === -1) { errors.push(file.name + ": tipo de arquivo não aceito"); return; }
      if (file.size > cfg.uploads.maxFileMB * 1048576) { errors.push(file.name + ": acima de " + cfg.uploads.maxFileMB + " MB (cole um link no campo de links)"); return; }
      if (!file.size) { errors.push(file.name + ": arquivo vazio"); return; }
      if (totalFiles() >= cfg.uploads.maxFiles) { errors.push(file.name + ": limite de " + cfg.uploads.maxFiles + " arquivos"); return; }
      if (list.some(function (x) { return x.name === file.name && x.size === file.size && x.status !== "error"; })) return;
      list.push({ key: uid(), name: file.name, size: file.size, status: "waiting", progress: 0, file: file });
    });
    renderFiles(f);
    setError(f, errors.join(" · "));
    pump();
  }

  var uploading = false;
  function pump() {
    if (uploading) return;
    var job = null, field = null;
    Object.keys(S.files).some(function (k) {
      var x = S.files[k].filter(function (y) { return y.status === "waiting"; })[0];
      if (x) { job = x; field = fieldIndex[k]; }
      return Boolean(x);
    });
    if (!job) return;
    uploading = true;
    job.status = "sending";
    renderFiles(field);
    uploadFile(job, function () { renderFiles(field); })
      .then(function (res) {
        job.status = "done"; job.progress = 1; job.id = res.id; job.url = res.url; delete job.file;
        if (!(S.files[field.name] || []).some(function (y) { return y.status === "error"; })) clearError(field);
        saveDraft();
      }, function (err) {
        job.status = "error"; job.error = err.message || "Não enviado";
      })
      .then(function () { uploading = false; renderFiles(field); pump(); });
  }

  function readChunk(blob) {
    return new Promise(function (resolve, reject) {
      var r = new FileReader();
      r.onload = function () { resolve(String(r.result).split(",")[1] || ""); };
      r.onerror = function () { reject(new Error("Não foi possível ler o arquivo")); };
      r.readAsDataURL(blob);
    });
  }

  function postJSON(body, timeout) {
    if (!cfg.endpoint) return Promise.reject(new Error("Envio não configurado"));
    var ctrl = window.AbortController ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, timeout || 90000) : null;
    // text/plain é uma "simple request": sem preflight CORS (o Apps Script não responde OPTIONS)
    return fetch(cfg.endpoint, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(body), signal: ctrl ? ctrl.signal : undefined })
      .then(function (r) { return r.json(); })
      .then(function (res) { if (timer) clearTimeout(timer); return res; }, function (err) { if (timer) clearTimeout(timer); throw err; });
  }

  function uploadFile(job, onProgress) {
    var file = job.file;
    var total = Math.max(1, Math.ceil(file.size / CHUNK));
    var uploadId = uid();
    var index = 0;
    function sendPart(tries) {
      var blob = file.slice(index * CHUNK, Math.min(file.size, (index + 1) * CHUNK));
      job.progress = (index + 0.15) / total; onProgress();
      return readChunk(blob).then(function (data) {
        return postJSON({ action: "upload", session: S.session, uploadId: uploadId, name: file.name, mime: file.type || "", index: index, total: total, data: data });
      }).then(function (res) {
        if (!res || res.ok !== true) {
          var msg = res && res.error ? String(res.error) : "";
          // Script antigo (sem anexos) responde "payload inválido"
          throw new Error(/payload/.test(msg) ? "O envio de arquivos ainda não foi ativado. Use o campo de links." : msg ? "Não enviado: " + msg : "Não enviado");
        }
        index += 1;
        job.progress = index / total; onProgress();
        if (index < total) return sendPart(1);
        if (!res.done) throw new Error("Não enviado");
        return res;
      }, function (err) {
        if (tries > 0 && !/ativado|aceito|MB/.test(err.message)) return sendPart(tries - 1);
        throw err.name === "AbortError" || err instanceof TypeError ? new Error("Falha de conexão") : err;
      });
    }
    return sendPart(1);
  }

  /* ---------------------------------------------------------------- */
  /* Envio                                                             */
  /* ---------------------------------------------------------------- */
  function formatForSheet(f) {
    var text = display(f);
    if (f.type === "upload") {
      return (S.files[f.name] || []).filter(function (x) { return x.status === "done"; }).map(function (x) { return x.name + " (" + fmtSize(x.size) + "): " + x.url; }).join("\n");
    }
    if ((f.type === "cards" || f.type === "chips") && !f.days) return text.split(" · ").join("; ");
    return text;
  }

  function buildPayload() {
    var p = new URLSearchParams();
    var names = [];
    cfg.steps.forEach(function (st) {
      fieldsOf(st.fields).forEach(function (f) {
        names.push(f.name);
        p.append(f.name, allowed(st.when) && fieldVisible(f) ? formatForSheet(f) : "");
      });
    });
    p.append("_form", "briefing");
    p.append("_id", S.sid);
    p.append("_session", S.session);
    p.append("_hp", $("briefing").elements._hp.value || "");
    p.append("_fields", names.join(","));
    return p.toString();
  }

  function postForm(payload, retries) {
    var ctrl = window.AbortController ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 30000) : null;
    return fetch(cfg.endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8" },
      body: payload,
      signal: ctrl ? ctrl.signal : undefined
    }).then(function (r) { return r.json(); })
      .then(function (res) {
        if (timer) clearTimeout(timer);
        if (!res || res.ok !== true) throw new Error((res && res.error) || "erro");
        return res;
      })
      .catch(function (err) {
        if (timer) clearTimeout(timer);
        if (retries > 0) return postForm(payload, retries - 1);
        throw err;
      });
  }

  function submit() {
    if (S.sending) return;
    var steps = visibleSteps();
    for (var i = 0; i < steps.length; i++) {
      if (!validateStep(steps[i], false)) { show(i); validateStep(steps[i], true); return; }
    }
    var err = $("form-error");
    err.hidden = true;
    if (!cfg.endpoint) { err.textContent = "Configuração pendente: defina a URL do Google Apps Script em config.js (endpoint)."; err.hidden = false; return; }
    if (navigator.onLine === false) { err.textContent = cfg.texts.errorMessage; err.hidden = false; return; }
    S.sending = true;
    var btn = $("next");
    btn.disabled = true;
    $("back").disabled = true;
    btn.classList.add("is-loading");
    label("next", cfg.texts.submitting);
    postForm(buildPayload(), 2).then(function () {
      clearDraft();
      showDone();
    }, function () {
      S.sending = false;
      btn.disabled = false;
      $("back").disabled = false;
      btn.classList.remove("is-loading");
      label("next", cfg.texts.submit);
      err.textContent = cfg.texts.errorMessage;
      err.hidden = false;
      err.scrollIntoView({ block: "center", behavior: reduceMotion ? "auto" : "smooth" });
    });
  }

  function showDone() {
    $("briefing").hidden = true;
    $("stepper").hidden = true;
    $("save-state").textContent = "";
    document.body.classList.remove("is-filling");
    var done = $("done");
    done.hidden = false;
    if (!reduceMotion) done.classList.add("is-in");
    window.scrollTo(0, 0);
    done.focus({ preventScroll: true });
  }

  /* ---------------------------------------------------------------- */
  /* Eventos                                                           */
  /* ---------------------------------------------------------------- */
  function wire() {
    var form = $("briefing");
    form.addEventListener("submit", function (e) { e.preventDefault(); next(); });
    $("back").addEventListener("click", back);

    form.addEventListener("change", function (e) {
      var t = e.target;
      if (t.classList.contains("choice__input")) onChoice(t);
      if (t.dataset.upload) { addFiles(fieldIndex[t.dataset.upload], t.files); t.value = ""; }
    });
    form.addEventListener("input", function (e) {
      var t = e.target;
      if (t.classList.contains("choice__input") || t.type === "file" || t.name === "_hp") return;
      if (t.dataset.linksOf) {
        var arr = (S.values[t.dataset.linksOf] || [""]).slice();
        arr[Number(t.dataset.linkIndex)] = t.value;
        S.values[t.dataset.linksOf] = arr;
      } else {
        if (fieldIndex[t.name] && fieldIndex[t.name].type === "tel") {
          var pos = t.value.length;
          t.value = maskPhone(t.value);
          if (pos === t.value.length) t.setSelectionRange(pos, pos);
        }
        S.values[t.name] = t.value;
      }
      var owner = t.closest("[data-field]");
      if (owner && owner.classList.contains("is-invalid")) { var f = fieldIndex[owner.dataset.field]; if (f && !problem(f)) clearError(f); }
      saveDraft();
    });
    // Ao sair de um campo, valida o formato (sem cobrar campos ainda vazios)
    form.addEventListener("focusout", function (e) {
      var owner = e.target.closest && e.target.closest("[data-field]");
      if (!owner || !e.target.value || e.target.type === "checkbox" || e.target.type === "radio" || e.target.type === "file") return;
      var f = fieldIndex[owner.dataset.field];
      if (f) setError(f, problem(f));
    });

    form.addEventListener("click", function (e) {
      var t = e.target.closest("button");
      if (!t) return;
      if (t.dataset.addLink) {
        var f = fieldIndex[t.dataset.addLink];
        S.values[f.name] = (S.values[f.name] && S.values[f.name].length ? S.values[f.name] : [""]).concat([""]);
        renderLinks(f);
        var inputs = document.querySelectorAll('[data-links-of="' + f.name + '"]');
        inputs[inputs.length - 1].focus();
      } else if (t.dataset.removeLink) {
        var g = fieldIndex[t.dataset.removeLink];
        var arr = (S.values[g.name] || []).slice();
        arr.splice(Number(t.dataset.index), 1);
        S.values[g.name] = arr;
        renderLinks(g);
        saveDraft();
      } else if (t.dataset.removeFile) {
        var h = fieldIndex[t.dataset.removeFile];
        var list = S.files[h.name] || [];
        var item = list.filter(function (x) { return x.key === t.dataset.key; })[0];
        S.files[h.name] = list.filter(function (x) { return x.key !== t.dataset.key; });
        if (item && item.id) postJSON({ action: "discard", session: S.session, fileId: item.id }, 20000).catch(function () {});
        renderFiles(h);
        if (!problem(h)) clearError(h);
        saveDraft();
        var zone = document.querySelector('[data-drop="' + h.name + '"]');
        if (zone) zone.focus();
      } else if (t.dataset.retry) {
        var k = fieldIndex[t.dataset.retry];
        var job = (S.files[k.name] || []).filter(function (x) { return x.key === t.dataset.key; })[0];
        if (job && job.file) { job.status = "waiting"; job.progress = 0; job.error = ""; renderFiles(k); pump(); }
      } else if (t.dataset.go !== undefined && t.closest("#review")) {
        show(Number(t.dataset.go));
      }
    });

    // Arrastar e soltar arquivos
    document.querySelectorAll("[data-drop]").forEach(function (zone) {
      zone.tabIndex = 0;
      zone.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); zone.querySelector("input").click(); } });
      ["dragenter", "dragover"].forEach(function (ev) { zone.addEventListener(ev, function (e) { e.preventDefault(); zone.classList.add("is-over"); }); });
      ["dragleave", "drop"].forEach(function (ev) { zone.addEventListener(ev, function (e) { e.preventDefault(); zone.classList.remove("is-over"); }); });
      zone.addEventListener("drop", function (e) { if (e.dataTransfer && e.dataTransfer.files.length) addFiles(fieldIndex[zone.dataset.drop], e.dataTransfer.files); });
    });

    $("stepper-list").addEventListener("click", function (e) {
      var b = e.target.closest("[data-go]");
      if (!b || S.sending) return;
      var to = Number(b.dataset.go);
      // Para avançar pelo indicador, as etapas do caminho precisam estar completas
      if (to > S.step) {
        var steps = visibleSteps();
        for (var i = S.step; i < to; i++) { if (!validateStep(steps[i], true)) { if (i !== S.step) show(i); return; } }
      }
      show(to);
    });

    $("start").addEventListener("click", function () { startForm(0); });
    $("resume-go").addEventListener("click", function () { startForm(Math.min(S.step, visibleSteps().length)); });
    $("resume-reset").addEventListener("click", function () {
      if (!window.confirm("Apagar o preenchimento salvo e começar do zero?")) return;
      clearDraft();
      S.values = prefill({}); S.files = {}; S.session = uid(); S.sid = uid(); S.step = 0; S.reached = 0;
      $("resume").hidden = true;
      $("start").hidden = false;
      startForm(0);
    });

    // Sair com arquivos ainda enviando: avisa
    window.addEventListener("beforeunload", function (e) {
      if (uploading || S.sending) { e.preventDefault(); e.returnValue = ""; }
    });
  }

  // Link enviado pela agência pode trazer o nome da empresa: ?empresa=Padaria%20Central
  function prefill(values) {
    try {
      var q = new URLSearchParams(location.search);
      var empresa = (q.get("empresa") || "").trim().slice(0, 120);
      if (empresa && !values.empresa) values.empresa = empresa;
    } catch (_) {}
    return values;
  }

  /* ---------------------------------------------------------------- */
  /* Início                                                            */
  /* ---------------------------------------------------------------- */
  function loadFont(font) {
    if (!font || !font.family) return;
    var link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "https://fonts.googleapis.com/css2?family=" + encodeURIComponent(font.family).replace(/%20/g, "+") + ":wght@" + (font.weights || "400;700") + "&display=swap";
    document.head.appendChild(link);
  }

  function init() {
    var b = cfg.brand, t = cfg.texts;
    loadFont(b.font); loadFont(b.headingFont);
    document.title = t.pageTitle;
    $("favicon").href = b.favicon; $("apple-icon").href = b.favicon;
    $("brand-logo").src = b.logo; $("welcome-logo").src = b.logo;
    $("brand-name").textContent = b.name;
    $("welcome-title").textContent = t.welcomeTitle;
    $("welcome-text").textContent = t.welcomeText;
    $("start").append(el("span", { className: "btn__label", text: t.start }), svg("arrow", 18));
    $("back").append(svg("back", 18), el("span", { className: "btn__label", text: t.back }));
    $("next").append(el("span", { className: "btn__label", text: t.next }), svg("arrow", 18));
    $("done-title").textContent = t.successTitle;
    $("done-message").textContent = t.successMessage;
    $("done-thanks").textContent = t.successThanks;
    if (b.site) { $("done-link").href = b.site; $("done-link").textContent = b.siteLabel || "Concluir"; $("done-link").target = "_blank"; }
    else $("done-link").hidden = true;

    renderSteps();

    var draft = readDraft();
    if (draft) {
      S.values = draft.values || {};
      S.files = draft.files || {};
      S.session = draft.session || S.session;
      S.sid = draft.sid || S.sid;
      S.step = draft.step || 0;
      S.reached = draft.reached || 0;
      $("resume").hidden = false;
      $("start").hidden = true;
    }
    S.values = prefill(S.values);
    wire();
    syncAll();
    $("welcome").focus({ preventScroll: true });
  }

  init();
})();
