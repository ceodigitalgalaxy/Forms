/* Teste de ponta a ponta: o briefing preenchido como um cliente, do começo ao fim.
   O Apps Script de verdade (apps-script/Code.gs) roda na sandbox de test/gas-mock.mjs
   e responde no lugar do Google. Cobre: uma pergunta por vez na mesma tela (a barra
   de resposta não sai do lugar), Confirmar/Pular, validações, perguntas que entram
   pelos serviços marcados, link de cada canal, anexos em partes com andamento,
   remover anexo, links, revisão com "Editar", envio sem duplicar, tela final,
   rascunho, falha de envio, script antigo sem anexos, teclado, celular e tablet.
   Rode: PLAYWRIGHT=/caminho/playwright/index.mjs node test/briefing-e2e.mjs */

import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { createGas } from "./gas-mock.mjs";

const { chromium, devices } = await import(process.env.PLAYWRIGHT || "playwright");
const ROOT = fileURLToPath(new URL("..", import.meta.url));
const PORT = 5781;
const ORIGIN = `http://localhost:${PORT}`;
const SHOTS = process.env.SHOTS || "";
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".png": "image/png" };

const server = createServer(async (req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, ORIGIN).pathname)).replace(/^(\.\.[/\\])+/, "");
  const file = join(ROOT, path.endsWith("/") ? path + "index.html" : path);
  try { const body = await readFile(file); res.writeHead(200, { "content-type": TYPES[extname(file)] || "application/octet-stream" }); res.end(body); }
  catch { res.writeHead(404); res.end("não encontrado"); }
});
await new Promise((r) => server.listen(PORT, "127.0.0.1", r));

let gas = createGas();
let mode = "ok";          // ok | fail | old (script antigo, sem anexos)
const results = [];
const consoleErrors = [];
const step = async (label, fn) => {
  try { await fn(); results.push(`✔ ${label}`); }
  catch (error) { results.push(`✘ ${label}: ${error.message.split("\n").slice(0, 3).join(" | ")}`); process.exitCode = 1; }
  console.log(results.at(-1));
};
const browser = await chromium.launch();
async function newPage(options = { viewport: { width: 1366, height: 900 } }, name = "pc", path = "/") {
  const context = await browser.newContext(options);
  await context.route("https://fonts.googleapis.com/**", (r) => r.abort());
  await context.route("https://fonts.gstatic.com/**", (r) => r.abort());
  await context.route("https://script.google.com/**", async (route) => {
    const req = route.request();
    const cors = { "access-control-allow-origin": "*", "content-type": "application/json" };
    if (req.method() === "GET") return route.fulfill({ status: 200, headers: cors, body: JSON.stringify(gas.get()) });
    if (mode === "fail") return route.fulfill({ status: 500, headers: cors, body: "erro" });
    const contentType = (await req.allHeaders())["content-type"] || "";
    if (mode === "old" && contentType.startsWith("text/plain")) return route.fulfill({ status: 200, headers: cors, body: JSON.stringify({ ok: false, error: "payload inválido" }) });
    await new Promise((r) => setTimeout(r, 60));   // a rede de verdade não é instantânea
    return route.fulfill({ status: 200, headers: cors, body: JSON.stringify(gas.post({ contentType, body: req.postData() || "" })) });
  });
  const p = await context.newPage();
  p.setDefaultTimeout(10000);
  p.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource|ERR_FAILED/.test(m.text())) consoleErrors.push(`${name}: ${m.text()}`); });
  p.on("pageerror", (e) => consoleErrors.push(`${name}: ${e.message}`));
  await p.goto(ORIGIN + path);
  return p;
}
const chip = (p, text) => p.locator(`#options button.chip:has(span:text-is("${text}"))`);
const ok = (p) => p.click("#confirm");
const askIs = (p, re) => p.waitForFunction((src) => new RegExp(src).test(document.getElementById("ask").textContent) && !document.querySelector(".is-out"), re.source);
const errorText = (p) => p.textContent("#error");
const confirmLabel = (p) => p.textContent("#confirm .confirm__label");
const answer = async (p, re, value) => { await askIs(p, re); await p.fill("#answer", value); await ok(p); };
const skip = async (p, re) => { await askIs(p, re); assert.equal(await confirmLabel(p), "Pular", `opcional: ${re}`); await ok(p); };
const pick = async (p, re, ...labels) => { await askIs(p, re); for (const l of labels) await chip(p, l).click(); await ok(p); };
const composerY = (p) => p.evaluate(() => Math.round(document.getElementById("composer").getBoundingClientRect().top));
const shot = async (p, name, full = false) => { if (SHOTS) await p.screenshot({ path: `${SHOTS}/${name}.png`, fullPage: full }); };
const noSideScroll = (p) => p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const png = (name, size) => ({ name, mimeType: "image/png", buffer: Buffer.alloc(size, 1) });

const page = await newPage();

await step("Abertura no estilo da referência: ícone, pergunta, barra com Começar", async () => {
  assert.match(await page.textContent("#ask"), /Olá! Vamos começar\?/);
  assert.equal(await confirmLabel(page), "Começar");
  assert.equal(await page.isVisible("#back"), false);
  await shot(page, "01-abertura");
  await ok(page);
  await askIs(page, /serviços você contratou/);
  assert.match(await page.textContent("#eyebrow"), /Etapa 1 de 9/, "sem serviços marcados: 9 etapas");
});

await step("Serviços: obrigatório; chips múltiplos; \"Outros\" troca a barra pelo campo \"Qual?\"; etapa de rotina entra", async () => {
  await ok(page);
  assert.match(await errorText(page), /pelo menos uma/);
  await chip(page, "Gestão de redes sociais").click();
  await chip(page, "Gestão de tráfego pago").click();
  assert.match(await page.textContent("#answer-summary"), /Gestão de redes sociais · Gestão de tráfego pago/);
  assert.match(await page.textContent("#eyebrow"), /Etapa 1 de 10/, "redes sociais: a rotina de conteúdo entra");
  await chip(page, "Outros").click();
  assert.equal(await page.evaluate(() => document.activeElement?.id), "answer", "cursor vai para o \"Qual?\"");
  await ok(page);
  assert.match(await errorText(page), /Outros/);
  await page.fill("#answer", "Gestão do WhatsApp Business");
  await shot(page, "02-servicos");
  const y1 = await composerY(page);
  await ok(page);
  await askIs(page, /objetivos/);
  assert.ok(Math.abs((await composerY(page)) - y1) <= 2, "a barra de resposta fica no mesmo lugar");
});

await step("Objetivos, complemento opcional (Pular ↔ Confirmar) e as perguntas de tráfego", async () => {
  await pick(page, /objetivos da sua empresa/, "Atrair novos clientes", "Aumentar as vendas");
  await askIs(page, /complementar/);
  assert.equal(await confirmLabel(page), "Pular");
  await page.fill("#answer", "Dobrar as vendas de bolos");
  assert.equal(await confirmLabel(page), "Confirmar");
  await ok(page);
  await askIs(page, /região/);
  await ok(page);
  assert.match(await errorText(page), /obrigatória/);
  await page.fill("#answer", "Campinas e região");
  await ok(page);
  await pick(page, /objetivo prioritário das campanhas/, "Mensagens no WhatsApp");
  await pick(page, /investir por mês/, "R$ 500 a R$ 1.500");
  await answer(page, /Para onde as campanhas/, "wa.me/5519999999999");
  await answer(page, /priorizar/, "Bolo de pote e cestas de Natal; unidade do centro.");
  await skip(page, /diferenciais/);
});

await step("Canais: um link por canal marcado, @ aceito no Instagram, link inválido recusado, sem perguntas de site", async () => {
  await pick(page, /canais digitais/, "Instagram", "Site próprio");
  await askIs(page, /link do Instagram/);
  await ok(page);
  assert.match(await errorText(page), /@ do Instagram/);
  await page.fill("#answer", "@padariacentral");
  await ok(page);
  await askIs(page, /link do Site próprio/);
  await page.fill("#answer", "isso não é link");
  await ok(page);
  assert.match(await errorText(page), /não parece válido/);
  await page.fill("#answer", "padariacentral.com.br");
  await ok(page);
  await askIs(page, /identidade visual definida/);
});

await step("Anexos: vários arquivos com andamento, arquivo grande em partes, tipo recusado, remover", async () => {
  await chip(page, "Temos parcialmente").click();
  await ok(page);
  await askIs(page, /Anexe os materiais/);
  assert.equal(await confirmLabel(page), "Pular");
  await page.setInputFiles("#file-input", [png("logo.png", 2048), { name: "manual.pdf", mimeType: "application/pdf", buffer: Buffer.alloc(7 * 1024 * 1024, 2) }, { name: "programa.exe", mimeType: "application/octet-stream", buffer: Buffer.alloc(10, 1) }]);
  assert.match(await errorText(page), /programa\.exe: tipo de arquivo não aceito/);
  await page.waitForSelector('.file:has-text("manual.pdf") .file__bar');
  await ok(page);
  assert.match(await errorText(page), /Aguarde/, "não avança com arquivo enviando");
  await page.waitForFunction(() => document.querySelectorAll(".file.is-done").length === 2, null, { timeout: 30000 });
  assert.equal([...gas.files.values()].find((f) => f.name === "manual.pdf").bytes.length, 7 * 1024 * 1024, "montado inteiro no Drive (3 partes)");
  assert.match(await page.textContent(".composer__attach"), /2 arquivos enviados/);
  assert.equal(await page.isVisible("#error"), false, "o aviso de aguardar some quando termina");
  await shot(page, "03-anexos");
  await page.click('.file:has-text("logo.png") [data-remove-file]');
  await page.waitForFunction(() => !document.getElementById("options").textContent.includes("logo.png"));
  await new Promise((r) => setTimeout(r, 300));
  assert.equal([...gas.files.values()].find((f) => f.name === "logo.png").trashed, true, "removido também do Drive");
  await ok(page);
});

await step("Links: adicionar, remover e o que estiver digitado entra ao confirmar", async () => {
  await askIs(page, /arquivos grandes/i);
  await page.fill("#answer", "drive.google.com/drive/folders/abc");
  await page.click("[data-add-link]");
  await page.fill("#answer", "wetransfer.com/x");
  await page.click("[data-add-link]");
  assert.equal(await page.locator(".chip--item").count(), 2);
  await page.click('[data-remove-link="1"]');
  assert.equal(await page.locator(".chip--item").count(), 1);
  await page.fill("#answer", "não é link");
  await ok(page);
  assert.match(await errorText(page), /Confira o link/);
  await page.fill("#answer", "");
  await ok(page);
});

await step("Rotina de conteúdo (só para redes/conteúdo): dias e formatos em chips; gravação obrigatória", async () => {
  await pick(page, /dias você prefere/, "Seg", "Qua", "Sex");
  await skip(page, /horários/);
  await pick(page, /frequência/, "Prefiro que a equipe recomende");
  await skip(page, /datas, horários ou acontecimentos/);
  await askIs(page, /disponibilidade para gravações/);
  await ok(page);
  assert.match(await errorText(page), /obrigatória/);
  await page.fill("#answer", "Terças à tarde, na loja");
  await ok(page);
  await skip(page, /pode aparecer/);
  await pick(page, /formatos de conteúdo/, "Reels");
  await skip(page, /rotina de produção/);
});

await step("Referências: link digitado entra ao confirmar; perguntas opcionais", async () => {
  await answer(page, /concorrentes diretos/, "@docesdaana");
  for (const re of [/mesmo segmento/, /perfis você acha/, /comunicação visual que você admira/, /gosta nessas referências/]) await skip(page, re);
});

await step("Comunicação: e-mail validado e máscara no WhatsApp", async () => {
  await answer(page, /nome da empresa/, "Padaria Central Ltda");
  await answer(page, /principal contato/, "Ana Souza");
  await skip(page, /cargo/);
  await answer(page, /e-mail/, "ana@padaria");
  assert.match(await errorText(page), /e-mail/);
  await page.fill("#answer", "ana@padariacentral.com.br");
  await ok(page);
  await askIs(page, /WhatsApp/);
  await page.fill("#answer", "19987654321");
  assert.equal(await page.inputValue("#answer"), "(19) 98765-4321");
  await ok(page);
  await pick(page, /canal de comunicação/, "WhatsApp");
  await answer(page, /aprovar os materiais/, "Ana (proprietária)");
  await skip(page, /processo de aprovação/);
});

await step("Reuniões pelo teclado (Espaço marca a opção em foco) e informações finais", async () => {
  await askIs(page, /reuniões mensais/);
  assert.equal(await page.evaluate(() => document.activeElement?.dataset.choice), "Seg", "foco já na primeira opção");
  await page.keyboard.press("Space");
  assert.equal(await page.locator("#options .chip.is-on").count(), 1);
  await ok(page);
  await pick(page, /períodos/, "Tarde");
  await skip(page, /horário específico/);
  await pick(page, /on-line ou presenciais/, "On-line");
  await skip(page, /observação sobre as reuniões/);
  await askIs(page, /importante/);
  await page.fill("#answer", "Lançamento da linha fit em fevereiro.");
  await page.keyboard.press("Shift+Enter");
  await page.keyboard.type("Não falamos de preços nas redes.");
  await page.keyboard.press("Enter");
  await skip(page, /arquivos complementares/);
  await askIs(page, /Confira e envie/);
});

await step("Revisão mostra tudo e \"Editar\" volta para a etapa e retorna à revisão", async () => {
  const text = await page.textContent(".review");
  for (const want of ["Gestão de redes sociais", "Outros: Gestão do WhatsApp Business", "Campinas e região", "https://instagram.com/padariacentral",
    "https://padariacentral.com.br", "manual.pdf (7,0 MB)", "Padaria Central Ltda", "(19) 98765-4321", "Não falamos de preços"]) assert.ok(text.includes(want), want);
  assert.ok(!text.includes("logo.png"), "removido não aparece");
  assert.equal(await confirmLabel(page), "Enviar briefing");
  await shot(page, "04-revisao", true);
  await page.click('[data-edit="prioridades"]');
  await askIs(page, /priorizar/);
  assert.equal(await confirmLabel(page), "Salvar");
  await page.fill("#answer", "Bolo de pote, cestas de Natal e a unidade do centro.");
  await ok(page);
  await askIs(page, /Confira e envie/);
  assert.ok((await page.textContent(".review")).includes("a unidade do centro"));
});

await step("Enviar: clique duplo grava uma linha só, pasta renomeada, tela final, rascunho apagado", async () => {
  await page.dblclick("#confirm");
  await askIs(page, /Tudo pronto\. Vamos começar!/);
  assert.equal(await page.isVisible("#composer"), false);
  assert.equal(gas.rows().length, 1);
  const row = gas.rows()[0];
  assert.equal(row.empresa, "Padaria Central Ltda");
  assert.match(row.servicos, /Gestão de redes sociais; Gestão de tráfego pago; Outros: Gestão do WhatsApp Business/);
  assert.match(row.canais, /Instagram: https:\/\/instagram\.com\/padariacentral/);
  assert.match(row.arquivos_identidade, /manual\.pdf \(7,0 MB\): https:\/\/drive\.google\.com/);
  assert.match(row.pasta_anexos, /drive\.google\.com\/drive\/folders/);
  assert.equal(row.links_arquivos, "https://drive.google.com/drive/folders/abc");
  assert.equal(row.site_objetivo, "", "perguntas de serviços não contratados ficam vazias");
  assert.equal(row.dias_publicacao, "Seg, Qua, Sex");
  assert.match(row.informacoes_adicionais, /fevereiro\.\nNão falamos/);
  assert.equal(await page.evaluate(() => localStorage.getItem("dg_briefing_v1")), null);
  await new Promise((r) => setTimeout(r, 700));
  assert.equal(await page.evaluate(() => localStorage.getItem("dg_briefing_v1")), null, "nada é regravado depois do envio");
  assert.equal(await page.textContent("#save-state"), "");
  await shot(page, "05-final");
});

await step("Rascunho: recarregar oferece continuar de onde parou; empresa vem do link", async () => {
  const p = await newPage(undefined, "rascunho", "/?empresa=Est%C3%BAdio%20Luz");
  await ok(p);
  await pick(p, /serviços você contratou/, "Desenvolvimento de sites e landing pages");
  await askIs(p, /objetivos/);
  await chip(p, "Fortalecer a presença digital").click();
  await new Promise((r) => setTimeout(r, 600));
  await p.reload();
  assert.equal(await confirmLabel(p), "Continuar de onde parei");
  await ok(p);
  await askIs(p, /objetivos/);
  assert.equal(await p.locator("#options .chip.is-on").count(), 1);
  assert.match(await p.textContent("#eyebrow"), /de 9/, "só site: sem a rotina de conteúdo");
  await ok(p);
  await skip(p, /complementar/);
  await askIs(p, /priorizar/);
  assert.equal(await p.evaluate(() => JSON.parse(localStorage.getItem("dg_briefing_v1")).values.empresa), "Estúdio Luz");
  await p.click("#back");
  await askIs(p, /complementar/);
});

await step("Falha no envio: mensagem clara, botão volta e nada se perde; script antigo sem anexos avisa", async () => {
  gas = createGas();
  const p = await newPage(undefined, "falha");
  await p.evaluate(() => {
    localStorage.setItem("dg_briefing_v1", JSON.stringify({ review: true, at: null, session: "33333333-2222-4333-8444-555555555555", sid: "44444444-2222-4333-8444-555555555555", files: {},
      values: { servicos: ["Consultoria de marketing"], objetivos: ["Aumentar as vendas"], prioridades: "Tudo", canais: ["Ainda não estamos em nenhum"], identidade: "Estamos desenvolvendo",
        empresa: "Teste Ltda", contato_nome: "Bia", contato_email: "bia@teste.com.br", contato_whatsapp: "(11) 91234-5678", canal_preferido: "E-mail", aprovador: "Bia",
        reuniao_dias: ["Ter"], reuniao_periodo: ["Manhã"], reuniao_formato: "On-line" } }));
  });
  await p.reload();
  await ok(p);
  await askIs(p, /Confira e envie/);
  mode = "fail";
  await ok(p);
  await p.waitForSelector("#error:not([hidden])");
  assert.match(await errorText(p), /continuam salvas/);
  assert.equal(await p.isDisabled("#confirm"), false);
  assert.ok(await p.evaluate(() => localStorage.getItem("dg_briefing_v1")), "rascunho mantido");
  mode = "ok";
  await ok(p);
  await askIs(p, /Tudo pronto/);
  assert.equal(gas.rows().length, 1);
  mode = "old";
  const q = await newPage(undefined, "antigo");
  await ok(q);
  await pick(q, /serviços você contratou/, "Consultoria de marketing");
  await pick(q, /objetivos da sua empresa/, "Aumentar as vendas");
  await skip(q, /complementar/);
  await answer(q, /priorizar/, "x");
  await skip(q, /diferenciais/);
  await pick(q, /canais digitais/, "Ainda não estamos em nenhum");
  await pick(q, /identidade visual definida/, "Estamos desenvolvendo");
  await askIs(q, /Anexe/);
  await q.setInputFiles("#file-input", [png("logo.png", 1000)]);
  await q.waitForSelector(".file.is-error");
  assert.match(await q.textContent(".file.is-error"), /ainda não foi ativado/);
  mode = "ok";
});

await step("Celular e tablet: sem rolagem para o lado e a barra fica no lugar entre perguntas", async () => {
  for (const [dev, label] of [["iPhone 13", "celular"], ["iPad (gen 7)", "tablet"]]) {
    const p = await newPage({ ...devices[dev] }, label);
    await shot(p, `06-${label}-abertura`);
    await ok(p);
    await askIs(p, /serviços/);
    await chip(p, "Gestão de redes sociais").click();
    await chip(p, "Gestão de tráfego pago").click();
    assert.ok(await noSideScroll(p) <= 0, `${label}: rolagem lateral`);
    await shot(p, `07-${label}-servicos`);
    await ok(p);
    await askIs(p, /objetivos/);
    assert.ok(await noSideScroll(p) <= 0, `${label}: rolagem lateral nos objetivos`);
    await shot(p, `08-${label}-objetivos`);
  }
});

await step("Sem erros no console", async () => { assert.deepEqual(consoleErrors, []); });

await browser.close();
server.close();
console.log(`\n${results.filter((r) => r.startsWith("✔")).length}/${results.length} passos ok`);
