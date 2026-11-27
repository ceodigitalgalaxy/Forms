/**
 * CONFIGURAÇÃO DO BRIEFING DE ONBOARDING
 * --------------------------------------------------------------
 * Formulário para clientes que já fecharam contrato com a Digital Galaxy.
 * Este é o arquivo que a equipe edita: textos, serviços, opções e perguntas.
 * O visual e o funcionamento ficam em assets/ (não precisa mexer lá).
 */
window.FORM_CONFIG = {
  // ---------------------------------------------------------------
  // 1. INTEGRAÇÃO COM GOOGLE SHEETS + DRIVE
  // URL do Web App gerada ao implantar apps-script/Code.gs
  // (as respostas vão para a aba "Briefings" e os anexos para o Drive)
  // ---------------------------------------------------------------
  endpoint: "https://script.google.com/macros/s/AKfycbzMHrKXmGGvpy9lyWZ1lX4zPdXGlXVnlSLD0htCobEDiTQkNy1vvPE4B_Lw2kmxeEnO/exec",

  // ---------------------------------------------------------------
  // 2. IDENTIDADE VISUAL
  // ---------------------------------------------------------------
  brand: {
    name: "Digital Galaxy",
    logo: "assets/logo-mark.png",
    favicon: "assets/favicon.png",
    site: "https://www.instagram.com/digitalgalaxymkt",   // botão da tela final
    siteLabel: "Conhecer a Digital Galaxy",
    font: { family: "Sora", weights: "400;500;600;700" },
    headingFont: { family: "Orbitron", weights: "600;700" }
  },

  // ---------------------------------------------------------------
  // 3. TEXTOS GERAIS
  // ---------------------------------------------------------------
  texts: {
    pageTitle: "Briefing de início | Digital Galaxy",
    welcomeTitle: "Olá! Vamos começar?",
    welcomeText: "Algumas perguntas rápidas para conhecermos sua empresa e organizarmos nosso trabalho juntos. Leva cerca de 10 minutos e você pode continuar depois neste aparelho.",
    start: "Começar",
    next: "Confirmar",
    skip: "Pular",
    back: "Voltar",
    review: "Revisar respostas",
    submit: "Enviar briefing",
    submitting: "Enviando…",
    successTitle: "Tudo pronto. Vamos começar!",
    successMessage: "Recebemos suas informações e agora nossa equipe poderá organizar os próximos passos para iniciar os trabalhos.",
    successThanks: "Agradecemos pela confiança na Digital Galaxy. Estamos animados para construir os próximos resultados com você!",
    errorMessage: "Não foi possível enviar agora. Suas respostas continuam salvas neste aparelho: confira a internet e tente de novo."
  },

  // ---------------------------------------------------------------
  // 4. ANEXOS
  // ---------------------------------------------------------------
  uploads: {
    maxFileMB: 25,      // por arquivo (arquivos maiores: o cliente cola um link)
    maxFiles: 20,       // total no briefing
    // extensões aceitas
    accept: ["png", "jpg", "jpeg", "webp", "gif", "svg", "heic", "pdf", "ai", "eps", "psd", "cdr", "ttf", "otf",
             "zip", "mp4", "mov", "ppt", "pptx", "key", "doc", "docx", "xls", "xlsx", "txt"]
  },

  // ---------------------------------------------------------------
  // 5. SERVIÇOS DA AGÊNCIA (pergunta 01)
  // Edite para refletir os serviços oferecidos. "tags" ligam os campos
  // complementares que aparecem só para quem contratou aquele serviço:
  //   conteudo → rotina de conteúdo e produção  |  trafego → campanhas
  //   design   → materiais gráficos              |  site    → site/landing page
  // ---------------------------------------------------------------
  services: [
    { label: "Gestão de redes sociais", icon: "social", tags: ["conteudo"] },
    { label: "Planejamento estratégico de conteúdo", icon: "calendar", tags: ["conteudo"] },
    { label: "Criação de artes e materiais gráficos", icon: "palette", tags: ["design"] },
    { label: "Gestão de tráfego pago", icon: "target", tags: ["trafego"] },
    { label: "Identidade visual e branding", icon: "brand", tags: ["design"] },
    { label: "Desenvolvimento de sites e landing pages", icon: "site", tags: ["site"] },
    { label: "Produção de fotos e vídeos", icon: "camera", tags: ["conteudo"] },
    { label: "Consultoria de marketing", icon: "chat", tags: [] }
  ],

  // ---------------------------------------------------------------
  // 6. ETAPAS E PERGUNTAS
  // Cada etapa é uma tela. "name" vira a coluna na planilha.
  // O primeiro campo de cada etapa usa o "title" da etapa como pergunta; os
  // demais usam "ask" (ou o "label"). Uma pergunta por vez na tela.
  // Tipos: cards (opções com ícone), chips (opções curtas), text, email,
  //   tel, textarea, links (lista de links), channels (canais + link),
  //   upload (arquivos), section (bloco com título).
  // "when": { tags: [...] } → só aparece se algum serviço marcado tiver a tag.
  // ---------------------------------------------------------------
  steps: [
    {
      id: "servicos", nav: "Serviços",
      title: "Quais serviços você contratou com a Digital Galaxy?",
      help: "Marque somente os serviços que estão no seu contrato. Assim mostramos apenas as perguntas que fazem sentido para você.",
      fields: [
        { name: "servicos", type: "cards", multiple: true, required: true, optionsFrom: "services", other: "Outros" }
      ]
    },
    {
      id: "objetivos", nav: "Objetivos",
      title: "Quais são os principais objetivos da sua empresa neste momento?",
      help: "Pode marcar mais de um.",
      fields: [
        { name: "objetivos", type: "chips", multiple: true, required: true, other: "Outros",
          options: ["Aumentar as vendas", "Atrair novos clientes", "Fortalecer o reconhecimento da marca", "Melhorar o posicionamento no mercado",
                    "Gerar leads e oportunidades comerciais", "Aumentar o engajamento nas redes sociais", "Divulgar produtos e serviços",
                    "Lançar um novo produto ou serviço", "Fortalecer a presença digital"] },
        { name: "objetivos_detalhes", ask: "Quer complementar sobre os objetivos?", type: "textarea", label: "Quer complementar?", optional: true, maxlength: 1500,
          placeholder: "Ex.: queremos dobrar as vendas da linha de bolos até o fim do ano." },
        { type: "section", title: "Para as campanhas de tráfego pago", when: { tags: ["trafego"] }, fields: [
          { name: "trafego_regiao", ask: "Em qual região ou localização as campanhas devem atuar?", type: "text", label: "Região ou localização de atuação", required: true, maxlength: 200,
            placeholder: "Ex.: Campinas e região, raio de 15 km da loja", width: "half" },
          { name: "trafego_objetivo", ask: "Qual é o objetivo prioritário das campanhas?", type: "chips", label: "Objetivo prioritário das campanhas", required: true,
            options: ["Vendas", "Mensagens no WhatsApp", "Cadastros (leads)", "Visitas à loja", "Reconhecimento de marca", "Seguidores"] },
          { name: "trafego_investimento", ask: "Quanto pretende investir por mês em anúncios?", type: "chips", label: "Investimento mensal previsto em anúncios (verba das plataformas)", required: true,
            options: ["Até R$ 500", "R$ 500 a R$ 1.500", "R$ 1.500 a R$ 3.000", "R$ 3.000 a R$ 6.000", "Acima de R$ 6.000", "Ainda vamos definir"] },
          { name: "trafego_destino", ask: "Para onde as campanhas devem levar as pessoas?", type: "text", label: "Para onde as campanhas devem levar?", required: true, maxlength: 300,
            placeholder: "Site, link do WhatsApp ou página de destino" }
        ] }
      ]
    },
    {
      id: "prioridades", nav: "Prioridades",
      title: "Quais produtos, serviços ou áreas devemos priorizar?",
      help: "Conte o que precisa de mais atenção nas nossas estratégias: produtos, serviços, unidades, públicos.",
      fields: [
        { name: "prioridades", type: "textarea", label: "O que priorizar", required: true, maxlength: 3000, rows: 5,
          placeholder: "Ex.: Nosso carro-chefe é o bolo de pote. Em dezembro, as cestas de Natal. A unidade do centro precisa de mais movimento." },
        { name: "diferenciais", ask: "Quais são os diferenciais da sua empresa?", type: "textarea", label: "Diferenciais ou informações importantes sobre a empresa", optional: true, maxlength: 2000,
          placeholder: "Ex.: receitas da família desde 1998, entrega no mesmo dia, ingredientes sem conservantes." }
      ]
    },
    {
      id: "canais", nav: "Canais digitais",
      title: "Em quais canais digitais sua empresa está hoje?",
      help: "Marque os canais e cole o link ou @ de cada um. Não envie senhas aqui: se precisarmos de acesso, combinamos por um canal seguro.",
      fields: [
        { name: "canais", type: "channels", required: true, other: "Outros", none: "Ainda não estamos em nenhum",
          options: [
            { label: "Instagram", icon: "instagram", link: "@suaempresa ou link do perfil", handle: true },
            { label: "Facebook", icon: "facebook", link: "Link da página" },
            { label: "TikTok", icon: "tiktok", link: "@suaempresa ou link", handle: true },
            { label: "LinkedIn", icon: "linkedin", link: "Link da página da empresa" },
            { label: "YouTube", icon: "youtube", link: "Link do canal" },
            { label: "Google Meu Negócio", icon: "pin", link: "Link do perfil no Google" },
            { label: "Site próprio", icon: "site", link: "Endereço do site" },
            { label: "E-commerce", icon: "cart", link: "Endereço da loja virtual" }
          ] },
        { type: "section", title: "Sobre o site ou a landing page", when: { tags: ["site"] }, fields: [
          { name: "site_objetivo", ask: "Qual é o objetivo principal do site ou da landing page?", type: "chips", label: "Objetivo principal do projeto", required: true, other: "Outro",
            options: ["Apresentar a empresa", "Gerar contatos e orçamentos", "Vender on-line", "Divulgar um lançamento ou campanha"] },
          { name: "site_atual", ask: "Qual é o endereço do site atual?", type: "text", label: "Endereço do site atual", optional: true, maxlength: 300, inputmode: "url",
            placeholder: "suaempresa.com.br (se houver)", width: "half", validate: "url" },
          { name: "site_dominio", ask: "Vocês já têm domínio?", type: "chips", label: "Domínio", required: true,
            options: ["Já temos domínio", "Ainda não temos", "Não sei"] },
          { name: "site_paginas", ask: "Quais páginas ou funcionalidades o site precisa ter?", type: "textarea", label: "Funcionalidades ou páginas desejadas", required: true, maxlength: 2000,
            placeholder: "Ex.: início, sobre, cardápio, galeria, contato com WhatsApp, blog." },
          { name: "site_materiais", ask: "Quais materiais vocês já têm para o site?", type: "textarea", label: "Materiais que já temos para o site", optional: true, maxlength: 1500,
            placeholder: "Ex.: textos institucionais, fotos dos produtos, depoimentos." }
        ] }
      ]
    },
    {
      id: "identidade", nav: "Identidade visual",
      title: "Sua empresa já tem identidade visual definida?",
      help: "Envie o que já existir: logotipo, manual, fotos, apresentações. Tudo vai direto para uma pasta segura da nossa equipe.",
      fields: [
        { name: "identidade", type: "cards", required: true, compact: true,
          options: [
            { label: "Sim, identidade visual completa", icon: "check" },
            { label: "Temos parcialmente", icon: "half" },
            { label: "Estamos desenvolvendo", icon: "spark" },
            { label: "Não temos identidade visual", icon: "empty" }
          ] },
        { name: "arquivos_identidade", ask: "Anexe os materiais da sua marca", type: "upload", label: "Anexos", optional: true,
          hint: "Logotipo, manual da marca, paleta e fontes, fotos e vídeos, apresentações, materiais já usados." },
        { name: "links_arquivos", ask: "Tem arquivos grandes? Cole os links aqui", type: "links", label: "Arquivos grandes? Cole links do Drive, Dropbox ou WeTransfer", optional: true, max: 5,
          placeholder: "https://drive.google.com/…" },
        { type: "section", title: "Sobre os materiais gráficos", when: { tags: ["design"] }, fields: [
          { name: "design_materiais", ask: "Quais materiais gráficos vocês mais usam?", type: "chips", multiple: true, label: "Materiais que mais usam", required: true, other: "Outros",
            options: ["Posts e stories", "Cardápio ou catálogo", "Panfletos e flyers", "Banners e fachada", "Apresentações", "Cartão de visita", "Embalagens e etiquetas"] },
          { name: "design_formatos", ask: "Há formatos ou tamanhos que se repetem?", type: "text", label: "Formatos ou tamanhos recorrentes", optional: true, maxlength: 300,
            placeholder: "Ex.: A5 para panfleto, 1080×1350 para feed" },
          { name: "design_atualizar", ask: "Algum material precisa de atualização?", type: "textarea", label: "Materiais que precisam de atualização", optional: true, maxlength: 1500,
            placeholder: "Ex.: o cardápio está com preços antigos e a fachada com a logo antiga." }
        ] }
      ]
    },
    {
      id: "rotina", nav: "Rotina de conteúdo", when: { tags: ["conteudo"] },
      title: "Como você prefere organizar a rotina de publicações?",
      help: "Não é uma regra: queremos conhecer sua preferência e disponibilidade para montar o planejamento ideal.",
      fields: [
        { name: "dias_publicacao", ask: "Quais dias você prefere para as publicações?", type: "chips", multiple: true, days: true, label: "Dias preferidos para publicar", optional: true,
          options: ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"] },
        { name: "horarios_publicacao", ask: "E os horários preferidos?", type: "text", label: "Horários preferenciais", optional: true, maxlength: 200,
          placeholder: "Ex.: de manhã cedo e no fim da tarde", width: "half" },
        { name: "frequencia", ask: "Com que frequência você imagina as publicações?", type: "chips", label: "Frequência que você imagina", optional: true,
          options: ["Algumas vezes por semana", "Todos os dias úteis", "Diariamente", "Prefiro que a equipe recomende"] },
        { name: "rotina_obs", ask: "Há datas, horários ou acontecimentos importantes?", type: "textarea", label: "Datas, horários ou acontecimentos importantes", optional: true, maxlength: 1500,
          placeholder: "Ex.: fechamos às segundas; aniversário da loja em março; feira anual em agosto." },
        { type: "section", title: "Produção de conteúdo", fields: [
          { name: "gravacao_disponibilidade", ask: "Quando vocês têm disponibilidade para gravações?", type: "text", label: "Disponibilidade para gravações", required: true, maxlength: 300,
            placeholder: "Ex.: terças e quintas à tarde, na loja" },
          { name: "pessoas_conteudo", ask: "Quem da empresa pode aparecer nos conteúdos?", type: "text", label: "Quem da empresa pode aparecer nos conteúdos?", optional: true, maxlength: 300,
            placeholder: "Ex.: a proprietária e a confeiteira-chefe" },
          { name: "formatos", ask: "Quais formatos de conteúdo você prefere?", type: "chips", multiple: true, label: "Formatos que você prefere", optional: true,
            options: ["Reels", "Stories", "Carrossel", "Post estático", "Vídeos longos", "Lives"] },
          { name: "producao_obs", ask: "Alguma observação sobre a rotina de produção?", type: "textarea", label: "Observações sobre a rotina de produção", optional: true, maxlength: 1500,
            placeholder: "Ex.: gravações só fora do horário de pico." }
        ] }
      ]
    },
    {
      id: "referencias", nav: "Referências",
      title: "Quais marcas ou perfis podemos usar como referência?",
      help: "Cole links ou @. Tudo opcional: preencha o que vier à cabeça.",
      fields: [
        { name: "ref_concorrentes", ask: "Quais são seus concorrentes diretos?", type: "links", label: "Concorrentes diretos", optional: true, max: 5, placeholder: "@concorrente ou link" },
        { name: "ref_segmento", ask: "Que empresas do mesmo segmento podemos observar?", type: "links", label: "Empresas do mesmo segmento", optional: true, max: 5, placeholder: "@empresa ou link" },
        { name: "ref_perfis", ask: "Quais perfis você acha interessantes?", type: "links", label: "Perfis que você acha interessantes", optional: true, max: 5, placeholder: "@perfil ou link" },
        { name: "ref_marcas", ask: "Quais marcas têm uma comunicação visual que você admira?", type: "links", label: "Marcas cuja comunicação visual você admira", optional: true, max: 5, placeholder: "@marca ou link" },
        { name: "ref_comentarios", ask: "O que você gosta nessas referências? Algo a evitar?", type: "textarea", label: "O que você gosta nessas referências? Existe algo que gostaria de evitar?", optional: true, maxlength: 2000 }
      ]
    },
    {
      id: "comunicacao", nav: "Comunicação",
      title: "Como vamos nos comunicar e aprovar os materiais?",
      help: "Quem será nosso ponto de contato — assim evitamos ruídos durante os projetos.",
      fields: [
        { name: "empresa", ask: "Qual é o nome da empresa?", type: "text", label: "Nome da empresa", required: true, maxlength: 120, autocomplete: "organization", width: "half" },
        { name: "contato_nome", ask: "Quem será nosso principal contato?", type: "text", label: "Responsável pelo contato", required: true, maxlength: 120, autocomplete: "name", width: "half" },
        { name: "contato_cargo", ask: "Qual é o cargo ou a função dessa pessoa?", type: "text", label: "Cargo ou função", optional: true, maxlength: 120, autocomplete: "organization-title", width: "half" },
        { name: "contato_email", ask: "Qual é o e-mail para contato?", type: "email", label: "E-mail", required: true, maxlength: 160, autocomplete: "email", width: "half" },
        { name: "contato_whatsapp", ask: "E o telefone ou WhatsApp?", type: "tel", label: "Telefone ou WhatsApp", required: true, autocomplete: "tel", placeholder: "(11) 91234-5678", width: "half" },
        { name: "canal_preferido", ask: "Qual canal de comunicação você prefere?", type: "chips", label: "Canal de comunicação preferido", required: true, other: "Outro",
          options: ["WhatsApp", "E-mail"] },
        { name: "aprovador", ask: "Quem será responsável por aprovar os materiais?", type: "text", label: "Quem aprova os materiais?", required: true, maxlength: 200,
          placeholder: "Ex.: Ana (proprietária) — ou a mesma pessoa do contato" },
        { name: "aprovacao_obs", ask: "Alguma preferência para o processo de aprovação?", type: "textarea", label: "Alguma preferência para o processo de aprovação?", optional: true, maxlength: 1500,
          placeholder: "Ex.: preferimos aprovar o mês inteiro de uma vez, até o dia 25." }
      ]
    },
    {
      id: "reunioes", nav: "Reuniões",
      title: "Quais dias e horários são melhores para nossas reuniões mensais?",
      help: "É só uma preferência de disponibilidade: as reuniões são sempre confirmadas entre as partes.",
      fields: [
        { name: "reuniao_dias", ask: "Quais dias são melhores para as reuniões mensais?", type: "chips", multiple: true, days: true, label: "Dias disponíveis", required: true,
          options: ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"] },
        { name: "reuniao_periodo", ask: "Em quais períodos?", type: "chips", multiple: true, label: "Períodos preferidos", required: true,
          options: ["Manhã", "Tarde", "Noite"] },
        { name: "reuniao_horario", ask: "Tem algum horário específico?", type: "text", label: "Horário específico", optional: true, maxlength: 100, placeholder: "Ex.: depois das 15h", width: "half" },
        { name: "reuniao_formato", ask: "Prefere reuniões on-line ou presenciais?", type: "chips", label: "Formato preferido", required: true,
          options: ["On-line", "Presencial", "Tanto faz"] },
        { name: "reuniao_obs", ask: "Alguma observação sobre as reuniões?", type: "textarea", label: "Observações", optional: true, maxlength: 1000 }
      ]
    },
    {
      id: "adicionais", nav: "Informações finais",
      title: "Existe algo importante que precisamos saber antes de começar?",
      help: "Campanhas futuras, lançamentos, promoções, restrições de comunicação, particularidades da empresa ou expectativas sobre o trabalho.",
      fields: [
        { name: "informacoes_adicionais", type: "textarea", label: "Conte para a gente", optional: true, maxlength: 5000, rows: 6,
          placeholder: "Ex.: lançamento da linha fit em fevereiro; não falamos de preços nas redes; Black Friday é nossa maior data." },
        { name: "arquivos_adicionais", ask: "Quer anexar arquivos complementares?", type: "upload", label: "Arquivos complementares", optional: true,
          hint: "Calendário de campanhas, tabelas, apresentações, o que ajudar." }
      ]
    }
  ]
};
