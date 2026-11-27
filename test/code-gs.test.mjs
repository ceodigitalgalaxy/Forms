/* Testa o apps-script/Code.gs de verdade (numa sandbox): respostas na aba
   Briefings, envio repetido sem duplicar, anexos no Drive (uma parte e várias),
   recusas e a remoção de anexos. Rode: node test/code-gs.test.mjs */

import assert from "node:assert/strict";
import { createGas } from "./gas-mock.mjs";

let n = 0;
const check = (label, fn) => { fn(); n += 1; console.log(`✔ ${label}`); };
const SESSION = "11111111-2222-4333-8444-555555555555";
const form = (obj) => ({ contentType: "application/x-www-form-urlencoded;charset=UTF-8", body: new URLSearchParams(obj).toString() });
const json = (obj) => ({ contentType: "text/plain;charset=utf-8", body: JSON.stringify(obj) });

const gas = createGas();

check("doGet avisa que está no ar e aceita anexos", () => {
  assert.deepEqual(gas.get(), { ok: true, status: "online", uploads: true });
});

check("Anexo pequeno (uma parte) vai para a pasta do preenchimento", () => {
  const data = Buffer.from("logo de teste").toString("base64");
  const res = gas.post(json({ action: "upload", session: SESSION, uploadId: "aaaaaaaa-bbbb-4ccc-8ddd-000000000001", name: "logo.png", mime: "image/png", index: 0, total: 1, data }));
  assert.equal(res.ok, true);
  assert.equal(res.done, true);
  assert.equal(res.name, "logo.png");
  assert.equal(res.size, 13);
  const file = gas.files.get(res.id);
  assert.equal(Buffer.from(file.bytes).toString(), "logo de teste");
  assert.match(gas.folders.get(file.parent).name, /^_rascunho /);
});

check("Anexo grande chega em partes e é montado na última (partes apagadas)", () => {
  const raw = Buffer.alloc(9 * 1024 * 1024 + 7, 7);
  raw.write("INICIO", 0); raw.write("FIM", raw.length - 3);
  const CH = 3 * 1024 * 1024;
  const total = Math.ceil(raw.length / CH);
  let last;
  for (let i = 0; i < total; i++) {
    last = gas.post(json({ action: "upload", session: SESSION, uploadId: "aaaaaaaa-bbbb-4ccc-8ddd-000000000002", name: "manual.pdf", mime: "application/pdf", index: i, total, data: raw.subarray(i * CH, (i + 1) * CH).toString("base64") }));
    assert.equal(last.ok, true, `parte ${i}`);
    assert.equal(last.done, i === total - 1);
  }
  const file = gas.files.get(last.id);
  assert.equal(file.bytes.length, raw.length);
  assert.ok(Buffer.from(file.bytes).equals(raw), "arquivo igual ao original");
  assert.equal([...gas.files.values()].filter((f) => f.name.startsWith(".parte-") && !f.trashed).length, 0, "partes apagadas");
});

check("Recusa extensão fora da lista, parte inválida e sessão sem formato", () => {
  assert.match(gas.post(json({ action: "upload", session: SESSION, uploadId: "aaaaaaaa-bbbb-4ccc-8ddd-000000000003", name: "virus.exe", index: 0, total: 1, data: "QUJD" })).error, /não aceito/);
  assert.match(gas.post(json({ action: "upload", session: SESSION, uploadId: "aaaaaaaa-bbbb-4ccc-8ddd-000000000003", name: "a.png", index: 0, total: 1, data: "<script>" })).error, /inválida/);
  assert.match(gas.post(json({ action: "upload", session: "../x", uploadId: "aaaaaaaa-bbbb-4ccc-8ddd-000000000003", name: "a.png", index: 0, total: 1, data: "QUJD" })).error, /inválido/);
  assert.match(gas.post(json({ action: "apagar-tudo" })).error, /inválida/);
});

check("Nome de arquivo é limpo (sem barras nem caminho)", () => {
  const res = gas.post(json({ action: "upload", session: SESSION, uploadId: "aaaaaaaa-bbbb-4ccc-8ddd-000000000004", name: "../../etc/pass:wd.png", mime: "image/png", index: 0, total: 1, data: "QUJD" }));
  assert.equal(res.ok, true);
  assert.equal(res.name, "_.._etc_pass_wd.png");
});

check("Remover anexo: só arquivos da própria pasta", () => {
  const mine = gas.post(json({ action: "upload", session: SESSION, uploadId: "aaaaaaaa-bbbb-4ccc-8ddd-000000000005", name: "x.png", index: 0, total: 1, data: "QUJD" }));
  const OTHER = "99999999-2222-4333-8444-555555555555";
  const theirs = gas.post(json({ action: "upload", session: OTHER, uploadId: "aaaaaaaa-bbbb-4ccc-8ddd-000000000006", name: "y.png", index: 0, total: 1, data: "QUJD" }));
  assert.equal(gas.post(json({ action: "discard", session: SESSION, fileId: theirs.id })).ok, true);
  assert.equal(gas.files.get(theirs.id).trashed, false, "arquivo de outro preenchimento continua");
  gas.post(json({ action: "discard", session: SESSION, fileId: mine.id }));
  assert.equal(gas.files.get(mine.id).trashed, true);
});

check("Briefing vai para a aba Briefings, com a pasta renomeada para a empresa", () => {
  const res = gas.post(form({ _form: "briefing", _id: "bbbbbbbb-cccc-4ddd-8eee-000000000001", _session: SESSION, _fields: "servicos,empresa,objetivos", servicos: "Gestão de redes sociais; Gestão de tráfego pago", empresa: "Padaria Central", objetivos: "=HYPERLINK(\"x\")" }));
  assert.equal(res.ok, true);
  const [row] = gas.rows();
  assert.equal(row.empresa, "Padaria Central");
  assert.equal(row.id_envio, "bbbbbbbb-cccc-4ddd-8eee-000000000001");
  assert.match(row.pasta_anexos, /drive\.google\.com\/drive\/folders/);
  assert.equal(row.objetivos, "'=HYPERLINK(\"x\")", "fórmula neutralizada");
  const folder = [...gas.folders.values()].find((f) => row.pasta_anexos.includes(f.id));
  assert.match(folder.name, /^Padaria Central · \d{4}-\d{2}-\d{2}$/);
});

check("Envio repetido (mesmo id) não duplica a linha", () => {
  const res = gas.post(form({ _form: "briefing", _id: "bbbbbbbb-cccc-4ddd-8eee-000000000001", _session: SESSION, _fields: "empresa", empresa: "Padaria Central" }));
  assert.deepEqual(res, { ok: true, duplicate: true });
  assert.equal(gas.rows().length, 1);
});

check("Sem identificação ou sem campos: recusado; robô (honeypot): descartado sem gravar", () => {
  assert.equal(gas.post(form({ _fields: "empresa", empresa: "X" })).ok, false);
  assert.equal(gas.post(form({ _id: "bbbbbbbb-cccc-4ddd-8eee-000000000009" })).ok, false);
  assert.equal(gas.post(form({ _hp: "spam", _id: "bbbbbbbb-cccc-4ddd-8eee-000000000010", _fields: "empresa", empresa: "Spam" })).ok, true);
  assert.equal(gas.rows().length, 1);
});

check("Pergunta nova vira coluna nova no fim, sem bagunçar as antigas", () => {
  gas.post(form({ _form: "briefing", _id: "bbbbbbbb-cccc-4ddd-8eee-000000000002", _session: "22222222-2222-4333-8444-555555555555", _fields: "empresa,nova_pergunta", empresa: "Estúdio", nova_pergunta: "sim" }));
  const head = gas.sheet().rows[0];
  assert.deepEqual(head.slice(0, 6), ["data_hora", "id_envio", "pasta_anexos", "servicos", "empresa", "objetivos"]);
  assert.equal(head.at(-1), "nova_pergunta");
  assert.equal(gas.rows()[1].pasta_anexos, "", "sem anexos: sem pasta");
});

console.log(`\n${n} verificações ok`);
