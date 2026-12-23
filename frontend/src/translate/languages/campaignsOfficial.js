// Campanhas pela API oficial (Cloud API da Meta): seletor de template, mapa de
// variaveis, saude do numero e relatorio por destinatario.
const pt = {
  campaigns: {
    official: {
      title: "API oficial: envio por template aprovado",
      intro:
        "Nesta conexão só é possível enviar templates aprovados pela Meta. Texto, foto ou vídeo vêm do próprio template.",
      template: "Template aprovado",
      noTemplates:
        "Nenhum template aprovado nesta conexão. Crie e aprove um no WhatsApp Manager.",
      loadingTemplates: "Carregando templates...",
      unsupported: "indisponível",
      unsupportedReason: {
        HEADER_VARIABLE: "variável no cabeçalho",
        HEADER_LOCATION: "cabeçalho de localização",
        CAROUSEL: "carrossel",
        LIMITED_TIME_OFFER: "oferta por tempo limitado",
        BUTTON_PARAMETER: "botão com parâmetro"
      },
      category: "Categoria",
      preview: "Pré-visualização",
      variables: "Variáveis do corpo",
      variable: "Variável {{n}}",
      source: "Origem",
      sources: {
        name: "Nome do contato",
        number: "Número do contato",
        email: "E-mail do contato",
        fixed: "Texto fixo"
      },
      fixedValue: "Texto",
      headerMedia:
        "Este template tem cabeçalho de {{type}}. Anexe o arquivo da campanha.",
      headerTypes: { IMAGE: "imagem", VIDEO: "vídeo", DOCUMENT: "documento" },
      optOutHint:
        "Inclua no template um botão de resposta rápida (ex.: “Não quero receber”). Quem responder SAIR ou tocar no botão deixa de receber campanhas.",
      noConfirmation:
        "A confirmação por resposta não existe na API oficial; use botões de resposta rápida no template.",
      health: {
        title: "Saúde do número",
        quality: "Qualidade",
        limit: "Limite de 24 h",
        used: "Usado nas últimas 24 h",
        remaining: "Restante hoje",
        unknown: "não informado",
        red: "Qualidade vermelha: os envios serão interrompidos para proteger o número.",
        nearLimit:
          "Se a lista for maior que o restante de hoje, o envio continua sozinho no dia seguinte.",
        overLimit:
          "A lista tem {{recipients}} contatos e a Meta libera cerca de {{daily}} por 24 h neste número. Os outros {{rest}} saem sozinhos no dia seguinte, conforme o limite se renova.",
        error: "Não foi possível ler a saúde do número agora."
      }
    },
    approval: {
      mode: "Como enviar",
      modes: {
        write: "Escrever a mensagem agora",
        template: "Usar um template já aprovado"
      },
      window: "Distribuir os envios ao longo de",
      windowDefault: "Ritmo padrão",
      intro:
        "Escreva o texto e anexe a imagem ou o vídeo. A Meta analisa antes do envio: se aprovar, a campanha fica agendada para a data escolhida; se reprovar, você vê o motivo. Avisamos nos dois casos.",
      message: "Mensagem",
      messageHint: "use *negrito* e {nome} para o nome do contato",
      insertName: "Inserir nome do contato",
      optOut: "Incluir o botão “Não quero receber”",
      optOutButton: "Não quero receber",
      optOutHint:
        "Recomendado: quem não tem essa saída costuma denunciar como spam, e isso derruba a qualidade do número.",
      mediaHint:
        "Imagem ou vídeo é opcional. Convertemos para o formato aceito pela Meta (vídeo de até 16 MB).",
      submit: "Enviar para aprovação",
      submitted:
        "Enviada para a Meta. Avisaremos aqui quando ela aprovar ou reprovar.",
      pendingBanner:
        "Em análise pela Meta. Texto e mídia estão travados; nome, público e horário ainda podem mudar.",
      approvedBanner:
        "Aprovada pela Meta. Para mudar o texto ou a mídia, crie outra campanha.",
      approvedTag: "Aprovada pela Meta",
      lateBanner: "Aprovada, mas o horário passou: escolha uma nova data.",
      rejectedBanner: "Reprovada pela Meta.",
      statuses: {
        EM_APROVACAO: "Aguardando aprovação da Meta",
        REPROVADA: "Reprovada pela Meta"
      },
      notice: {
        approved: "Aprovada pela Meta. Envio agendado para {{when}}.",
        late: "Aprovada pela Meta, mas o horário passou. Escolha uma nova data.",
        rejected: "Reprovada pela Meta: {{reason}}"
      },
      reasons: {
        INCORRECT_CATEGORY:
          "categoria incorreta. Costuma acontecer com senhas, códigos ou dados de acesso no texto.",
        INVALID_FORMAT:
          "formato inválido. Revise as variáveis, os links e a formatação.",
        ABUSIVE_CONTENT: "conteúdo considerado abusivo ou contra as políticas.",
        PROMOTIONAL: "conteúdo promocional fora da categoria.",
        TAG_CONTENT_MISMATCH: "o idioma ou a categoria não bate com o texto.",
        SCAM: "conteúdo considerado golpe ou enganoso.",
        REJECTED: "a Meta não informou o motivo.",
        DISABLED: "template desativado pela Meta.",
        DELETED: "o template foi apagado na Meta.",
        PENDING_DELETION: "o template está sendo apagado na Meta.",
        LIMIT_EXCEEDED: "limite de templates da conta atingido.",
        META_UNAVAILABLE:
          "não foi possível falar com a Meta. Envie para aprovação de novo.",
        SUBMISSION_INTERRUPTED:
          "o envio para a Meta foi interrompido. Envie para aprovação de novo."
      }
    },
    report: {
      title: "Destinatários",
      status: "Status",
      number: "Número",
      reason: "Motivo",
      empty: "Nenhum destinatário ainda.",
      all: "Todos",
      halted: "Campanha interrompida automaticamente: {{reason}}",
      haltReasons: {
        QUALITY_RED: "qualidade do número em vermelho",
        SENDER_RESTRICTED: "número com restrição de envio",
        TEMPLATE_CLASSIFICATION_VIOLATION:
          "template fora da categoria aprovada",
        TEMPLATE_PAUSED: "template pausado pela Meta",
        TEMPLATE_DISABLED: "template desativado pela Meta",
        TEMPLATE_NOT_APPROVED: "template não aprovado",
        TEMPLATE_NOT_SELECTED: "template não selecionado",
        HIGH_FAILURE_RATE: "muitas falhas seguidas",
        MISSING_HEADER_MEDIA: "arquivo do cabeçalho ausente"
      },
      statuses: {
        PREPARING: "Na fila",
        SENDING: "Enviando",
        SENT: "Enviada",
        DELIVERED: "Entregue",
        READ: "Lida",
        FAILED: "Falhou",
        UNCERTAIN: "Incerta",
        SKIPPED: "Ignorada"
      },
      reasons: {
        OPTED_OUT: "pediu para não receber",
        INVALID_NUMBER: "número inválido",
        INVALID_TEMPLATE_PARAMS: "variável do template vazia",
        NO_RESPONSE_FROM_META:
          "sem resposta da Meta; confira antes de reenviar",
        INTERRUPTED_WHILE_SENDING:
          "interrompida durante o envio; confira antes de reenviar"
      }
    }
  },
  backendErrors: {
    ERR_CAMPAIGN_MESSAGE_REQUIRED: "Escreva a mensagem da campanha.",
    ERR_CAMPAIGN_MESSAGE_VARIABLE:
      "Use só as variáveis {nome}, {numero} ou {email}.",
    ERR_CAMPAIGN_MESSAGE_VARIABLE_EDGE:
      "A Meta não aceita variável no começo nem no fim do texto. Escreva algo antes e depois dela.",
    ERR_META_TEMPLATE_BODY_TOO_LONG:
      "A mensagem passa de 1024 caracteres, o limite da Meta.",
    ERR_CAMPAIGN_CONTACT_LIST_REQUIRED: "Escolha a lista de contatos.",
    ERR_CAMPAIGN_SCHEDULE_REQUIRED: "Escolha uma data e hora no futuro.",
    ERR_CAMPAIGN_SEND_WINDOW: "Escolha um período de envio de até 12 horas.",
    ERR_CAMPAIGN_NOT_SUBMITTABLE:
      "Esta campanha já foi enviada para aprovação.",
    ERR_CAMPAIGN_NOT_EDITABLE:
      "Campanha em andamento ou concluída não pode ser alterada.",
    ERR_CAMPAIGN_CONTENT_LOCKED:
      "A mídia já foi analisada pela Meta e não pode mudar. Crie outra campanha.",
    ERR_CAMPAIGN_COMPOSED_OFFICIAL_ONLY: "Escolha uma conexão da API oficial.",
    ERR_CAMPAIGN_MEDIA_INVALID:
      "Não foi possível ler o arquivo. Envie uma imagem ou um vídeo.",
    ERR_CAMPAIGN_MEDIA_MISSING:
      "O arquivo da campanha não foi encontrado. Anexe de novo.",
    ERR_CAMPAIGN_MEDIA_TOO_LARGE:
      "Arquivo grande demais para a Meta: imagem até 5 MB, vídeo até 16 MB.",
    ERR_CAMPAIGN_TEMPLATE_REQUIRED:
      "Escolha um template aprovado para enviar pela API oficial.",
    ERR_CAMPAIGN_CONFIRMATION_OFFICIAL:
      "A confirmação por resposta não está disponível na API oficial.",
    ERR_META_TEMPLATE_NOT_APPROVED:
      "O template escolhido não está aprovado nesta conexão.",
    ERR_CAMPAIGN_TEMPLATE_UNSUPPORTED:
      "Este template usa um recurso que as campanhas ainda não suportam.",
    ERR_CAMPAIGN_TEMPLATE_PARAMS: "Preencha todas as variáveis do template."
  }
};

const en = {
  campaigns: {
    official: {
      title: "Official API: approved template delivery",
      intro:
        "This connection can only send templates approved by Meta. Text, photo or video come from the template itself.",
      template: "Approved template",
      noTemplates:
        "No approved templates on this connection. Create and approve one in WhatsApp Manager.",
      loadingTemplates: "Loading templates...",
      unsupported: "unavailable",
      unsupportedReason: {
        HEADER_VARIABLE: "variable in header",
        HEADER_LOCATION: "location header",
        CAROUSEL: "carousel",
        LIMITED_TIME_OFFER: "limited-time offer",
        BUTTON_PARAMETER: "button with parameter"
      },
      category: "Category",
      preview: "Preview",
      variables: "Body variables",
      variable: "Variable {{n}}",
      source: "Source",
      sources: {
        name: "Contact name",
        number: "Contact number",
        email: "Contact e-mail",
        fixed: "Fixed text"
      },
      fixedValue: "Text",
      headerMedia:
        "This template has a {{type}} header. Attach the campaign file.",
      headerTypes: { IMAGE: "image", VIDEO: "video", DOCUMENT: "document" },
      optOutHint:
        "Include a quick-reply button in the template (e.g. “Stop messages”). Anyone who replies STOP or taps it no longer receives campaigns.",
      noConfirmation:
        "Reply confirmation does not exist on the official API; use quick-reply buttons in the template.",
      health: {
        title: "Number health",
        quality: "Quality",
        limit: "24 h limit",
        used: "Used in the last 24 h",
        remaining: "Remaining today",
        unknown: "not available",
        red: "Red quality: sending will be stopped to protect the number.",
        nearLimit:
          "If the list is larger than what remains today, sending resumes by itself the next day.",
        overLimit:
          "The list has {{recipients}} contacts and Meta allows about {{daily}} per 24 h on this number. The other {{rest}} are sent automatically the next day as the limit renews.",
        error: "Could not read the number health right now."
      }
    },
    approval: {
      mode: "How to send",
      modes: {
        write: "Write the message now",
        template: "Use an approved template"
      },
      window: "Spread sending over",
      windowDefault: "Default pace",
      intro:
        "Write the text and attach an image or video. Meta reviews it before sending: if approved, the campaign is scheduled for the chosen date; if rejected, you see why. We notify you either way.",
      message: "Message",
      messageHint: "use *bold* and {nome} for the contact name",
      insertName: "Insert contact name",
      optOut: "Include the “Não quero receber” (opt-out) button",
      optOutButton: "Não quero receber",
      optOutHint:
        "Recommended: people without this option tend to report spam, which lowers the number quality.",
      mediaHint:
        "Image or video is optional. We convert it to the format Meta accepts (video up to 16 MB).",
      submit: "Send for approval",
      submitted: "Sent to Meta. We will notify you here when it is reviewed.",
      pendingBanner:
        "Under review by Meta. Text and media are locked; name, audience and time can still change.",
      approvedBanner:
        "Approved by Meta. To change text or media, create another campaign.",
      approvedTag: "Approved by Meta",
      lateBanner: "Approved, but the time has passed: choose a new date.",
      rejectedBanner: "Rejected by Meta.",
      statuses: {
        EM_APROVACAO: "Waiting for Meta approval",
        REPROVADA: "Rejected by Meta"
      },
      notice: {
        approved: "Approved by Meta. Sending scheduled for {{when}}.",
        late: "Approved by Meta, but the time has passed. Choose a new date.",
        rejected: "Rejected by Meta: {{reason}}"
      },
      reasons: {
        INCORRECT_CATEGORY:
          "incorrect category. Common with passwords, codes or credentials in the text.",
        INVALID_FORMAT:
          "invalid format. Check variables, links and formatting.",
        ABUSIVE_CONTENT: "content considered abusive or against policy.",
        PROMOTIONAL: "promotional content outside its category.",
        TAG_CONTENT_MISMATCH: "language or category does not match the text.",
        SCAM: "content considered a scam or misleading.",
        REJECTED: "Meta did not give a reason.",
        DISABLED: "template disabled by Meta.",
        DELETED: "the template was deleted at Meta.",
        PENDING_DELETION: "the template is being deleted at Meta.",
        LIMIT_EXCEEDED: "account template limit reached.",
        META_UNAVAILABLE: "could not reach Meta. Send for approval again.",
        SUBMISSION_INTERRUPTED:
          "the submission was interrupted. Send for approval again."
      }
    },
    report: {
      title: "Recipients",
      status: "Status",
      number: "Number",
      reason: "Reason",
      empty: "No recipients yet.",
      all: "All",
      halted: "Campaign stopped automatically: {{reason}}",
      haltReasons: {
        QUALITY_RED: "number quality is red",
        SENDER_RESTRICTED: "number has sending restrictions",
        TEMPLATE_CLASSIFICATION_VIOLATION:
          "template outside its approved category",
        TEMPLATE_PAUSED: "template paused by Meta",
        TEMPLATE_DISABLED: "template disabled by Meta",
        TEMPLATE_NOT_APPROVED: "template not approved",
        TEMPLATE_NOT_SELECTED: "template not selected",
        HIGH_FAILURE_RATE: "too many consecutive failures",
        MISSING_HEADER_MEDIA: "header file is missing"
      },
      statuses: {
        PREPARING: "Queued",
        SENDING: "Sending",
        SENT: "Sent",
        DELIVERED: "Delivered",
        READ: "Read",
        FAILED: "Failed",
        UNCERTAIN: "Uncertain",
        SKIPPED: "Skipped"
      },
      reasons: {
        OPTED_OUT: "asked not to receive",
        INVALID_NUMBER: "invalid number",
        INVALID_TEMPLATE_PARAMS: "empty template variable",
        NO_RESPONSE_FROM_META: "no response from Meta; check before resending",
        INTERRUPTED_WHILE_SENDING:
          "interrupted while sending; check before resending"
      }
    }
  },
  backendErrors: {
    ERR_CAMPAIGN_MESSAGE_REQUIRED: "Write the campaign message.",
    ERR_CAMPAIGN_MESSAGE_VARIABLE:
      "Use only the variables {nome}, {numero} or {email}.",
    ERR_CAMPAIGN_MESSAGE_VARIABLE_EDGE:
      "Meta does not accept a variable at the start or end of the text.",
    ERR_META_TEMPLATE_BODY_TOO_LONG:
      "The message exceeds Meta's 1024-character limit.",
    ERR_CAMPAIGN_CONTACT_LIST_REQUIRED: "Choose the contact list.",
    ERR_CAMPAIGN_SCHEDULE_REQUIRED: "Choose a future date and time.",
    ERR_CAMPAIGN_SEND_WINDOW: "Choose a sending period of up to 12 hours.",
    ERR_CAMPAIGN_NOT_SUBMITTABLE:
      "This campaign was already sent for approval.",
    ERR_CAMPAIGN_NOT_EDITABLE:
      "A running or finished campaign cannot be changed.",
    ERR_CAMPAIGN_CONTENT_LOCKED:
      "Meta already reviewed this media. Create another campaign.",
    ERR_CAMPAIGN_COMPOSED_OFFICIAL_ONLY: "Choose an official API connection.",
    ERR_CAMPAIGN_MEDIA_INVALID:
      "Could not read the file. Send an image or a video.",
    ERR_CAMPAIGN_MEDIA_MISSING:
      "The campaign file was not found. Attach it again.",
    ERR_CAMPAIGN_MEDIA_TOO_LARGE:
      "File too large for Meta: image up to 5 MB, video up to 16 MB.",
    ERR_CAMPAIGN_TEMPLATE_REQUIRED:
      "Choose an approved template to send through the official API.",
    ERR_CAMPAIGN_CONFIRMATION_OFFICIAL:
      "Reply confirmation is not available on the official API.",
    ERR_META_TEMPLATE_NOT_APPROVED:
      "The chosen template is not approved on this connection.",
    ERR_CAMPAIGN_TEMPLATE_UNSUPPORTED:
      "This template uses a feature campaigns do not support yet.",
    ERR_CAMPAIGN_TEMPLATE_PARAMS: "Fill in every template variable."
  }
};

export const campaignsOfficialMessages = { pt, pt_PT: pt, en };
