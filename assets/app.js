/* Briefing de início · Digital Galaxy
   ------------------------------------------------------------------
   Uma pergunta por vez, sempre na mesma tela: o ícone, a pergunta, a barra de
   resposta com "Confirmar" e as opções logo abaixo. Ao confirmar, só a
   pergunta e as opções mudam.
   - Tudo vem de config.js (etapas, perguntas, opções, serviços).
   - Perguntas complementares entram conforme os serviços marcados (tags).
   - Rascunho salvo neste aparelho (localStorage) para continuar depois.
   - Anexos vão para o Google Drive pelo Apps Script, em partes de 3 MB, com
     andamento real; nada é dado como enviado sem a resposta do script.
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
    clip: "M20 11.5 12.1 19.4a5 5 0 0 1-7.1-7.1l8.5-8.5a3.3 3.3 0 0 1 4.7 4.7l-8.5 8.5a1.7 1.7 0 0 1-2.4-2.4l7.8-7.8",
    file: "M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Zm0 0v5h5",
    link: "M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1",
    back: "M19 12H5m6 6-6-6 6-6",
    edit: "M4 20h4L19 9l-4-4L4 16v4Zm9-13 4 4",
    retry: "M4 12a8 8 0 0 1 14-5.3L20 9M20 4v5h-5M20 12a8 8 0 0 1-14 5.3L4 15m0 5v-5h5",
    close: "M6 6l12 12M18 6 6 18",
    out: "M14 4h6v6M20 4l-9 9M18 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4"
  };
  function svg(name, size) {
    var ns = "http://www.w3.org/2000/svg";
    var s = document.createElementNS(ns, "svg");
    s.setAttribute("viewBox", "0 0 24 24");
    s.setAttribute("width", size || 18);
    s.setAttribute("height", size || 18);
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
    mode: "welcome",     // welcome | ask | review | done
    at: null,            // chave da pergunta atual
    values: {},          // respostas
    files: {},           // name → [{ key, name, size, status, progress, id, url, error }]
    session: uid(),      // pasta dos anexos no Drive
    sid: uid(),          // identificador do envio (evita duplicar)
    editing: false,      // veio da revisão por "Editar"
    sending: false,
    hasDraft: false,
    confirmReset: false
  };
  var fieldIndex = {};

  function flatten(list, when) {
    var out = [];
    (list || []).forEach(function (f) {
      if (f.type === "section") out = out.concat(flatten(f.fields, f.when).map(function (x) { return Object.assign({ _section: f.title }, x); }));
      else out.push(Object.assign({ _when: when }, f));
    });
    return out;
  }
  cfg.steps.forEach(function (st) { st._fields = flatten(st.fields); st._fields.forEach(function (f) { fieldIndex[f.name] = f; }); });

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
  function optionsOf(f) {
    var list = (f.optionsFrom === "services" ? cfg.services : (f.options || [])).map(function (o) { return typeof o === "string" ? { label: o } : o; });
    if (f.none) list.push({ label: f.none, icon: "none", _none: true });
    if (f.other) list.push({ label: f.other, icon: "more", _other: true });
    return list;
  }
  function isChoice(f) { return f.type === "cards" || f.type === "chips" || f.type === "channels"; }
  function isMulti(f) { return Boolean(f.multiple) || f.type === "channels"; }

  /** Todas as perguntas na ordem, já com as condicionais (canais viram um link por canal) */
  function prompts() {
    var out = [];
    visibleSteps().forEach(function (st, si) {
      st._fields.forEach(function (f, fi) {
        if (!fieldVisible(f)) return;
        out.push({ key: st.id + ":" + f.name, step: st, stepIndex: si, field: f, first: fi === 0 });
        if (f.type === "channels") {
          (S.values[f.name] || []).forEach(function (label) {
            var o = f.options.filter(function (x) { return x.label === label; })[0];
            if (o) out.push({ key: st.id + ":" + f.name + ":" + slug(label), step: st, stepIndex: si, field: f, option: o, name: f.name + "__" + slug(label) });
          });
        }
      });
    });
    return out;
  }
  function currentIndex(list) {
    for (var i = 0; i < list.length; i++) if (list[i].key === S.at) return i;
    return 0;
  }

  /* ---------------------------------------------------------------- */
  /* Rascunho neste aparelho                                           */
  /* ---------------------------------------------------------------- */
  var saveTimer = null;
  function saveDraft() {
    if (S.mode === "done") return;
    clearTimeout(saveTimer);
    saveTimer = setTimeout(function () {
      if (S.mode === "done") return;
      try {
        var files = {};
        Object.keys(S.files).forEach(function (k) { files[k] = S.files[k].filter(function (x) { return x.status === "done"; }).map(function (x) { return { key: x.key, name: x.name, size: x.size, status: "done", progress: 1, id: x.id, url: x.url }; }); });
        localStorage.setItem(DRAFT_KEY, JSON.stringify({ values: S.values, files: files, session: S.session, sid: S.sid, at: S.at, review: S.mode === "review", savedAt: Date.now() }));
        $("save-state").textContent = "Salvo neste aparelho";
      } catch (_) { /* sem armazenamento: segue sem rascunho */ }
    }, 400);
  }
  function readDraft() {
    try { var d = JSON.parse(localStorage.getItem(DRAFT_KEY) || "null"); return d && d.values ? d : null; } catch (_) { return null; }
  }
  function clearDraft() { try { localStorage.removeItem(DRAFT_KEY); } catch (_) {} }

  /* ---------------------------------------------------------------- */
  /* Validação                                                         */
  /* ---------------------------------------------------------------- */
  function problem(p) {
    var f = p.field;
    if (p.option) {
      var link = String(S.values[p.name] || "").trim();
      if (!link) return "Cole o link ou o @ do " + p.option.label + ".";
      if (!validLink(link, p.option.handle)) return "Esse link não parece válido. Ex.: " + (p.option.handle ? "@suaempresa" : "suaempresa.com.br");
      return "";
    }
    var v = S.values[f.name];
    var empty = v === undefined || v === null || v === "" || (Array.isArray(v) && !v.filter(Boolean).length);
    if (isChoice(f)) {
      if (f.required && empty) return f.type === "channels" ? "Escolha pelo menos um canal (ou a opção de que ainda não estão em nenhum)." : isMulti(f) ? "Escolha pelo menos uma opção." : "Escolha uma opção.";
      var list = Array.isArray(v) ? v : v ? [v] : [];
      if (f.other && list.indexOf(f.other) !== -1 && !String(S.values[f.name + "__outro"] || "").trim()) return "Escreva qual é a opção \"" + f.other + "\".";
      return "";
    }
    if (f.type === "links") {
      var bad = (v || []).filter(function (x) { return String(x).trim() && !validLink(x, true); });
      if (bad.length) return "Confira o link \"" + bad[0] + "\": use o endereço completo ou o @ do perfil.";
      return f.required && empty ? "Informe pelo menos um link." : "";
    }
    if (f.type === "upload") {
      var files = S.files[f.name] || [];
      if (files.some(function (x) { return x.status === "sending" || x.status === "waiting"; })) return "Aguarde terminar o envio dos arquivos.";
      if (files.some(function (x) { return x.status === "error"; })) return "Algum arquivo não foi enviado: tente de novo ou remova.";
      return f.required && !files.length ? "Anexe pelo menos um arquivo." : "";
    }
    var s = String(v || "").trim();
    if (!s) return f.required ? "Essa resposta é obrigatória." : "";
    if (f.type === "email" && !EMAIL.test(s)) return "Confira o e-mail (ex.: nome@empresa.com.br).";
    if (f.type === "tel" && !validPhone(s)) return "Informe o telefone com DDD (ex.: (11) 91234-5678).";
    if (f.validate === "url" && !validLink(s, false)) return "Confira o endereço (ex.: suaempresa.com.br).";
    return "";
  }
  function isEmpty(p) {
    if (p.option) return !String(S.values[p.name] || "").trim();
    var f = p.field, v = S.values[f.name];
    if (f.type === "upload") return !(S.files[f.name] || []).length;
    if (f.type === "links") return !(v || []).filter(function (x) { return String(x).trim(); }).length;
    return v === undefined || v === null || v === "" || (Array.isArray(v) && !v.length);
  }
  function showError(msg) {
    $("error").textContent = msg || "";
    $("error").hidden = !msg;
    $("composer").classList.toggle("is-invalid", Boolean(msg));
    var input = $("field").querySelector("input, textarea");
    if (input) { if (msg) input.setAttribute("aria-invalid", "true"); else input.removeAttribute("aria-invalid"); }
    if (msg) { var c = $("composer"); c.classList.remove("shake"); void c.offsetWidth; c.classList.add("shake"); }
  }

  /* ---------------------------------------------------------------- */
  /* Tela: a mesma estrutura sempre; só o conteúdo troca               */
  /* ---------------------------------------------------------------- */
  var swapTimer = null;
  var firstPaint = true;
  function swap(fill) {
    var parts = [$("ask-box"), $("field"), $("options"), $("extra")];
    if (reduceMotion || firstPaint) { firstPaint = false; fill(); return; }
    clearTimeout(swapTimer);
    parts.forEach(function (n) { n.classList.add("is-out"); });
    swapTimer = setTimeout(function () {
      fill();
      parts.forEach(function (n) { n.classList.remove("is-out"); n.classList.add("is-in"); });
      setTimeout(function () { parts.forEach(function (n) { n.classList.remove("is-in"); }); }, 520);
    }, 230);
  }

  function setConfirm(text, opts) {
    opts = opts || {};
    $("confirm").querySelector(".confirm__label").textContent = text;
    $("confirm").classList.toggle("is-skip", Boolean(opts.skip));
    $("confirm").hidden = Boolean(opts.hidden);
  }

  function render(focus) {
    var list = prompts();
    var i = currentIndex(list);
    var p = list[i];
    var steps = visibleSteps();
    $("progress").hidden = S.mode === "welcome" || S.mode === "done";
    $("back").hidden = S.mode === "welcome" || S.mode === "done";
    $("composer").hidden = S.mode === "done";
    document.body.dataset.mode = S.mode;
    var pct = S.mode === "review" ? 100 : S.mode === "ask" ? Math.round((i / list.length) * 100) : 0;
    $("progress-fill").style.width = pct + "%";
    $("progress").setAttribute("aria-valuenow", String(pct));
    showError("");
    $("eyebrow").textContent = S.mode === "ask" ? "Etapa " + (p.stepIndex + 1) + " de " + steps.length + " · " + p.step.nav
      : S.mode === "review" ? "Revisão final" : "";

    swap(function () {
      if (window.scrollY > 0) window.scrollTo(0, 0);
      $("field").innerHTML = ""; $("options").innerHTML = ""; $("extra").innerHTML = "";
      if (S.mode === "welcome") renderWelcome();
      else if (S.mode === "ask") renderPrompt(p);
      else if (S.mode === "review") renderReview();
      else renderDone();
      if (focus !== false) focusFirst();
    });
  }

  function focusFirst() {
    var target = $("field").querySelector("input:not([type=file]), textarea") || $("options").querySelector("button") || $("confirm");
    if (S.mode === "done") target = $("ask");
    if (target && target.focus) target.focus({ preventScroll: true });
  }

  function renderWelcome() {
    $("ask").textContent = cfg.texts.welcomeTitle;
    $("sub").textContent = cfg.texts.welcomeText;
    if (S.hasDraft) {
      $("field").appendChild(el("p", { className: "composer__note" }, [svg("check", 16), "Você já começou este briefing neste aparelho."]));
      setConfirm("Continuar de onde parei");
      $("options").appendChild(el("button", { type: "button", className: "chip chip--quiet", id: "reset" }, [svg("retry", 16), S.confirmReset ? "Toque de novo para apagar e recomeçar" : "Começar do zero"]));
    } else {
      $("field").appendChild(el("p", { className: "composer__note" }, [svg("spark", 16), el("span", { className: "clip" }, ["10 etapas · cerca de 10 minutos"])]));
      setConfirm(cfg.texts.start);
    }
  }

  function renderPrompt(p) {
    var f = p.field;
    // Pergunta própria do campo (ask) vem primeiro; sem ela, o primeiro campo usa o título da etapa
    $("ask").textContent = p.option ? "Qual é o link do " + p.option.label + "?" : f.ask || (p.first ? p.step.title : f.label);
    var sub = p.option ? (p.option.handle ? "Pode ser o @ do perfil ou o link completo." : "Cole o endereço completo.")
      : p.first ? (p.step.help || "") : [f._section, f.hint].filter(Boolean).join(" · ");
    if (!p.option && isChoice(f) && !p.first) sub = sub || (isMulti(f) ? "Pode marcar mais de uma opção." : "");
    $("sub").textContent = sub;
    var optional = !p.option && !f.required;
    var input;

    if (p.option) {
      input = textInput(p.name, p.option.link || "Link", "url");
    } else if (isChoice(f)) {
      renderChoice(f);
    } else if (f.type === "links") {
      renderLinks(f);
    } else if (f.type === "upload") {
      renderUpload(f);
    } else {
      input = f.type === "textarea" ? textArea(f) : textInput(f.name, f.placeholder || "Escreva aqui", f.type === "tel" ? "tel" : f.type === "email" ? "email" : f.inputmode, f);
    }
    if (input) $("field").appendChild(input);
    updateConfirm(p, optional);
  }

  function updateConfirm(p, optional) {
    if (optional === undefined) optional = !p.option && !p.field.required;
    var label = S.editing ? "Salvar" : cfg.texts.next;
    setConfirm(optional && isEmpty(p) ? cfg.texts.skip : label, { skip: optional && isEmpty(p) });
  }

  function textInput(name, placeholder, inputmode, f) {
    var input = el("input", { className: "composer__input", id: "answer", name: name, type: inputmode === "email" ? "email" : inputmode === "tel" ? "tel" : "text",
      inputmode: inputmode, placeholder: placeholder, maxlength: (f && f.maxlength) || 300, autocomplete: (f && f.autocomplete) || "off", "aria-labelledby": "ask", "aria-describedby": "sub error" });
    input.value = S.values[name] || "";
    return input;
  }
  function textArea(f) {
    var t = el("textarea", { className: "composer__input composer__input--area", id: "answer", name: f.name, rows: 1, maxlength: f.maxlength || 2000,
      placeholder: f.placeholder || "Escreva aqui", "aria-labelledby": "ask", "aria-describedby": "sub error" });
    t.value = S.values[f.name] || "";
    setTimeout(function () { grow(t); });
    return t;
  }
  function grow(t) { t.style.height = "auto"; t.style.height = Math.min(t.scrollHeight, 180) + "px"; }

  function chosen(f) { var v = S.values[f.name]; return Array.isArray(v) ? v : v ? [v] : []; }

  /** A barra: o "Qual?" quando "Outros" está marcado; senão, o resumo do que foi escolhido */
  function renderChoiceField(f) {
    var list = chosen(f);
    $("field").innerHTML = "";
    if (f.other && list.indexOf(f.other) !== -1) {
      $("field").appendChild(textInput(f.name + "__outro", f.type === "channels" ? "Qual canal? Cole o link também" : "Qual? Escreva aqui", null, { maxlength: 200 }));
    } else {
      var shown = list.length ? list.join(" · ") : (isMulti(f) ? "Escolha as opções abaixo" : "Escolha uma opção abaixo");
      $("field").appendChild(el("p", { className: "composer__summary" + (list.length ? " is-filled" : ""), id: "answer-summary", "aria-live": "polite", text: shown }));
    }
  }

  function renderChoice(f) {
    var list = chosen(f);
    renderChoiceField(f);
    var group = el("div", { className: "chips" + (f.days ? " chips--days" : ""), role: "group", "aria-labelledby": "ask" });
    optionsOf(f).forEach(function (o) {
      var on = list.indexOf(o.label) !== -1;
      var icon = f.type === "chips" && !o._other && !o._none ? null : svg(o.icon || "spark", 16);
      // O check fica sempre reservado: marcar não muda o tamanho do chip (nem o layout)
      group.appendChild(el("button", { type: "button", className: "chip" + (on ? " is-on" : ""), "aria-pressed": String(on), "data-choice": o.label,
        "data-kind": o._other ? "other" : o._none ? "none" : null }, [icon, el("span", { text: o.label }), el("span", { className: "chip__check" }, [svg("check", 14)])]));
    });
    $("options").appendChild(group);
  }

  function renderLinks(f) {
    var input = textInput(f.name + "__novo", f.placeholder || "https://", "url", { maxlength: 300 });
    input.value = S.values[f.name + "__novo"] || "";
    $("field").appendChild(input);
    $("field").appendChild(el("button", { type: "button", className: "composer__tool", "data-add-link": "1", "aria-label": "Adicionar este link" }, [svg("plus", 16), el("span", { className: "composer__tool-label", text: "Adicionar" })]));
    var links = (S.values[f.name] || []).filter(function (x) { return String(x).trim(); });
    if (links.length) {
      $("options").appendChild(el("div", { className: "chips", role: "list", "aria-label": "Links adicionados" }, links.map(function (x, i) {
        return el("span", { className: "chip chip--item", role: "listitem" }, [svg("link", 16), el("span", { className: "chip__text", text: x }),
          el("button", { type: "button", className: "chip__remove", "data-remove-link": String(i), "aria-label": "Remover " + x }, [svg("close", 14)])]);
      })));
    }
    if (links.length >= (f.max || 5)) input.disabled = true;
  }

  function renderUpload(f) {
    var accept = cfg.uploads.accept.map(function (x) { return "." + x; }).join(",");
    var done = (S.files[f.name] || []).filter(function (x) { return x.status === "done"; }).length;
    $("field").appendChild(el("label", { className: "composer__attach", for: "file-input", tabindex: "0", "data-drop": "1" }, [
      svg("clip", 18),
      el("span", { text: done ? done + (done === 1 ? " arquivo enviado · anexar mais" : " arquivos enviados · anexar mais") : "Clique para anexar ou arraste os arquivos aqui" }),
      el("input", { type: "file", id: "file-input", className: "sr-only", multiple: true, accept: accept, "data-upload": f.name, "aria-labelledby": "ask", "aria-describedby": "sub error" })
    ]));
    if (!f.hint) $("sub").textContent = "Imagens, PDF, vídeos, apresentações e arquivos de design · até " + cfg.uploads.maxFileMB + " MB cada.";
    else $("sub").textContent = f.hint + " Até " + cfg.uploads.maxFileMB + " MB por arquivo.";
    renderFiles(f);
  }

  function renderFiles(f) {
    var box = $("options");
    if (!box) return;
    box.innerHTML = "";
    var list = S.files[f.name] || [];
    if (!list.length) return;
    box.appendChild(el("ul", { className: "files", "aria-live": "polite" }, list.map(function (x) {
      var pct = Math.round((x.progress || 0) * 100);
      var status = x.status === "done" ? "Enviado" : x.status === "error" ? (x.error || "Não enviado") : x.status === "waiting" ? "Na fila" : "Enviando… " + pct + "%";
      var bar = x.status === "done" || x.status === "error" ? null : el("span", { className: "file__bar", role: "progressbar", "aria-valuemin": "0", "aria-valuemax": "100", "aria-valuenow": String(pct), "aria-label": "Envio de " + x.name }, [el("span", {})]);
      if (bar) bar.firstChild.style.width = pct + "%";
      return el("li", { className: "file is-" + x.status }, [
        svg(x.status === "done" ? "check" : "file", 16),
        el("span", { className: "file__info" }, [el("span", { className: "file__name", text: x.name }), el("span", { className: "file__meta", text: fmtSize(x.size) + " · " + status })]),
        x.status === "error" ? el("button", { type: "button", className: "chip__remove", "data-retry": x.key, "aria-label": "Tentar enviar " + x.name + " de novo", title: "Tentar de novo" }, [svg("retry", 14)]) : null,
        el("button", { type: "button", className: "chip__remove", "data-remove-file": x.key, "aria-label": "Remover " + x.name, title: "Remover", disabled: x.status === "sending" ? true : null }, [svg("close", 14)]),
        bar
      ]);
    })));
    var p = prompts()[currentIndex(prompts())];
    if (S.mode === "ask" && p && p.field === f) {
      var label = $("field").querySelector(".composer__attach span");
      var done = list.filter(function (x) { return x.status === "done"; }).length;
      if (label) label.textContent = done ? done + (done === 1 ? " arquivo enviado · anexar mais" : " arquivos enviados · anexar mais") : "Clique para anexar ou arraste os arquivos aqui";
      updateConfirm(p);
    }
  }

  /* ---------------------------------------------------------------- */
  /* Revisão e final                                                   */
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
    $("ask").textContent = "Tudo certo? Confira e envie";
    $("sub").textContent = "Toque em uma etapa para editar. Depois, envie o briefing para a nossa equipe.";
    $("field").appendChild(el("p", { className: "composer__note" }, [svg("check", 16), visibleSteps().length + " etapas respondidas"]));
    setConfirm(cfg.texts.submit);
    var box = el("div", { className: "review" });
    visibleSteps().forEach(function (st, i) {
      var rows = [];
      st._fields.forEach(function (f) {
        if (!fieldVisible(f)) return;
        var text = display(f);
        if (!text) return;
        rows.push(el("div", { className: "review__row" }, [el("dt", { text: f.label || f.ask || st.nav }), el("dd", { text: text })]));
      });
      box.appendChild(el("section", { className: "review__card" }, [
        el("div", { className: "review__head" }, [
          el("p", { className: "review__title" }, [el("span", { className: "review__num", text: String(i + 1) }), st.nav]),
          el("button", { type: "button", className: "review__edit", "data-edit": st.id, "aria-label": "Editar " + st.nav }, [svg("edit", 14), "Editar"])
        ]),
        rows.length ? el("dl", { className: "review__list" }, rows) : el("p", { className: "review__none", text: "Nada preenchido nesta etapa." })
      ]));
    });
    $("extra").appendChild(box);
  }

  function renderDone() {
    $("ask").textContent = cfg.texts.successTitle;
    $("sub").textContent = cfg.texts.successMessage + " " + cfg.texts.successThanks;
    var b = cfg.brand;
    if (b.site) $("options").appendChild(el("a", { className: "chip chip--link", href: b.site, target: "_blank", rel: "noopener" }, [svg("out", 16), b.siteLabel || "Concluir"]));
  }

  /* ---------------------------------------------------------------- */
  /* Navegação                                                         */
  /* ---------------------------------------------------------------- */
  function go(key, mode) {
    S.mode = mode || "ask";
    if (key) S.at = key;
    render();
    saveDraft();
  }

  /** Primeira pergunta que ainda precisa de resposta (para voltar da edição) */
  function firstProblem(list) {
    for (var i = 0; i < list.length; i++) if (problem(list[i])) return list[i];
    return null;
  }

  function confirm() {
    if (S.sending) return;
    if (S.mode === "welcome") {
      if (S.hasDraft) {
        var d = readDraft();
        var list0 = prompts();
        if (d && d.review && !firstProblem(list0)) { go(null, "review"); return; }
        go(S.at || list0[0].key);
      } else go(prompts()[0].key);
      return;
    }
    if (S.mode === "review") { submit(); return; }
    var list = prompts();
    var i = currentIndex(list);
    var p = list[i];
    // Links: o que estiver digitado entra na lista antes de seguir
    if (p.field.type === "links" && !p.option && String(S.values[p.field.name + "__novo"] || "").trim()) {
      if (!addLink(p.field)) return;
    }
    var msg = problem(p);
    if (msg) { showError(msg); return; }
    list = prompts();          // marcar um serviço ou um canal pode criar perguntas novas
    i = currentIndex(list);
    if (S.editing) {
      var pending = firstProblem(list);
      if (pending && pending.key !== p.key) { go(pending.key); return; }
      if (!pending) { S.editing = false; go(null, "review"); return; }
    }
    if (i < list.length - 1) go(list[i + 1].key);
    else {
      var missing = firstProblem(list);
      if (missing) { go(missing.key); showError(problem(missing)); return; }
      go(null, "review");
    }
  }

  function back() {
    if (S.sending) return;
    var list = prompts();
    if (S.mode === "review") { go(list[list.length - 1].key); return; }
    if (S.mode !== "ask") return;
    var i = currentIndex(list);
    if (i === 0) { S.hasDraft = true; go(null, "welcome"); return; }
    go(list[i - 1].key);
  }

  /* ---------------------------------------------------------------- */
  /* Respostas                                                         */
  /* ---------------------------------------------------------------- */
  function toggleChoice(f, label, kind) {
    var multi = isMulti(f);
    if (multi) {
      var list = (S.values[f.name] || []).slice();
      var idx = list.indexOf(label);
      if (idx === -1) list.push(label); else list.splice(idx, 1);
      // "Ainda não estamos em nenhum" desmarca os demais (e vice-versa)
      if (kind === "none" && idx === -1) list = [label];
      else if (f.none && idx === -1) list = list.filter(function (x) { return x !== f.none; });
      S.values[f.name] = list;
    } else {
      S.values[f.name] = S.values[f.name] === label ? "" : label;
    }
    saveDraft();
    // Só o estado dos chips e a barra mudam: nada sai do lugar
    var p = prompts()[currentIndex(prompts())];
    var list = chosen(f);
    $("options").querySelectorAll("[data-choice]").forEach(function (b) {
      var on = list.indexOf(b.dataset.choice) !== -1;
      var was = b.classList.contains("is-on");
      b.classList.toggle("is-on", on);
      b.setAttribute("aria-pressed", String(on));
      if (on && !was && !reduceMotion) { b.classList.remove("pop"); void b.offsetWidth; b.classList.add("pop"); }
    });
    renderChoiceField(f);
    updateConfirm(p);
    showError("");
    var opened = kind === "other" && list.indexOf(label) !== -1;
    var focusTarget = opened ? $("answer") : $("options").querySelector('[data-choice="' + CSS.escape(label) + '"]');
    if (focusTarget) focusTarget.focus({ preventScroll: true });
    $("eyebrow").textContent = "Etapa " + (p.stepIndex + 1) + " de " + visibleSteps().length + " · " + p.step.nav;
  }

  function addLink(f) {
    var raw = String(S.values[f.name + "__novo"] || "").trim();
    if (!raw) return true;
    if (!validLink(raw, true)) { showError("Confira o link: use o endereço completo (ex.: site.com.br) ou o @ do perfil."); return false; }
    var list = (S.values[f.name] || []).filter(function (x) { return String(x).trim(); });
    if (list.length >= (f.max || 5)) { showError("Até " + (f.max || 5) + " links aqui."); return false; }
    if (list.indexOf(raw) === -1) list.push(raw);
    S.values[f.name] = list;
    S.values[f.name + "__novo"] = "";
    saveDraft();
    return true;
  }
  function refreshLinks(f) {
    var p = prompts()[currentIndex(prompts())];
    $("field").innerHTML = ""; $("options").innerHTML = "";
    renderLinks(f);
    updateConfirm(p);
    var input = $("answer");
    if (input && !input.disabled) input.focus({ preventScroll: true });
  }

  /* ---------------------------------------------------------------- */
  /* Anexos                                                            */
  /* ---------------------------------------------------------------- */
  function totalFiles() { return Object.keys(S.files).reduce(function (t, k) { return t + S.files[k].length; }, 0); }

  function addFiles(f, fileList) {
    var errors = [];
    var list = S.files[f.name] = S.files[f.name] || [];
    Array.prototype.forEach.call(fileList, function (file) {
      var ext = (file.name.split(".").pop() || "").toLowerCase();
      if (cfg.uploads.accept.indexOf(ext) === -1) { errors.push(file.name + ": tipo de arquivo não aceito"); return; }
      if (file.size > cfg.uploads.maxFileMB * 1048576) { errors.push(file.name + ": acima de " + cfg.uploads.maxFileMB + " MB (envie por link na pergunta seguinte)"); return; }
      if (!file.size) { errors.push(file.name + ": arquivo vazio"); return; }
      if (totalFiles() >= cfg.uploads.maxFiles) { errors.push(file.name + ": limite de " + cfg.uploads.maxFiles + " arquivos"); return; }
      if (list.some(function (x) { return x.name === file.name && x.size === file.size && x.status !== "error"; })) return;
      list.push({ key: uid(), name: file.name, size: file.size, status: "waiting", progress: 0, file: file });
    });
    renderFiles(f);
    showError(errors.join(" · "));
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
    var redraw = function () {
      if (!isShowing(field)) return;
      renderFiles(field);
      // Terminou de subir: o aviso de "aguarde" sai sozinho
      if (!$("error").hidden && !problem(prompts()[currentIndex(prompts())])) showError("");
    };
    redraw();
    uploadFile(job, redraw)
      .then(function (res) {
        job.status = "done"; job.progress = 1; job.id = res.id; job.url = res.url; delete job.file;
        saveDraft();
      }, function (err) {
        job.status = "error"; job.error = err.message || "Não enviado";
      })
      .then(function () { uploading = false; redraw(); pump(); });
  }
  function isShowing(f) {
    if (S.mode !== "ask") return false;
    var p = prompts()[currentIndex(prompts())];
    return p && p.field === f && !p.option;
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
          throw new Error(/payload/.test(msg) ? "O envio de arquivos ainda não foi ativado. Use a pergunta de links." : msg ? "Não enviado: " + msg : "Não enviado");
        }
        index += 1;
        job.progress = index / total; onProgress();
        if (index < total) return sendPart(1);
        if (!res.done) throw new Error("Não enviado");
        return res;
      }, function (err) {
        if (tries > 0 && !/ativado|aceito|MB|configurado/.test(err.message)) return sendPart(tries - 1);
        throw err.name === "AbortError" || err instanceof TypeError ? new Error("Falha de conexão") : err;
      });
    }
    return sendPart(1);
  }

  /* ---------------------------------------------------------------- */
  /* Envio                                                             */
  /* ---------------------------------------------------------------- */
  function formatForSheet(f) {
    if (f.type === "upload") {
      return (S.files[f.name] || []).filter(function (x) { return x.status === "done"; }).map(function (x) { return x.name + " (" + fmtSize(x.size) + "): " + x.url; }).join("\n");
    }
    var text = display(f);
    if ((f.type === "cards" || f.type === "chips") && !f.days) return text.split(" · ").join("; ");
    return text;
  }

  function buildPayload() {
    var p = new URLSearchParams();
    var names = [];
    cfg.steps.forEach(function (st) {
      st._fields.forEach(function (f) {
        names.push(f.name);
        p.append(f.name, allowed(st.when) && fieldVisible(f) ? formatForSheet(f) : "");
      });
    });
    p.append("_form", "briefing");
    p.append("_id", S.sid);
    p.append("_session", S.session);
    p.append("_hp", $("composer").elements._hp.value || "");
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
    var missing = firstProblem(prompts());
    if (missing) { go(missing.key); setTimeout(function () { showError(problem(missing)); }, 160); return; }
    if (!cfg.endpoint) { showError("Configuração pendente: defina a URL do Google Apps Script em config.js (endpoint)."); return; }
    if (navigator.onLine === false) { showError(cfg.texts.errorMessage); return; }
    S.sending = true;
    var btn = $("confirm");
    btn.disabled = true;
    $("back").disabled = true;
    btn.classList.add("is-loading");
    setConfirm(cfg.texts.submitting);
    postForm(buildPayload(), 2).then(function () {
      S.sending = false;
      clearTimeout(saveTimer);
      clearDraft();
      S.mode = "done";
      $("save-state").textContent = "";
      btn.disabled = false; $("back").disabled = false; btn.classList.remove("is-loading");
      render();
    }, function () {
      S.sending = false;
      btn.disabled = false;
      $("back").disabled = false;
      btn.classList.remove("is-loading");
      setConfirm(cfg.texts.submit);
      showError(cfg.texts.errorMessage);
    });
  }

  /* ---------------------------------------------------------------- */
  /* Eventos                                                           */
  /* ---------------------------------------------------------------- */
  function currentPrompt() { return S.mode === "ask" ? prompts()[currentIndex(prompts())] : null; }

  function wire() {
    $("composer").addEventListener("submit", function (e) { e.preventDefault(); confirm(); });
    $("back").addEventListener("click", back);

    // Enter confirma; Shift+Enter quebra linha nas respostas longas
    $("composer").addEventListener("keydown", function (e) {
      if (e.key === "Enter" && e.target.tagName === "TEXTAREA" && !e.shiftKey && !e.isComposing) { e.preventDefault(); confirm(); }
      if (e.key === "Enter" && e.target.dataset && e.target.dataset.drop) { e.preventDefault(); $("file-input").click(); }
    });

    $("composer").addEventListener("input", function (e) {
      var t = e.target;
      if (t.type === "file" || t.name === "_hp") return;
      var p = currentPrompt();
      if (!p) return;
      if (p.field.type === "tel" && !p.option) {
        var at = t.value.length;
        t.value = maskPhone(t.value);
        if (at === t.value.length) t.setSelectionRange(at, at);
      }
      if (t.tagName === "TEXTAREA") grow(t);
      S.values[t.name] = t.value;
      if (!$("error").hidden && !problem(p)) showError("");
      updateConfirm(p);
      saveDraft();
    });
    $("composer").addEventListener("change", function (e) {
      if (e.target.dataset.upload) { addFiles(fieldIndex[e.target.dataset.upload], e.target.files); e.target.value = ""; }
    });

    document.addEventListener("click", function (e) {
      var t = e.target.closest("button");
      if (!t || S.sending) return;
      var p = currentPrompt();
      if (t.id === "reset") {
        if (!S.confirmReset) { S.confirmReset = true; t.lastChild.textContent = "Toque de novo para apagar e recomeçar"; return; }
        clearDraft();
        S.values = prefill({}); S.files = {}; S.session = uid(); S.sid = uid(); S.at = null; S.hasDraft = false; S.confirmReset = false;
        go(prompts()[0].key);
      } else if (t.dataset.choice !== undefined && p && isChoice(p.field)) {
        toggleChoice(p.field, t.dataset.choice, t.dataset.kind);
      } else if (t.dataset.addLink && p) {
        if (addLink(p.field)) refreshLinks(p.field);
      } else if (t.dataset.removeLink !== undefined && p) {
        var list = (S.values[p.field.name] || []).filter(function (x) { return String(x).trim(); });
        list.splice(Number(t.dataset.removeLink), 1);
        S.values[p.field.name] = list;
        saveDraft();
        refreshLinks(p.field);
      } else if (t.dataset.removeFile && p) {
        var files = S.files[p.field.name] || [];
        var item = files.filter(function (x) { return x.key === t.dataset.removeFile; })[0];
        S.files[p.field.name] = files.filter(function (x) { return x.key !== t.dataset.removeFile; });
        if (item && item.id) postJSON({ action: "discard", session: S.session, fileId: item.id }, 20000).catch(function () {});
        renderFiles(p.field);
        showError("");
        saveDraft();
      } else if (t.dataset.retry && p) {
        var job = (S.files[p.field.name] || []).filter(function (x) { return x.key === t.dataset.retry; })[0];
        if (job && job.file) { job.status = "waiting"; job.progress = 0; job.error = ""; renderFiles(p.field); pump(); }
      } else if (t.dataset.edit) {
        var first = prompts().filter(function (x) { return x.step.id === t.dataset.edit; })[0];
        if (first) { S.editing = true; go(first.key); }
      }
    });

    // Arrastar arquivos para qualquer lugar da tela, na pergunta de anexos
    ["dragenter", "dragover"].forEach(function (ev) {
      document.addEventListener(ev, function (e) {
        var p = currentPrompt();
        if (p && p.field.type === "upload" && !p.option) { e.preventDefault(); document.body.classList.add("is-dragging"); }
      });
    });
    ["dragleave", "drop"].forEach(function (ev) {
      document.addEventListener(ev, function (e) {
        if (ev === "dragleave" && e.relatedTarget) return;
        document.body.classList.remove("is-dragging");
        var p = currentPrompt();
        if (ev === "drop" && p && p.field.type === "upload" && !p.option) {
          e.preventDefault();
          if (e.dataTransfer && e.dataTransfer.files.length) addFiles(p.field, e.dataTransfer.files);
        }
      });
    });

    // Sair com arquivos ainda enviando: avisa
    window.addEventListener("beforeunload", function (e) {
      if (uploading || S.sending) { e.preventDefault(); e.returnValue = ""; }
    });
  }

  // Link enviado pela agência pode trazer o nome da empresa: ?empresa=Padaria%20Central
  function prefill(values) {
    try {
      var empresa = (new URLSearchParams(location.search).get("empresa") || "").trim().slice(0, 120);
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
    document.querySelectorAll(".js-logo").forEach(function (img) { img.src = b.logo; });
    $("back").append(svg("back", 16), el("span", { text: t.back }));
    $("progress").setAttribute("role", "progressbar");
    $("progress").setAttribute("aria-label", "Andamento do briefing");
    $("progress").setAttribute("aria-valuemin", "0");
    $("progress").setAttribute("aria-valuemax", "100");

    var draft = readDraft();
    if (draft) {
      S.values = draft.values || {};
      S.files = draft.files || {};
      S.session = draft.session || S.session;
      S.sid = draft.sid || S.sid;
      S.at = draft.at || null;
      S.hasDraft = true;
    }
    S.values = prefill(S.values);
    wire();
    S.mode = "welcome";
    render(false);
  }

  init();
})();
