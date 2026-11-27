/* Google Apps Script de mentira (SÓ PARA TESTE): carrega o apps-script/Code.gs
   de verdade numa sandbox com planilha, Drive, propriedades e utilitários
   imitados em memória. Assim os testes exercitam a lógica real do script. */

import { readFileSync } from "node:fs";
import vm from "node:vm";
import { randomUUID } from "node:crypto";

const CODE = readFileSync(new URL("../apps-script/Code.gs", import.meta.url), "utf8");

export function createGas() {
  const sheets = new Map();
  const folders = new Map();
  const files = new Map();
  const props = new Map();
  const mails = [];

  const iter = (list) => { let i = 0; return { hasNext: () => i < list.length, next: () => list[i++] }; };

  function makeSheet(name) {
    const rows = [];   // rows[0] = cabeçalho
    const width = () => rows.reduce((m, r) => Math.max(m, r.length), 0);
    const sheet = {
      name, rows,
      setFrozenRows() {},
      getLastColumn: () => width(),
      getLastRow: () => rows.length,
      appendRow(row) { rows.push(row.slice()); },
      getRange(r, c, nr = 1, nc = 1) {
        return {
          getValues() { const out = []; for (let i = 0; i < nr; i++) { const row = rows[r - 1 + i] || []; out.push(Array.from({ length: nc }, (_, j) => row[c - 1 + j] ?? "")); } return out; },
          setValues(values) { values.forEach((v, i) => { rows[r - 1 + i] = rows[r - 1 + i] || []; v.forEach((x, j) => { rows[r - 1 + i][c - 1 + j] = x; }); }); return this; },
          setFontWeight() { return this; },
          createTextFinder(text) {
            let whole = false;
            const finder = {
              matchEntireCell(v) { whole = v; return finder; },
              findNext() {
                for (let i = 0; i < nr; i++) { const v = String((rows[r - 1 + i] || [])[c - 1] ?? ""); if (whole ? v === text : v.includes(text)) return { row: r + i }; }
                return null;
              }
            };
            return finder;
          }
        };
      }
    };
    return sheet;
  }

  function makeFile(name, bytes, mime, parent) {
    const id = "file" + randomUUID().replace(/-/g, "").slice(0, 20);
    const file = {
      id, name, bytes, mime, parent, trashed: false,
      getId: () => id, getName: () => file.name, getUrl: () => `https://drive.google.com/file/d/${id}/view`,
      getBlob: () => ({ getDataAsString: () => Buffer.from(file.bytes).toString("utf8") }),
      setTrashed(v) { file.trashed = v; },
      getParents: () => iter([folders.get(file.parent)])
    };
    files.set(id, file);
    return file;
  }

  function makeFolder(name, parentId = null) {
    const id = "fold" + randomUUID().replace(/-/g, "").slice(0, 20);
    const folder = {
      id, name, parentId, description: "",
      getId: () => id, getUrl: () => `https://drive.google.com/drive/folders/${id}`, getName: () => folder.name,
      setName(n) { folder.name = n; return folder; },
      setDescription(d) { folder.description = d; return folder; },
      createFolder: (n) => makeFolder(n, id),
      createFile(a, content, mime) {
        if (typeof a === "string") return makeFile(a, Buffer.from(String(content), "utf8"), mime, id);
        return makeFile(a.name, a.bytes, a.mime, id);
      },
      getFilesByName: (n) => iter([...files.values()].filter((f) => f.parent === id && f.name === n && !f.trashed))
    };
    folders.set(id, folder);
    return folder;
  }

  const sandbox = {
    console: { error() {}, log() {} },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
    SpreadsheetApp: {
      getActiveSpreadsheet: () => ({
        getSheetByName: (n) => sheets.get(n) || null,
        insertSheet: (n) => { const s = makeSheet(n); sheets.set(n, s); return s; },
        getUrl: () => "https://docs.google.com/spreadsheets/d/teste"
      })
    },
    DriveApp: {
      createFolder: (n) => makeFolder(n),
      getFolderById: (id) => { const f = folders.get(id); if (!f) throw new Error("não existe"); return f; },
      getFileById: (id) => { const f = files.get(id); if (!f) throw new Error("não existe"); return f; }
    },
    PropertiesService: { getScriptProperties: () => ({ getProperty: (k) => props.get(k) ?? null, setProperty: (k, v) => props.set(k, String(v)) }) },
    Utilities: {
      base64Decode: (s) => Array.from(Buffer.from(s, "base64")),
      newBlob: (bytes, mime, name) => ({ bytes: Buffer.from(bytes), mime, name }),
      formatDate: (d) => d.toISOString().slice(0, 10)
    },
    Session: { getScriptTimeZone: () => "America/Sao_Paulo" },
    MimeType: { PLAIN_TEXT: "text/plain" },
    ContentService: { MimeType: { JSON: "json" }, createTextOutput: (s) => ({ content: s, setMimeType() { return this; } }) },
    MailApp: { sendEmail: (m) => mails.push(m) }
  };
  vm.createContext(sandbox);
  vm.runInContext(CODE, sandbox, { filename: "Code.gs" });

  /** Pedido HTTP → evento do Apps Script → resposta (objeto) */
  function post({ contentType = "", body = "" }) {
    const e = { postData: { contents: body, type: contentType.split(";")[0].trim() }, parameter: {} };
    if (contentType.startsWith("application/x-www-form-urlencoded")) {
      for (const [k, v] of new URLSearchParams(body)) e.parameter[k] = v;
    }
    return JSON.parse(sandbox.doPost(e).content);
  }

  return {
    post,
    get: () => JSON.parse(sandbox.doGet().content),
    sheet: (n = "Briefings") => sheets.get(n),
    rows(n = "Briefings") {
      const s = sheets.get(n);
      if (!s) return [];
      const [head, ...rest] = s.rows;
      return rest.map((r) => Object.fromEntries(head.map((h, i) => [h, r[i] ?? ""])));
    },
    folders, files, props, mails
  };
}
