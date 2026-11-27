# Briefing de início — Digital Galaxy

Formulário de onboarding para **clientes que já fecharam contrato**: serviços
contratados, objetivos, prioridades, canais, identidade visual (com anexos),
rotina de conteúdo, referências, comunicação e aprovações, reuniões e
informações finais. Publicado no **GitHub Pages** (mesmo endereço do antigo
Diagnóstico inicial), com respostas numa **planilha Google Sheets** e anexos
numa **pasta do Google Drive**.

- Uma pergunta por vez, sempre na mesma tela: ícone, pergunta, barra de resposta
  com **Confirmar** (vira **Pular** nas opcionais) e as opções em chips logo abaixo.
  Ao confirmar, só a pergunta e as opções mudam (com transição de desfoque). Só a
  barra de progresso no topo (sem contagem de perguntas) e **revisão com "Editar"**
  antes do envio. Logo em vidro 3D animado e fundo em degradê roxo em movimento
- Só as perguntas essenciais (cerca de 16, mais algumas conforme os serviços)
- Perguntas complementares conforme os serviços marcados (tráfego pago, redes
  sociais/conteúdo, design, site) — quem não contratou não vê; cada canal marcado
  pede o próprio link
- Chips de múltipla escolha com "Outros", dias da semana, vários links, anexos com
  andamento (clique ou arraste para a tela) e remover antes de enviar
- Validação: obrigatórios, e-mail, WhatsApp com DDD (máscara), links e @, tipo e
  tamanho dos arquivos
- **Rascunho salvo no aparelho**: dá para fechar e continuar depois
- **Sem envio duplicado** (cada preenchimento tem um identificador) e nenhum
  "sucesso" sem a confirmação da planilha
- Teclado (Tab, Espaço; Enter confirma, Shift+Enter quebra linha), leitores de tela e movimento reduzido
- Não indexado no Google (`noindex`): o link é enviado aos clientes

## Estrutura

```
index.html            Página
config.js             ← EDITE AQUI: textos, serviços, perguntas, opções, limites dos anexos
assets/style.css      Visual (tokens de cor, espaço e movimento no :root)
assets/app.js         Etapas, validação, anexos, rascunho e envio
assets/logo-mark.png  Símbolo da marca (branco, fundo transparente)
assets/favicon.png    Ícone da aba
apps-script/Code.gs   Script da planilha: respostas (aba "Briefings") e anexos (Drive)
test/                 Testes (script de verdade numa sandbox + navegador)
.github/workflows/    Publicação automática no GitHub Pages
```

## Editar perguntas e serviços (`config.js`)

- **`services`**: os serviços da agência (pergunta 01). Cada um tem `tags` que ligam
  os campos complementares: `conteudo`, `trafego`, `design`, `site`.
- **`steps`**: as etapas. Cada campo vira uma pergunta na tela: o texto é o `ask` do
  campo (ou, no primeiro campo da etapa, o `title` da etapa). Cada campo tem `name`
  (vira a coluna na planilha), `label` (usado na revisão),
  `type` e `required` ou `optional`. Tipos: `cards`, `chips`, `text`, `email`, `tel`,
  `textarea`, `links`, `channels`, `upload` e `section` (bloco com título).
- **`when: { tags: ["trafego"] }`** numa etapa ou num bloco: só aparece para quem
  marcou um serviço com essa tag (ex.: a etapa "Rotina de conteúdo").
- **`other: "Outros"`** adiciona a opção com campo "Qual?"; **`multiple: true`**
  permite marcar várias.
- **`uploads`**: tamanho máximo por arquivo, quantidade total e extensões aceitas
  (mantenha igual a `ALLOWED_EXT` e `MAX_FILE_MB` do `Code.gs`).
- Link com a empresa já preenchida: `https://seu-endereco/?empresa=Padaria%20Central`.

Perguntas novas viram colunas novas no fim da planilha, sem apagar dados antigos.

## Conectar ao Google Sheets e ao Drive

1. Abra a planilha que já recebia o Diagnóstico (ou crie uma em <https://sheets.new>).
2. **Extensões → Apps Script**, apague o conteúdo e cole `apps-script/Code.gs`.
   - Opcional: preencha `NOTIFY_EMAIL` para receber um e-mail a cada briefing.
3. **Implantar → Gerenciar implantações → Editar (lápis) → Versão: Nova versão → Implantar.**
   (Primeira vez: **Implantar → Nova implantação**, tipo **App da Web**, executar como
   **Eu**, acesso **Qualquer pessoa**, e cole a URL `/exec` em `config.js` → `endpoint`.)
4. Autorize quando o Google pedir: agora o script também cria pastas e arquivos no
   **seu Drive**.
5. Confira: abrir a URL `/exec` no navegador deve mostrar `"uploads":true`.

Onde ficam os dados:

- Respostas: aba **Briefings** (a aba antiga **Leads** não é mexida).
  Colunas fixas: `data_hora`, `id_envio`, `pasta_anexos`; depois, uma por pergunta.
- Anexos: pasta **Briefings — anexos** no Drive de quem implantou o script, com uma
  subpasta por cliente ("Empresa — data"). Pastas "_rascunho …" são de quem anexou
  e não enviou; podem ser apagadas.
- Arquivos acima do limite: o cliente cola o link (Drive, Dropbox, WeTransfer).

> Importante: publique o site **depois** de atualizar o script. Com o script antigo,
> o envio de arquivos fica indisponível (o formulário avisa e oferece o campo de links).

## Publicar no GitHub Pages

A cada push na `main`, o workflow publica o site no domínio configurado em
**Settings → Pages** (o mesmo do antigo Diagnóstico).

## Testar

```bash
node test/code-gs.test.mjs                                   # o Code.gs de verdade, numa sandbox
PLAYWRIGHT=/caminho/playwright/index.mjs node test/briefing-e2e.mjs   # fluxo completo no navegador
python3 -m http.server 8080                                  # ver no navegador: http://localhost:8080
```

## Privacidade (LGPD)

O formulário não pede senhas nem credenciais (acessos às redes são combinados por
um canal seguro). A planilha e a pasta do Drive devem ser compartilhadas só com a
equipe que atende o cliente.
