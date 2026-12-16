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
        error: "Não foi possível ler a saúde do número agora."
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
        error: "Could not read the number health right now."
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
