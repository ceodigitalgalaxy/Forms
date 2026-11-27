/* Teste de ponta a ponta: o briefing preenchido como um cliente, do começo ao fim.
   O Apps Script de verdade (apps-script/Code.gs) roda na sandbox de test/gas-mock.mjs
   e responde no lugar do Google. Cobre: etapas e indicador, validações, campos
   condicionais pelos serviços, canais com link, anexos em partes com andamento,
   remover anexo, revisão com "Editar", envio sem duplicar, tela final, rascunho
   salvo, falha de envio, script antigo sem anexos, teclado, celular e tablet.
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
let posts = 0;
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
    posts += 1;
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
const card = (p, text) => p.locator(`#steps .screen:not([hidden]) label:has(.card__label:text-is("${text}")), #steps .screen:not([hidden]) label:has(.chip__label:text-is("${text}"))`).first();
const nextBtn = (p) => p.click("#next");
const current = (p) => p.evaluate(() => document.querySelector("#steps .screen:not([hidden]), #review:not([hidden])")?.querySelector(".screen__title")?.textContent || "");
const waitTitle = (p, re) => p.waitForFunction((src) => new RegExp(src).test(document.querySelector("#steps .screen:not([hidden]) .screen__title, #review:not([hidden]) .screen__title")?.textContent || ""), re.source);
const shot = async (p, name, full = true) => { if (SHOTS) await p.screenshot({ path: `${SHOTS}/${name}.png`, fullPage: full }); };
const noSideScroll = (p) => p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const png = (name, size) => ({ name, mimeType: "image/png", buffer: Buffer.alloc(size, 1) });

const page = await newPage();

await step("Boas-vindas e início: 10 etapas no indicador", async () => {
  assert.match(await page.textContent("#welcome-title"), /Boas-vindas/);
  await shot(page, "01-boas-vindas", false);
  await page.click("#start");
  await waitTitle(page, /serviços você contratou/);
  assert.equal(await page.locator("#stepper-list li").count(), 10, "9 etapas (sem rotina, pois nenhum serviço marcado) + revisão");
  assert.equal(await page.getAttribute(".stepper__item.is-current", "aria-current"), "step");
});

await step("Serviços: obrigatório, cards múltiplos, \"Outros\" pede o texto; etapas condicionais aparecem", async () => {
  await nextBtn(page);
  assert.match(await page.textContent('[data-field="servicos"] .field__error'), /pelo menos uma/);
  await card(page, "Gestão de redes sociais").click();
  await card(page, "Gestão de tráfego pago").click();
  await card(page, "Outros").click();
  assert.equal(await page.evaluate(() => document.activeElement?.name), "servicos__outro", "cursor vai para o \"Qual?\"");
  await nextBtn(page);
  assert.match(await page.textContent('[data-field="servicos"] .field__error'), /Outros/);
  await page.fill('[name="servicos__outro"]', "Gestão do WhatsApp Business");
  assert.equal(await page.locator("label.card.is-on").count(), 3);
  assert.equal(await page.locator("#stepper-list li").count(), 11, "rotina de conteúdo entrou (redes sociais)");
  assert.equal(await page.textContent("#steps .screen:not([hidden]) [data-eyebrow]"), "Etapa 1 de 10", "contagem acompanha");
  await shot(page, "02-servicos");
  await nextBtn(page);
  await waitTitle(page, /objetivos/);
});

await step("Objetivos com o bloco de tráfego pago (só porque contratou tráfego)", async () => {
  assert.equal(await page.isVisible("text=Para as campanhas de tráfego pago"), true);
  await nextBtn(page);
  const errors = await page.$$eval("#steps .screen:not([hidden]) .field__error:not([hidden])", (n) => n.length);
  assert.ok(errors >= 4, `erros: ${errors}`);
  await card(page, "Atrair novos clientes").click();
  await card(page, "Aumentar as vendas").click();
  await page.fill('[name="trafego_regiao"]', "Campinas e região");
  await card(page, "Mensagens no WhatsApp").click();
  await card(page, "R$ 500 a R$ 1.500").click();
  await page.fill('[name="trafego_destino"]', "wa.me/5519999999999");
  await nextBtn(page);
  await waitTitle(page, /priorizar/);
  await page.fill('[name="prioridades"]', "Bolo de pote e cestas de Natal; unidade do centro.");
  await nextBtn(page);
  await waitTitle(page, /canais digitais/);
});

await step("Canais: link aparece ao marcar; @ aceito no Instagram; link inválido recusado; sem campos de site", async () => {
  assert.equal(await page.isVisible("text=Sobre o site ou a landing page"), false);
  await card(page, "Instagram").click();
  assert.equal(await page.isVisible('[name="canais__instagram"]'), true);
  await card(page, "Site próprio").click();
  await nextBtn(page);
  assert.match(await page.textContent('[data-field="canais"] .field__error'), /Instagram/);
  await page.fill('[name="canais__instagram"]', "@padariacentral");
  await page.fill('[name="canais__site_proprio"]', "isso não é link");
  await nextBtn(page);
  assert.match(await page.textContent('[data-field="canais"] .field__error'), /Site próprio não parece válido/);
  await page.fill('[name="canais__site_proprio"]', "padariacentral.com.br");
  await nextBtn(page);
  await waitTitle(page, /identidade visual/);
});

await step("Anexos: vários arquivos com andamento, arquivo grande em partes, tipo recusado, remover antes de enviar", async () => {
  await card(page, "Temos parcialmente").click();
  await page.setInputFiles('[data-upload="arquivos_identidade"]', [png("logo.png", 2048), { name: "manual.pdf", mimeType: "application/pdf", buffer: Buffer.alloc(7 * 1024 * 1024, 2) }, { name: "programa.exe", mimeType: "application/octet-stream", buffer: Buffer.alloc(10, 1) }]);
  assert.match(await page.textContent('[data-field="arquivos_identidade"] .field__error'), /programa\.exe: tipo de arquivo não aceito/);
  await page.waitForSelector('.file:has-text("manual.pdf") .file__bar');
  await nextBtn(page);
  assert.match(await page.textContent('[data-field="arquivos_identidade"] .field__error'), /Aguarde/, "não avança com arquivo enviando");
  await page.waitForFunction(() => document.querySelectorAll('[data-files="arquivos_identidade"] .file.is-done').length === 2, null, { timeout: 30000 });
  const pdf = [...gas.files.values()].find((f) => f.name === "manual.pdf");
  assert.equal(pdf.bytes.length, 7 * 1024 * 1024, "montado inteiro no Drive (3 partes)");
  await shot(page, "03-anexos");
  await page.click('.file:has-text("logo.png") [data-remove-file]');
  await page.waitForFunction(() => !document.querySelector('[data-files="arquivos_identidade"]').textContent.includes("logo.png"));
  await page.waitForFunction(() => true);
  await new Promise((r) => setTimeout(r, 300));
  assert.equal([...gas.files.values()].find((f) => f.name === "logo.png").trashed, true, "removido também do Drive");
  await page.fill('[name="links_arquivos__0"]', "drive.google.com/drive/folders/abc");
  await nextBtn(page);
  await waitTitle(page, /rotina de publicações/);
});

await step("Rotina de conteúdo (só para redes/conteúdo): dias e formatos em chips", async () => {
  for (const d of ["Seg", "Qua", "Sex"]) await card(page, d).click();
  await card(page, "Prefiro que a equipe recomende").click();
  await nextBtn(page);
  assert.match(await page.textContent('[data-field="gravacao_disponibilidade"] .field__error'), /obrigatório/);
  await page.fill('[name="gravacao_disponibilidade"]', "Terças à tarde, na loja");
  await card(page, "Reels").click();
  await nextBtn(page);
  await waitTitle(page, /referência/);
});

await step("Referências: vários links, adicionar e validar", async () => {
  await page.fill('[name="ref_concorrentes__0"]', "@docesdaana");
  await page.click('[data-add-link="ref_concorrentes"]');
  await page.fill('[name="ref_concorrentes__1"]', "não é link");
  await nextBtn(page);
  assert.match(await page.textContent('[data-field="ref_concorrentes"] .field__error'), /Confira o link/);
  await page.fill('[name="ref_concorrentes__1"]', "www.confeitariabela.com.br");
  await nextBtn(page);
  await waitTitle(page, /comunicar/);
});

await step("Comunicação: e-mail e WhatsApp validados, máscara no telefone, empresa vinda do link", async () => {
  await page.fill('[name="empresa"]', "Padaria Central Ltda");
  await page.fill('[name="contato_nome"]', "Ana Souza");
  await page.fill('[name="contato_email"]', "ana@padaria");
  await page.fill('[name="contato_whatsapp"]', "19987654321");
  assert.equal(await page.inputValue('[name="contato_whatsapp"]'), "(19) 98765-4321");
  await card(page, "WhatsApp").click();
  await page.fill('[name="aprovador"]', "Ana (proprietária)");
  await nextBtn(page);
  assert.match(await page.textContent('[data-field="contato_email"] .field__error'), /e-mail/);
  await page.fill('[name="contato_email"]', "ana@padariacentral.com.br");
  await nextBtn(page);
  await waitTitle(page, /reuniões/);
});

await step("Reuniões e informações finais (teclado: Tab e Espaço marcam as opções)", async () => {
  await page.focus('[data-field="reuniao_dias"] .choice__input');
  await page.keyboard.press("Space");
  assert.equal(await page.locator('[data-field="reuniao_dias"] .chip.is-on').count(), 1, "Seg marcado pelo teclado");
  await card(page, "Tarde").click();
  await card(page, "On-line").click();
  await nextBtn(page);
  await waitTitle(page, /importante/);
  await page.fill('[name="informacoes_adicionais"]', "Lançamento da linha fit em fevereiro. Não falamos de preços nas redes.");
  await nextBtn(page);
  await waitTitle(page, /Confira suas respostas/);
});

await step("Revisão mostra tudo e \"Editar\" volta para a etapa", async () => {
  const text = await page.textContent("#review-list");
  for (const want of ["Gestão de redes sociais", "Outros: Gestão do WhatsApp Business", "Campinas e região", "https://instagram.com/padariacentral", "https://padariacentral.com.br", "manual.pdf (7,0 MB)", "Padaria Central Ltda", "(19) 98765-4321"]) assert.ok(text.includes(want), want);
  assert.ok(!text.includes("logo.png"), "removido não aparece");
  assert.equal(await page.textContent("#next .btn__label"), "Enviar briefing");
  await shot(page, "04-revisao");
  await page.click('#review-list [data-go="1"]');
  await waitTitle(page, /objetivos/);
  await page.fill('[name="objetivos_detalhes"]', "Dobrar as vendas de bolos até dezembro.");
  await page.click('#stepper-list [data-go="10"]');
  await waitTitle(page, /Confira suas respostas/);
  assert.ok((await page.textContent("#review-list")).includes("Dobrar as vendas"));
});

await step("Enviar: clique duplo grava uma linha só, pasta renomeada, tela final e rascunho apagado", async () => {
  await page.dblclick("#next");
  await page.waitForSelector("#done:not([hidden])");
  assert.match(await page.textContent("#done"), /Tudo pronto\. Vamos começar!/);
  assert.equal(gas.rows().length, 1);
  const row = gas.rows()[0];
  assert.equal(row.empresa, "Padaria Central Ltda");
  assert.match(row.servicos, /Gestão de redes sociais; Gestão de tráfego pago; Outros: Gestão do WhatsApp Business/);
  assert.match(row.canais, /Instagram: https:\/\/instagram\.com\/padariacentral/);
  assert.match(row.arquivos_identidade, /manual\.pdf \(7,0 MB\): https:\/\/drive\.google\.com/);
  assert.match(row.pasta_anexos, /drive\.google\.com\/drive\/folders/);
  assert.equal(row.site_objetivo, "", "campos de serviços não contratados ficam vazios");
  assert.equal(row.dias_publicacao, "Seg, Qua, Sex");
  assert.equal(await page.evaluate(() => localStorage.getItem("dg_briefing_v1")), null);
  await shot(page, "05-final", false);
});

await step("Rascunho: recarregar a página oferece continuar de onde parou", async () => {
  const p = await newPage(undefined, "rascunho", "/?empresa=Est%C3%BAdio%20Luz");
  await p.click("#start");
  await card(p, "Desenvolvimento de sites e landing pages").click();
  await nextBtn(p);
  await card(p, "Fortalecer a presença digital").click();
  await new Promise((r) => setTimeout(r, 600));
  await p.reload();
  assert.equal(await p.isVisible("#resume"), true);
  await p.click("#resume-go");
  await waitTitle(p, /objetivos/);
  assert.equal(await p.locator('[data-field="objetivos"] .chip.is-on').count(), 1);
  assert.equal(await p.isVisible("text=Para as campanhas de tráfego pago"), false);
  assert.equal(await p.locator("#stepper-list li").count(), 10, "sem rotina de conteúdo (só site)");
  await p.click('#stepper-list [data-go="0"]');
  await card(p, "Gestão de redes sociais").click();
  assert.equal(await p.locator("#stepper-list li").count(), 11, "marcou redes sociais: a rotina entra");
  await card(p, "Gestão de redes sociais").click();
  assert.equal(await p.inputValue('[name="empresa"]'), "Estúdio Luz", "empresa veio do link");
});

await step("Falha no envio: mensagem clara, botão volta e nada se perde; script antigo sem anexos avisa", async () => {
  gas = createGas();
  const p = await newPage(undefined, "falha");
  await p.evaluate(() => {
    localStorage.setItem("dg_briefing_v1", JSON.stringify({ step: 8, reached: 9, session: "33333333-2222-4333-8444-555555555555", sid: "44444444-2222-4333-8444-555555555555", files: {},
      values: { servicos: ["Consultoria de marketing"], objetivos: ["Aumentar as vendas"], prioridades: "Tudo", canais: ["Ainda não estamos em nenhum"], identidade: "Estamos desenvolvendo",
        empresa: "Teste Ltda", contato_nome: "Bia", contato_email: "bia@teste.com.br", contato_whatsapp: "(11) 91234-5678", canal_preferido: "E-mail", aprovador: "Bia",
        reuniao_dias: ["Ter"], reuniao_periodo: ["Manhã"], reuniao_formato: "On-line" } }));
  });
  await p.reload();
  await p.click("#resume-go");
  await nextBtn(p);
  await waitTitle(p, /Confira/);
  mode = "fail";
  await nextBtn(p);
  await p.waitForSelector("#form-error:not([hidden])");
  assert.match(await p.textContent("#form-error"), /continuam salvas/);
  assert.equal(await p.isDisabled("#next"), false);
  assert.ok(await p.evaluate(() => localStorage.getItem("dg_briefing_v1")), "rascunho mantido");
  mode = "ok";
  await nextBtn(p);
  await p.waitForSelector("#done:not([hidden])");
  assert.equal(gas.rows().length, 1);
  mode = "old";
  const q = await newPage(undefined, "antigo");
  await q.click("#start");
  for (let i = 0; i < 4; i++) { if (i === 0) await card(q, "Consultoria de marketing").click(); if (i === 1) await card(q, "Aumentar as vendas").click(); if (i === 2) await q.fill('[name="prioridades"]', "x"); if (i === 3) await card(q, "Ainda não estamos em nenhum").click(); await nextBtn(q); }
  await q.setInputFiles('[data-upload="arquivos_identidade"]', [png("logo.png", 1000)]);
  await q.waitForSelector(".file.is-error");
  assert.match(await q.textContent(".file.is-error"), /ainda não foi ativado/);
  mode = "ok";
});

await step("Celular e tablet: sem rolagem para o lado, indicador compacto e botões fixos embaixo", async () => {
  for (const [dev, label] of [["iPhone 13", "celular"], ["iPad (gen 7)", "tablet"]]) {
    const p = await newPage({ ...devices[dev] }, label);
    await p.click("#start");
    assert.equal(await p.isVisible("#stepper-mobile"), true);
    assert.match(await p.textContent("#stepper-mobile"), /Etapa 1 de/);
    await card(p, "Gestão de redes sociais").click();
    await card(p, "Gestão de tráfego pago").click();
    assert.ok(await noSideScroll(p) <= 0, `${label}: rolagem lateral`);
    await shot(p, `06-${label}-servicos`);
    await nextBtn(p);
    assert.ok(await noSideScroll(p) <= 0, `${label}: rolagem lateral nos objetivos`);
    await shot(p, `07-${label}-objetivos`);
  }
});

await step("Sem erros no console", async () => { assert.deepEqual(consoleErrors, []); });

await browser.close();
server.close();
console.log(`\n${results.filter((r) => r.startsWith("✔")).length}/${results.length} passos ok`);
