// Overlay merged by ./index.js. Referência da API externa v1 (/api) e guia do
// Servidor MCP (/documentacao#servidor-mcp). Como o restante do portal de
// documentação, o texto é publicado em português e os demais idiomas caem no
// fallback (pt).
const pt = {
  documentation: {
    chapters: { "servidor-mcp": "Servidor MCP" },
    apiViews: {
      label: "Visualização da referência",
      v1: "API externa v1",
      openapi: "Referência OpenAPI completa"
    },
    roles: {
      user: "user · Atendente",
      admin: "admin · Administrador",
      superadmin: "superadmin · Superadministrador"
    },
    roleShort: { user: "user", admin: "admin", superadmin: "superadmin" },
    modes: {
      both: "Oficial e não oficial",
      normal: "Só não oficial (Baileys)",
      meta: "Só oficial (Meta Cloud API)"
    },
    v1: {
      title: "API externa v1",
      lead: "Integre seu sistema ao Espaço Whats com uma chave de API ewk_. Cada chave tem um papel (user, admin ou superadmin) e só enxerga os dados da própria empresa.",
      baseTitle: "URL base",
      baseText:
        "Todas as rotas abaixo são relativas a esta URL. Respostas e corpos são JSON (exceto envio de arquivos, em multipart/form-data).",
      authTitle: "Autenticação",
      authText:
        "Envie a chave no cabeçalho Authorization em toda requisição. A chave é criada no painel, em Chaves de API, e o token completo aparece uma única vez. Guarde-o no servidor da sua integração, nunca no navegador ou no app do cliente.",
      authErrors:
        "Chave ausente, inválida, expirada ou revogada retorna 401. Papel insuficiente retorna 403. O excesso de requisições retorna 429 com o cabeçalho Retry-After.",
      firstCall: "Teste a chave com /me",
      panelLink: "Criar chave no painel",
      mcpLink: "Usar com Claude (Servidor MCP)",
      mcpCallout:
        "As mesmas chaves ewk_ conectam Claude Code, Claude Desktop e outros clientes MCP. As ferramentas disponíveis seguem o papel da chave.",
      rolesTitle: "Papéis e permissões",
      rolesLead:
        "O papel é escolhido ao criar a chave. O backend aplica as regras em toda chamada; o painel só oferece superadmin a quem é superadministrador da plataforma.",
      rolesHeader: "Grupo de endpoints",
      access: {
        full: "Completo",
        own: "Só os próprios",
        write: "Ler e editar",
        read: "Leitura",
        none: "Sem acesso"
      },
      roleNotes: [
        "user (Atendente): age como um atendente. Vê e responde atendimentos das filas a que tem acesso, conversa no chat interno, cadastra contatos, cria agendamentos e mensagens rápidas próprias. Lê filas, etiquetas e o status das conexões.",
        "admin (Administrador da empresa): tudo do atendente, em toda a empresa, mais filas e fluxos, etiquetas, usuários, configurações e detalhes das conexões.",
        "superadmin (Superadministrador da plataforma): tudo do administrador mais /admin/companies e /admin/plans. Só pode ser criado por um superadministrador da empresa da plataforma."
      ],
      tenantTitle: "Isolamento entre empresas",
      tenant:
        "A empresa vem sempre da chave, nunca do corpo ou da URL. Trocar um ID na requisição não dá acesso a dados de outra empresa: o recurso simplesmente não é encontrado (404). Mesmo a chave superadmin acessa atendimentos, mensagens e contatos apenas da própria empresa; outras empresas só pelos endpoints /admin.",
      sessionNote:
        "A API nunca devolve credenciais de sessão do WhatsApp nem permite criar, reiniciar ou desconectar conexões. Isso continua só no painel.",
      modesTitle: "Modo oficial × não oficial",
      modesLead:
        "Cada empresa opera em um modo de WhatsApp. A API é a mesma; alguns recursos existem só em um dos modos.",
      modesHeader: [
        "Recurso",
        "Não oficial (Baileys)",
        "Oficial (Meta Cloud API)"
      ],
      modesRows: [
        [
          "Texto livre em atendimento",
          "Sim, a qualquer momento",
          "Só dentro da janela de 24 h após a última mensagem do cliente. Fora dela: 400 ERR_META_WINDOW_CLOSED"
        ],
        [
          "Templates aprovados (/messages/template)",
          "Não se aplica",
          "Sim. Use para reabrir a conversa fora da janela"
        ],
        [
          "Editar, apagar e encaminhar mensagem",
          "Sim",
          "Não. Retorna ERR_WAPP_OFFICIAL_MODE_NOT_SUPPORTED"
        ],
        [
          "Agendamentos (/schedules)",
          "Sim, com cadência entre envios",
          "Não. Retorna ERR_WAPP_OFFICIAL_MODE_NOT_SUPPORTED"
        ],
        [
          "Mídia (imagem, áudio, documento)",
          "Sim",
          "Sim, nos formatos e tamanhos aceitos pela Meta"
        ],
        ["Leitura de atendimentos, contatos, chat interno", "Sim", "Sim"]
      ],
      errorsTitle: "Códigos de erro dos modos",
      errors: [
        {
          code: "ERR_META_WINDOW_CLOSED",
          text: "Modo oficial: a janela de 24 h está fechada. Envie um template aprovado e aguarde a resposta do cliente para voltar ao texto livre."
        },
        {
          code: "ERR_WAPP_OFFICIAL_MODE_NOT_SUPPORTED",
          text: "Modo oficial: o recurso só existe no não oficial (editar, apagar, encaminhar, agendamentos). Não repita a chamada."
        },
        {
          code: "ERR_WAPP_NOT_INITIALIZED",
          text: "Modo não oficial: a conexão do WhatsApp não está conectada. Confira GET /whatsapps antes de enviar."
        }
      ],
      antiBanTitle: "Boas práticas no não oficial (anti-ban e limites)",
      antiBan: [
        "Responda conversas existentes; evite abrir atendimentos com números que nunca falaram com a empresa.",
        "Espalhe os envios: deixe intervalo de vários segundos entre mensagens da mesma conexão e evite rajadas.",
        "Não use a API para disparo em massa nem para validar listas de números: cada contato novo é verificado no WhatsApp.",
        "Respeite o 429: aguarde o tempo de Retry-After antes de tentar de novo. Os limites valem por chave e por empresa.",
        "Antes de enviar, confira se a conexão está CONNECTED em GET /whatsapps.",
        "Envio não é idempotente: após timeout, consulte as mensagens do atendimento antes de repetir."
      ],
      endpointsTitle: "Endpoints",
      endpointsLead:
        "Exemplos prontos para copiar. Troque ewk_SEU_TOKEN pela sua chave e os IDs pelos da sua empresa. Todos os dados são fictícios.",
      minRole: "Papel mínimo",
      mode: "Modo",
      request: "Requisição",
      response: "Resposta de exemplo",
      contractNote:
        "Os campos acompanham a versão publicada do backend. Em caso de divergência, vale a resposta do servidor.",
      groups: {
        me: {
          title: "/me",
          text: "Identifica a chave, o usuário e a empresa. Use para validar a configuração."
        },
        tickets: {
          title: "/tickets",
          text: "Lista, abre, consulta, transfere e encerra atendimentos. user vê só as filas a que tem acesso."
        },
        ticketMessages: {
          title: "/tickets/:id/messages",
          text: "Histórico e envio de mensagens no atendimento: texto, mídia e templates do oficial."
        },
        messages: {
          title: "/messages/:id",
          text: "Edita, apaga ou encaminha uma mensagem já enviada. Só no modo não oficial."
        },
        chats: {
          title: "/chats",
          text: "Chat interno entre usuários da empresa. Não passa pelo WhatsApp."
        },
        contacts: {
          title: "/contacts",
          text: "Cadastro de contatos. A criação verifica o número no WhatsApp: não use para importar listas grandes."
        },
        schedules: {
          title: "/schedules",
          text: "Mensagens agendadas. Só no modo não oficial; no oficial retorna ERR_WAPP_OFFICIAL_MODE_NOT_SUPPORTED."
        },
        queues: {
          title: "/queues",
          text: "Filas, opções do menu (/options) e fluxo de atendimento (/flow)."
        },
        tags: {
          title: "/tags",
          text: "Etiquetas usadas em atendimentos e contatos."
        },
        quickMessages: {
          title: "/quick-messages",
          text: "Mensagens rápidas (atalhos de resposta). user gerencia as próprias."
        },
        whatsapps: {
          title: "/whatsapps",
          text: "Status das conexões. Nunca devolve credenciais de sessão; criar, ler QR Code, reiniciar ou desconectar fica só no painel."
        },
        users: {
          title: "/users",
          text: "Usuários da empresa, perfis e filas."
        },
        settings: {
          title: "/settings",
          text: "Configurações da empresa. Chaves globais da plataforma não aparecem aqui."
        },
        adminCompanies: {
          title: "/admin/companies",
          text: "Empresas da plataforma: criar, alterar plano/modo, suspender e remover. Exclusivo superadmin."
        },
        adminPlans: {
          title: "/admin/plans",
          text: "Planos da plataforma e seus limites. Exclusivo superadmin."
        }
      },
      endpoints: {
        me: "Dados da chave, do usuário que ela representa e da empresa",
        ticketsList:
          "Listar atendimentos (filtros: status, queueId, pageNumber)",
        ticketsShow: "Consultar um atendimento",
        ticketsCreate: "Abrir atendimento para um contato",
        ticketsUpdate: "Atualizar atendimento (status, fila, responsável)",
        ticketMessagesList: "Listar mensagens do atendimento",
        ticketMessagesSend: "Enviar texto",
        ticketMessagesMedia:
          "Enviar arquivo (multipart/form-data, campo medias)",
        ticketMessagesTemplate: "Enviar template aprovado (oficial)",
        messagesEdit: "Editar mensagem enviada",
        messagesDelete: "Apagar mensagem para todos",
        messagesForward: "Encaminhar mensagem para um contato",
        chatsList: "Listar conversas do chat interno",
        chatsCreate: "Criar conversa interna",
        chatsMessages: "Listar mensagens da conversa interna",
        chatsSend: "Enviar mensagem no chat interno",
        contactsList: "Listar e buscar contatos",
        contactsShow: "Consultar contato",
        contactsCreate: "Cadastrar contato",
        contactsUpdate: "Atualizar contato",
        contactsDelete: "Remover contato",
        schedulesList: "Listar agendamentos",
        schedulesCreate: "Criar agendamento",
        schedulesUpdate: "Alterar agendamento pendente",
        schedulesDelete: "Cancelar agendamento",
        queuesList: "Listar filas",
        queuesCreate: "Criar fila",
        queuesUpdate: "Alterar fila",
        queuesDelete: "Remover fila",
        queuesOptions: "Listar opções do menu da fila",
        queuesOptionsCreate: "Criar opção do menu da fila",
        queuesFlow: "Consultar fluxo da fila",
        queuesFlowUpdate: "Salvar fluxo da fila",
        tagsList: "Listar etiquetas",
        tagsCreate: "Criar etiqueta",
        tagsUpdate: "Alterar etiqueta",
        tagsDelete: "Remover etiqueta",
        quickMessagesList: "Listar mensagens rápidas",
        quickMessagesCreate: "Criar mensagem rápida",
        quickMessagesUpdate: "Alterar mensagem rápida",
        quickMessagesDelete: "Remover mensagem rápida",
        whatsappsList: "Listar conexões e status",
        whatsappsShow: "Detalhes de uma conexão (sem sessão)",
        usersList: "Listar usuários",
        usersCreate: "Criar usuário",
        usersUpdate: "Alterar usuário",
        usersDelete: "Remover usuário",
        settingsList: "Listar configurações da empresa",
        settingsUpdate: "Alterar uma configuração",
        companiesList: "Listar empresas",
        companiesCreate: "Criar empresa",
        companiesUpdate: "Alterar empresa",
        companiesDelete: "Remover empresa",
        plansList: "Listar planos",
        plansCreate: "Criar plano",
        plansUpdate: "Alterar plano",
        plansDelete: "Remover plano"
      }
    },
    mcp: {
      title: "Servidor MCP do Espaço Whats",
      lead: "Conecte Claude Code, Claude Desktop e outros clientes MCP ao Espaço Whats. O assistente consulta atendimentos, responde clientes, organiza contatos e agenda mensagens com as permissões da sua chave.",
      urlTitle: "Endereço do servidor",
      urlText:
        "Transporte Streamable HTTP (POST). Autenticação: Authorization: Bearer ewk_SEU_TOKEN, a mesma chave da API externa v1.",
      stepsTitle: "Como conectar",
      steps: [
        {
          title: "Gere a chave no painel",
          text: "Entre como administrador e abra Chaves de API (menu Automação ou Configurações → Canais). Clique em Nova chave, dê um nome (ex.: Claude da equipe) e escolha o papel: user para atendimento, admin para gestão da empresa ou superadmin para gestão da plataforma (só aparece para superadministradores)."
        },
        {
          title: "Copie o token ewk_",
          text: "O token completo aparece uma única vez. Copie e guarde em local seguro. Se perder, revogue a chave e crie outra."
        },
        {
          title: "Adicione o servidor ao seu cliente",
          text: "Use um dos exemplos abaixo, trocando ewk_SEU_TOKEN pelo token copiado."
        },
        {
          title: "Teste",
          text: 'Peça ao assistente: "Liste meus atendimentos abertos no Espaço Whats". As ferramentas exibidas dependem do papel da chave.'
        }
      ],
      claudeCodeTitle: "Claude Code",
      claudeCodeText:
        "Rode no terminal. Para disponibilizar em todos os projetos, adicione --scope user. Depois confira com claude mcp list ou /mcp dentro do Claude Code.",
      desktopTitle: "Claude Desktop e clientes MCP HTTP",
      desktopText:
        "Clientes que aceitam servidores HTTP remotos com cabeçalhos (como o arquivo .mcp.json do Claude Code e outros clientes MCP) usam este bloco:",
      desktopRemoteText:
        "Se a sua versão do Claude Desktop só aceita servidores locais em claude_desktop_config.json, use a ponte mcp-remote (requer Node.js) e reinicie o aplicativo:",
      testTitle: "Teste direto com cURL",
      testText:
        "Lista as ferramentas liberadas para a sua chave. Útil para conferir o papel e a conexão sem abrir um cliente MCP.",
      toolsTitle: "Ferramentas por papel",
      toolsLead:
        "Cada papel herda as ferramentas do anterior. O servidor só lista (tools/list) e só executa o que o papel da chave permite; a empresa vem sempre da chave.",
      toolsInherit: "Inclui todas as ferramentas de {{role}}.",
      toolHeader: ["Ferramenta", "O que faz", "Modo"],
      areas: {
        context: "Contexto",
        tickets: "Atendimentos",
        messages: "Mensagens",
        chats: "Chat interno",
        contacts: "Contatos",
        schedules: "Agendamentos",
        queues: "Filas e fluxos",
        tags: "Etiquetas",
        quickMessages: "Mensagens rápidas",
        whatsapps: "Conexões",
        reports: "Indicadores",
        users: "Usuários",
        settings: "Configurações",
        companies: "Empresas",
        plans: "Planos"
      },
      tools: {
        get_espaco_whats_context:
          "Contexto da empresa, papel da chave, limites e recursos disponíveis no modo atual",
        get_me: "Usuário, chave e empresa conectados",
        list_tickets: "Lista atendimentos com filtros de status e fila",
        get_ticket: "Detalhes de um atendimento",
        create_ticket: "Abre atendimento para um contato existente",
        update_ticket: "Transfere, aceita ou encerra atendimento",
        list_conversations: "Metadados de conversas para triagem",
        read_conversation: "Lê uma conversa paginada",
        read_conversations: "Lê várias conversas de uma vez, com limites",
        list_ticket_messages: "Histórico de mensagens de um atendimento",
        send_message:
          "Envia texto em atendimento (oficial: dentro da janela de 24 h)",
        send_template_message: "Envia template aprovado pela Meta",
        edit_message: "Edita mensagem enviada",
        delete_message: "Apaga mensagem para todos",
        forward_message: "Encaminha mensagem para um contato",
        list_chats: "Lista conversas do chat interno",
        read_chat: "Lê mensagens do chat interno",
        create_chat: "Cria conversa interna com colegas",
        send_chat_message: "Envia mensagem no chat interno",
        list_contacts: "Busca contatos",
        get_contact: "Detalhes de um contato",
        create_contact: "Cadastra contato",
        update_contact: "Atualiza contato",
        list_schedules: "Lista agendamentos",
        preview_schedule:
          "Simula um agendamento e devolve o token de confirmação",
        create_schedule: "Cria agendamento confirmado",
        update_schedule: "Altera agendamento pendente",
        delete_schedule: "Cancela agendamento",
        list_queues: "Lista filas",
        list_tags: "Lista etiquetas",
        list_quick_messages: "Lista mensagens rápidas",
        create_quick_message: "Cria mensagem rápida",
        update_quick_message: "Altera mensagem rápida",
        delete_quick_message: "Remove mensagem rápida",
        list_whatsapps: "Status das conexões (sem dados de sessão)",
        get_conversation_stats: "Indicadores agregados de atendimento",
        get_attendant_metrics: "Métricas por atendente",
        delete_contact: "Remove contato",
        create_queue: "Cria fila",
        update_queue: "Altera fila",
        delete_queue: "Remove fila",
        list_queue_options: "Lista opções do menu da fila",
        save_queue_option: "Cria ou altera opção do menu da fila",
        get_queue_flow: "Lê o fluxo da fila",
        update_queue_flow: "Salva o fluxo da fila",
        create_tag: "Cria etiqueta",
        update_tag: "Altera etiqueta",
        delete_tag: "Remove etiqueta",
        get_whatsapp: "Detalhes de uma conexão (sem dados de sessão)",
        list_users: "Lista usuários",
        create_user: "Cria usuário",
        update_user: "Altera usuário",
        delete_user: "Remove usuário",
        list_settings: "Lista configurações da empresa",
        update_setting: "Altera configuração da empresa",
        list_companies: "Lista empresas da plataforma",
        get_company: "Detalhes de uma empresa",
        create_company: "Cria empresa",
        update_company: "Altera plano, modo ou situação da empresa",
        delete_company: "Remove empresa",
        list_plans: "Lista planos",
        create_plan: "Cria plano",
        update_plan: "Altera plano",
        delete_plan: "Remove plano"
      },
      safetyTitle: "Segurança e limites",
      safety: [
        "A chave age com o papel escolhido. Prefira user para assistentes de atendimento e reserve admin/superadmin para quem administra.",
        "Ferramentas que enviam mensagens ou alteram dados pedem confirmação no cliente MCP. Agendamentos exigem prévia (preview_schedule) antes de criar.",
        "No modo não oficial valem os mesmos limites anti-ban da API: intervalo entre envios, teto por conexão e 429 com Retry-After.",
        "Conexões do WhatsApp (QR Code, sessão, reiniciar, desconectar) não são expostas por nenhuma ferramenta, para nenhum papel.",
        "Revogue a chave no painel para desconectar o cliente na hora."
      ],
      chatgptNote:
        "O conector do ChatGPT continua usando OAuth na tela Automação → ChatGPT. Para Claude e demais clientes MCP, use a chave ewk_.",
      apiLink: "Referência da API externa v1"
    },
    v1Footer: "Referência da API externa v1 do Espaço Whats."
  }
};

export const documentationApiV1Messages = { pt };
