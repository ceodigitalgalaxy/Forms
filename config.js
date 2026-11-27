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
    welcomeText: "Algumas perguntas rápidas para conhecermos sua empresa e organizarmos nosso trabalho juntos. Leva poucos minutos e você pode continuar depois neste aparelho.",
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
      help: "Marque somente os serviços do seu contrato. Assim mostramos apenas as perguntas que fazem sentido para você.",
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
          options: ["Aumentar as vendas", "Atrair novos clientes", "Fortalecer o reconhecimento da marca", "Gerar leads e oportunidades comerciais",
                    "Aumentar o engajamento nas redes sociais", "Lançar um novo produto ou serviço", "Fortalecer a presença digital"] },
        { type: "section", title: "Para as campanhas de tráfego pago", when: { tags: ["trafego"] }, fields: [
          { name: "trafego_regiao", ask: "Em qual região as campanhas devem atuar?", type: "text", label: "Região de atuação das campanhas", required: true, maxlength: 200,
            placeholder: "Ex.: Campinas e região, raio de 15 km da loja" },
          { name: "trafego_investimento", ask: "Quanto pretende investir por mês em anúncios?", type: "chips", label: "Investimento mensal previsto em anúncios (verba das plataformas)", required: true,
            options: ["Até R$ 500", "R$ 500 a R$ 1.500", "R$ 1.500 a R$ 3.000", "Acima de R$ 3.000", "Ainda vamos definir"] }
        ] }
      ]
    },
    {
      id: "prioridades", nav: "Prioridades",
      title: "Quais produtos, serviços ou áreas devemos priorizar?",
      help: "Conte o que precisa de mais atenção: produtos, serviços, unidades ou públicos.",
      fields: [
        { name: "prioridades", type: "textarea", label: "O que priorizar", required: true, maxlength: 3000, rows: 5,
          placeholder: "Ex.: Nosso carro-chefe é o bolo de pote. Em dezembro, as cestas de Natal." }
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
          { name: "site_dominio", ask: "Vocês já têm domínio?", type: "chips", label: "Domínio", required: true,
            options: ["Já temos domínio", "Ainda não temos", "Não sei"] }
        ] }
      ]
    },
    {
      id: "identidade", nav: "Identidade visual",
      title: "Sua empresa já tem identidade visual definida?",
      help: "Depois você pode enviar o que já existir: logotipo, manual, fotos. Tudo vai para uma pasta segura da nossa equipe.",
      fields: [
        { name: "identidade", type: "cards", required: true, compact: true,
          options: [
            { label: "Sim, identidade visual completa", icon: "check" },
            { label: "Temos parcialmente", icon: "half" },
            { label: "Estamos desenvolvendo", icon: "spark" },
            { label: "Não temos identidade visual", icon: "empty" }
          ] },
        { name: "arquivos_identidade", ask: "Anexe os materiais da sua marca", type: "upload", label: "Anexos", optional: true,
          hint: "Logotipo, manual da marca, fotos, apresentações." },
        { name: "links_arquivos", ask: "Tem arquivos grandes? Cole os links aqui", type: "links", label: "Arquivos grandes? Cole links do Drive, Dropbox ou WeTransfer", optional: true, max: 5,
          placeholder: "https://drive.google.com/…" },
        { type: "section", title: "Sobre os materiais gráficos", when: { tags: ["design"] }, fields: [
          { name: "design_materiais", ask: "Quais materiais gráficos vocês mais usam?", type: "chips", multiple: true, label: "Materiais que mais usam", required: true, other: "Outros",
            options: ["Posts e stories", "Cardápio ou catálogo", "Panfletos e flyers", "Banners e fachada", "Apresentações", "Embalagens e etiquetas"] }
        ] }
      ]
    },
    {
      id: "rotina", nav: "Rotina de conteúdo", when: { tags: ["conteudo"] },
      title: "Com que frequência você imagina as publicações?",
      help: "Não é uma regra: queremos conhecer sua preferência para montar o planejamento ideal.",
      fields: [
        { name: "frequencia", type: "chips", label: "Frequência que você imagina", required: true,
          options: ["Algumas vezes por semana", "Todos os dias úteis", "Diariamente", "Prefiro que a equipe recomende"] },
        { name: "formatos", ask: "Quais formatos de conteúdo você prefere?", type: "chips", multiple: true, label: "Formatos que você prefere", optional: true,
          options: ["Reels", "Stories", "Carrossel", "Post estático", "Lives"] },
        { name: "gravacao_disponibilidade", ask: "Quando vocês têm disponibilidade para gravações?", type: "text", label: "Disponibilidade para gravações", required: true, maxlength: 300,
          placeholder: "Ex.: terças e quintas à tarde, na loja" }
      ]
    },
    {
      id: "referencias", nav: "Referências",
      title: "Quais perfis ou marcas podemos usar como referência?",
      help: "Concorrentes, empresas do segmento ou marcas que você admira. Cole links ou @.",
      fields: [
        { name: "referencias", type: "links", label: "Referências", optional: true, max: 5, placeholder: "@perfil ou link" }
      ]
    },
    {
      id: "comunicacao", nav: "Comunicação",
      title: "Como vamos nos comunicar e aprovar os materiais?",
      help: "Quem será nosso ponto de contato. Assim evitamos ruídos durante os projetos.",
      fields: [
        { name: "empresa", ask: "Qual é o nome da empresa?", type: "text", label: "Nome da empresa", required: true, maxlength: 120, autocomplete: "organization" },
        { name: "contato_nome", ask: "Quem será nosso principal contato?", type: "text", label: "Responsável pelo contato", required: true, maxlength: 120, autocomplete: "name" },
        { name: "contato_whatsapp", ask: "Qual é o WhatsApp para contato?", type: "tel", label: "WhatsApp", required: true, autocomplete: "tel", placeholder: "(11) 91234-5678" },
        { name: "contato_email", ask: "E o e-mail?", type: "email", label: "E-mail", required: true, maxlength: 160, autocomplete: "email" },
        { name: "aprovador", ask: "Quem será responsável por aprovar os materiais?", type: "text", label: "Quem aprova os materiais?", required: true, maxlength: 200,
          placeholder: "Ex.: Ana (proprietária), ou a mesma pessoa do contato" }
      ]
    },
    {
      id: "reunioes", nav: "Reuniões",
      title: "Quais dias são melhores para nossas reuniões mensais?",
      help: "É só uma preferência: as reuniões são sempre confirmadas entre as partes.",
      fields: [
        { name: "reuniao_dias", type: "chips", multiple: true, days: true, label: "Dias disponíveis", required: true,
          options: ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"] },
        { name: "reuniao_periodo", ask: "Em quais períodos?", type: "chips", multiple: true, label: "Períodos preferidos", required: true,
          options: [{ label: "Manhã", icon: "sun" }, { label: "Tarde", icon: "sunset" }, { label: "Noite", icon: "moon" }] }
      ]
    },
    {
      id: "adicionais", nav: "Informações finais",
      title: "Existe algo importante que precisamos saber antes de começar?",
      help: "Lançamentos, promoções, restrições de comunicação ou expectativas sobre o trabalho.",
      fields: [
        { name: "informacoes_adicionais", type: "textarea", label: "Conte para a gente", optional: true, maxlength: 5000, rows: 6,
          placeholder: "Ex.: lançamento da linha fit em fevereiro; não falamos de preços nas redes." }
      ]
    }
  ]
};
