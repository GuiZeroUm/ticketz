// Dados da referência da API externa v1 e do guia do Servidor MCP.
// Textos ficam em documentation.v1.* e documentation.mcp.* (i18n);
// aqui só contratos, exemplos e a matriz de papéis.

export const V1_BASE_URL = "https://espacowhats.com.br/backend/api/v1";
export const MCP_URL = "https://espacowhats.com.br/backend/mcp";
export const TOKEN_PLACEHOLDER = "ewk_SEU_TOKEN";
export const ROLES = ["user", "admin", "superadmin"];
export const MCP_GUIDE_LINK = "/documentacao#servidor-mcp";
export const API_KEYS_PANEL_PATH = "/api-keys";

const roleRank = { user: 0, admin: 1, superadmin: 2 };
export const roleAllows = (minRole, role) =>
  roleRank[role] >= roleRank[minRole];

const ep = (id, method, path, extra = {}) => ({
  id,
  method,
  path,
  role: "user",
  mode: "both",
  ...extra
});

export const v1Groups = [
  {
    id: "me",
    endpoints: [
      ep("me", "GET", "/me", {
        response: {
          user: {
            id: 7,
            name: "Integração CRM",
            profile: "admin",
            companyId: 5
          },
          apiKey: {
            id: 12,
            name: "Integração CRM",
            prefix: "ewk_ab12cd",
            role: "admin",
            expiresAt: null
          },
          company: { id: 5, name: "Empresa Exemplo", whatsappMode: "normal" }
        }
      })
    ]
  },
  {
    id: "tickets",
    endpoints: [
      ep("ticketsList", "GET", "/tickets", {
        sample: "/tickets?status=open&queueId=2&pageNumber=1",
        response: {
          tickets: [
            {
              id: 456,
              status: "open",
              contactId: 123,
              queueId: 2,
              userId: 7,
              whatsappId: 1,
              lastMessage: "Olá!",
              updatedAt: "2026-12-02T12:00:00.000Z"
            }
          ],
          count: 1,
          hasMore: false
        }
      }),
      ep("ticketsShow", "GET", "/tickets/:id", { sample: "/tickets/456" }),
      ep("ticketsCreate", "POST", "/tickets", {
        body: { contactId: 123, queueId: 2, whatsappId: 1 },
        response: { id: 456, status: "open", contactId: 123, queueId: 2 }
      }),
      ep("ticketsUpdate", "PUT", "/tickets/:id", {
        sample: "/tickets/456",
        body: { status: "closed" }
      })
    ]
  },
  {
    id: "ticketMessages",
    endpoints: [
      ep("ticketMessagesList", "GET", "/tickets/:id/messages", {
        sample: "/tickets/456/messages?pageNumber=1",
        response: {
          messages: [
            {
              id: "3EB0C767D82B4D1E",
              body: "Olá! Como podemos ajudar?",
              fromMe: true,
              mediaType: "chat",
              ack: 2,
              createdAt: "2026-12-02T12:00:00.000Z"
            }
          ],
          count: 1,
          hasMore: false
        }
      }),
      ep("ticketMessagesSend", "POST", "/tickets/:id/messages", {
        sample: "/tickets/456/messages",
        body: { body: "Olá! Como podemos ajudar?" },
        response: { id: "3EB0C767D82B4D1E", ack: 0, fromMe: true }
      }),
      ep("ticketMessagesMedia", "POST", "/tickets/:id/messages", {
        sample: "/tickets/456/messages",
        multipart: { body: "Confira o documento", medias: "@./documento.pdf" }
      }),
      ep("ticketMessagesTemplate", "POST", "/tickets/:id/messages/template", {
        sample: "/tickets/456/messages/template",
        mode: "meta",
        body: {
          name: "boas_vindas",
          language: "pt_BR",
          parameters: ["Maria"]
        }
      })
    ]
  },
  {
    id: "messages",
    endpoints: [
      ep("messagesEdit", "PUT", "/messages/:id", {
        sample: "/messages/3EB0C767D82B4D1E",
        mode: "normal",
        body: { body: "Mensagem corrigida" }
      }),
      ep("messagesDelete", "DELETE", "/messages/:id", {
        sample: "/messages/3EB0C767D82B4D1E",
        mode: "normal"
      }),
      ep("messagesForward", "POST", "/messages/:id/forward", {
        sample: "/messages/3EB0C767D82B4D1E/forward",
        mode: "normal",
        body: { contactId: 124 }
      })
    ]
  },
  {
    id: "chats",
    endpoints: [
      ep("chatsList", "GET", "/chats", {
        response: {
          records: [{ id: 3, title: "Equipe de vendas", unreads: 2 }],
          hasMore: false
        }
      }),
      ep("chatsCreate", "POST", "/chats", {
        body: { title: "Equipe de vendas", users: [{ id: 7 }, { id: 8 }] }
      }),
      ep("chatsMessages", "GET", "/chats/:id/messages", {
        sample: "/chats/3/messages?pageNumber=1"
      }),
      ep("chatsSend", "POST", "/chats/:id/messages", {
        sample: "/chats/3/messages",
        body: { message: "Cliente aguardando retorno no atendimento #456" }
      })
    ]
  },
  {
    id: "contacts",
    endpoints: [
      ep("contactsList", "GET", "/contacts", {
        sample: "/contacts?searchParam=maria&pageNumber=1",
        response: {
          contacts: [
            {
              id: 123,
              name: "Maria Exemplo",
              number: "5568999990000",
              email: "maria@example.com"
            }
          ],
          count: 1,
          hasMore: false
        }
      }),
      ep("contactsShow", "GET", "/contacts/:id", { sample: "/contacts/123" }),
      ep("contactsCreate", "POST", "/contacts", {
        body: {
          name: "Maria Exemplo",
          number: "5568999990000",
          email: "maria@example.com"
        }
      }),
      ep("contactsUpdate", "PUT", "/contacts/:id", {
        sample: "/contacts/123",
        body: { name: "Maria Exemplo da Silva" }
      }),
      ep("contactsDelete", "DELETE", "/contacts/:id", {
        sample: "/contacts/123",
        role: "admin"
      })
    ]
  },
  {
    id: "schedules",
    endpoints: [
      ep("schedulesList", "GET", "/schedules", {
        mode: "normal",
        sample: "/schedules?pageNumber=1"
      }),
      ep("schedulesCreate", "POST", "/schedules", {
        mode: "normal",
        body: {
          body: "Lembrete: sua consulta é amanhã às 10h.",
          sendAt: "2026-12-10T13:00:00.000Z",
          contactId: 123,
          whatsappId: 1
        },
        response: { id: 88, status: "PENDENTE" }
      }),
      ep("schedulesUpdate", "PUT", "/schedules/:id", {
        mode: "normal",
        sample: "/schedules/88",
        body: { sendAt: "2026-12-10T14:00:00.000Z" }
      }),
      ep("schedulesDelete", "DELETE", "/schedules/:id", {
        mode: "normal",
        sample: "/schedules/88"
      })
    ]
  },
  {
    id: "queues",
    endpoints: [
      ep("queuesList", "GET", "/queues", {
        response: [{ id: 2, name: "Suporte", color: "#1E88E5" }]
      }),
      ep("queuesCreate", "POST", "/queues", {
        role: "admin",
        body: {
          name: "Suporte",
          color: "#1E88E5",
          greetingMessage: "Olá! Em que podemos ajudar?"
        }
      }),
      ep("queuesUpdate", "PUT", "/queues/:id", {
        role: "admin",
        sample: "/queues/2",
        body: { name: "Suporte técnico" }
      }),
      ep("queuesDelete", "DELETE", "/queues/:id", {
        role: "admin",
        sample: "/queues/2"
      }),
      ep("queuesOptions", "GET", "/queues/:id/options", {
        role: "admin",
        sample: "/queues/2/options"
      }),
      ep("queuesOptionsCreate", "POST", "/queues/:id/options", {
        role: "admin",
        sample: "/queues/2/options",
        body: {
          option: "1",
          title: "Financeiro",
          message: "Aguarde um momento."
        }
      }),
      ep("queuesFlow", "GET", "/queues/:id/flow", {
        role: "admin",
        sample: "/queues/2/flow"
      }),
      ep("queuesFlowUpdate", "PUT", "/queues/:id/flow", {
        role: "admin",
        sample: "/queues/2/flow",
        body: { nodes: [], edges: [] }
      })
    ]
  },
  {
    id: "tags",
    endpoints: [
      ep("tagsList", "GET", "/tags", {
        response: [{ id: 4, name: "VIP", color: "#E53935" }]
      }),
      ep("tagsCreate", "POST", "/tags", {
        role: "admin",
        body: { name: "VIP", color: "#E53935" }
      }),
      ep("tagsUpdate", "PUT", "/tags/:id", {
        role: "admin",
        sample: "/tags/4",
        body: { name: "Cliente VIP" }
      }),
      ep("tagsDelete", "DELETE", "/tags/:id", {
        role: "admin",
        sample: "/tags/4"
      })
    ]
  },
  {
    id: "quickMessages",
    endpoints: [
      ep("quickMessagesList", "GET", "/quick-messages"),
      ep("quickMessagesCreate", "POST", "/quick-messages", {
        body: { shortcode: "saudacao", message: "Olá! Em que posso ajudar?" }
      }),
      ep("quickMessagesUpdate", "PUT", "/quick-messages/:id", {
        sample: "/quick-messages/9",
        body: { message: "Olá! Tudo bem? Em que posso ajudar?" }
      }),
      ep("quickMessagesDelete", "DELETE", "/quick-messages/:id", {
        sample: "/quick-messages/9"
      })
    ]
  },
  {
    id: "whatsapps",
    endpoints: [
      ep("whatsappsList", "GET", "/whatsapps", {
        response: [
          { id: 1, name: "Atendimento", status: "CONNECTED", isDefault: true }
        ]
      }),
      ep("whatsappsShow", "GET", "/whatsapps/:id", {
        role: "admin",
        sample: "/whatsapps/1"
      })
    ]
  },
  {
    id: "users",
    endpoints: [
      ep("usersList", "GET", "/users", { role: "admin" }),
      ep("usersCreate", "POST", "/users", {
        role: "admin",
        body: {
          name: "Ana Atendente",
          email: "ana@example.com",
          password: "SenhaForte#2026",
          profile: "user",
          queueIds: [2]
        }
      }),
      ep("usersUpdate", "PUT", "/users/:id", {
        role: "admin",
        sample: "/users/8",
        body: { queueIds: [2, 3] }
      }),
      ep("usersDelete", "DELETE", "/users/:id", {
        role: "admin",
        sample: "/users/8"
      })
    ]
  },
  {
    id: "settings",
    endpoints: [
      ep("settingsList", "GET", "/settings", { role: "admin" }),
      ep("settingsUpdate", "PUT", "/settings/:key", {
        role: "admin",
        sample: "/settings/userRating",
        body: { value: "enabled" }
      })
    ]
  },
  {
    id: "adminCompanies",
    endpoints: [
      ep("companiesList", "GET", "/admin/companies", {
        role: "superadmin",
        sample: "/admin/companies?pageNumber=1"
      }),
      ep("companiesCreate", "POST", "/admin/companies", {
        role: "superadmin",
        body: {
          name: "Empresa Exemplo",
          email: "contato@example.com",
          planId: 2,
          whatsappMode: "normal",
          dueDate: "2027-01-31"
        }
      }),
      ep("companiesUpdate", "PUT", "/admin/companies/:id", {
        role: "superadmin",
        sample: "/admin/companies/5",
        body: { planId: 3 }
      }),
      ep("companiesDelete", "DELETE", "/admin/companies/:id", {
        role: "superadmin",
        sample: "/admin/companies/5"
      })
    ]
  },
  {
    id: "adminPlans",
    endpoints: [
      ep("plansList", "GET", "/admin/plans", { role: "superadmin" }),
      ep("plansCreate", "POST", "/admin/plans", {
        role: "superadmin",
        body: {
          name: "Profissional",
          users: 10,
          connections: 3,
          queues: 5,
          amount: "199.90"
        }
      }),
      ep("plansUpdate", "PUT", "/admin/plans/:id", {
        role: "superadmin",
        sample: "/admin/plans/3",
        body: { amount: "219.90" }
      }),
      ep("plansDelete", "DELETE", "/admin/plans/:id", {
        role: "superadmin",
        sample: "/admin/plans/3"
      })
    ]
  }
];

// Valores: full (tudo), own (só o que o atendente vê na tela), read (leitura),
// none (sem acesso).
export const roleMatrix = [
  { group: "me", user: "full", admin: "full", superadmin: "full" },
  { group: "tickets", user: "own", admin: "full", superadmin: "full" },
  { group: "ticketMessages", user: "own", admin: "full", superadmin: "full" },
  { group: "messages", user: "own", admin: "full", superadmin: "full" },
  { group: "chats", user: "own", admin: "own", superadmin: "own" },
  { group: "contacts", user: "write", admin: "full", superadmin: "full" },
  { group: "schedules", user: "own", admin: "full", superadmin: "full" },
  { group: "queues", user: "read", admin: "full", superadmin: "full" },
  { group: "tags", user: "read", admin: "full", superadmin: "full" },
  { group: "quickMessages", user: "own", admin: "full", superadmin: "full" },
  { group: "whatsapps", user: "read", admin: "read", superadmin: "read" },
  { group: "users", user: "none", admin: "full", superadmin: "full" },
  { group: "settings", user: "none", admin: "full", superadmin: "full" },
  { group: "adminCompanies", user: "none", admin: "none", superadmin: "full" },
  { group: "adminPlans", user: "none", admin: "none", superadmin: "full" }
];

export const groupAnchor = id => `v1-${id}`;

const fillPath = endpoint => endpoint.sample || endpoint.path;

export function v1Curl(endpoint) {
  const lines = [
    `curl --request ${endpoint.method} \\`,
    `  --url '${V1_BASE_URL}${fillPath(endpoint)}' \\`,
    `  --header 'Authorization: Bearer ${TOKEN_PLACEHOLDER}'`
  ];
  if (endpoint.multipart) {
    Object.entries(endpoint.multipart).forEach(([key, value]) =>
      lines.push(`  --form '${key}=${value}'`)
    );
  } else if (endpoint.body) {
    lines.push(`  --header 'Content-Type: application/json'`);
    lines.push(`  --data '${JSON.stringify(endpoint.body, null, 2)}'`);
  }
  return lines
    .map((line, index) =>
      index < lines.length - 1 && !line.endsWith("\\") ? `${line} \\` : line
    )
    .join("\n");
}

export const meCurl = v1Curl(v1Groups[0].endpoints[0]);

export const claudeCodeCommand = `claude mcp add --transport http espaco-whats ${MCP_URL} --header "Authorization: Bearer ${TOKEN_PLACEHOLDER}"`;

export const mcpHttpConfig = JSON.stringify(
  {
    mcpServers: {
      "espaco-whats": {
        type: "http",
        url: MCP_URL,
        headers: { Authorization: `Bearer ${TOKEN_PLACEHOLDER}` }
      }
    }
  },
  null,
  2
);

// Para versões do Claude Desktop que só aceitam servidores locais (stdio).
export const mcpRemoteConfig = JSON.stringify(
  {
    mcpServers: {
      "espaco-whats": {
        command: "npx",
        args: [
          "-y",
          "mcp-remote",
          MCP_URL,
          "--header",
          // Variável expandida pelo mcp-remote, não pelo JavaScript.
          // eslint-disable-next-line no-template-curly-in-string
          "Authorization:${AUTH_HEADER}"
        ],
        env: { AUTH_HEADER: `Bearer ${TOKEN_PLACEHOLDER}` }
      }
    }
  },
  null,
  2
);

export const mcpToolsListCurl = `curl --request POST \\
  --url '${MCP_URL}' \\
  --header 'Authorization: Bearer ${TOKEN_PLACEHOLDER}' \\
  --header 'Content-Type: application/json' \\
  --header 'Accept: application/json, text/event-stream' \\
  --data '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'`;

// Ferramentas MCP por papel mínimo. mode: both | normal | meta.
const tool = (name, area, extra = {}) => ({
  name,
  area,
  mode: "both",
  ...extra
});

export const mcpTools = {
  user: [
    tool("get_espaco_whats_context", "context"),
    tool("get_me", "context"),
    tool("list_tickets", "tickets"),
    tool("get_ticket", "tickets"),
    tool("create_ticket", "tickets"),
    tool("update_ticket", "tickets"),
    tool("list_conversations", "tickets"),
    tool("read_conversation", "tickets"),
    tool("read_conversations", "tickets"),
    tool("list_ticket_messages", "messages"),
    tool("send_message", "messages"),
    tool("send_template_message", "messages", { mode: "meta" }),
    tool("edit_message", "messages", { mode: "normal" }),
    tool("delete_message", "messages", { mode: "normal" }),
    tool("forward_message", "messages", { mode: "normal" }),
    tool("list_chats", "chats"),
    tool("read_chat", "chats"),
    tool("create_chat", "chats"),
    tool("send_chat_message", "chats"),
    tool("list_contacts", "contacts"),
    tool("get_contact", "contacts"),
    tool("create_contact", "contacts"),
    tool("update_contact", "contacts"),
    tool("list_schedules", "schedules", { mode: "normal" }),
    tool("preview_schedule", "schedules", { mode: "normal" }),
    tool("create_schedule", "schedules", { mode: "normal" }),
    tool("update_schedule", "schedules", { mode: "normal" }),
    tool("delete_schedule", "schedules", { mode: "normal" }),
    tool("list_queues", "queues"),
    tool("list_tags", "tags"),
    tool("list_quick_messages", "quickMessages"),
    tool("create_quick_message", "quickMessages"),
    tool("update_quick_message", "quickMessages"),
    tool("delete_quick_message", "quickMessages"),
    tool("list_whatsapps", "whatsapps")
  ],
  admin: [
    tool("get_conversation_stats", "reports"),
    tool("get_attendant_metrics", "reports"),
    tool("delete_contact", "contacts"),
    tool("create_queue", "queues"),
    tool("update_queue", "queues"),
    tool("delete_queue", "queues"),
    tool("list_queue_options", "queues"),
    tool("save_queue_option", "queues"),
    tool("get_queue_flow", "queues"),
    tool("update_queue_flow", "queues"),
    tool("create_tag", "tags"),
    tool("update_tag", "tags"),
    tool("delete_tag", "tags"),
    tool("get_whatsapp", "whatsapps"),
    tool("list_users", "users"),
    tool("create_user", "users"),
    tool("update_user", "users"),
    tool("delete_user", "users"),
    tool("list_settings", "settings"),
    tool("update_setting", "settings")
  ],
  superadmin: [
    tool("list_companies", "companies"),
    tool("get_company", "companies"),
    tool("create_company", "companies"),
    tool("update_company", "companies"),
    tool("delete_company", "companies"),
    tool("list_plans", "plans"),
    tool("create_plan", "plans"),
    tool("update_plan", "plans"),
    tool("delete_plan", "plans")
  ]
};
