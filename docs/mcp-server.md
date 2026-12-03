# Servidor MCP do Espaço Whats

Conecte Claude Code, Claude Desktop e outros clientes MCP ao Espaço Whats. O assistente consulta atendimentos, responde clientes, organiza contatos e agenda mensagens com as permissões da sua chave de API.

O mesmo guia está publicado no portal em **`/documentacao#servidor-mcp`**. A referência da API externa v1 está em [`docs/api-v1.md`](api-v1.md) e em **`/api`**.

## Endereço do servidor

```
https://espacowhats.com.br/backend/mcp
```

- Transporte: **Streamable HTTP** (`POST`).
- Autenticação: `Authorization: Bearer ewk_SEU_TOKEN` — a mesma chave da API externa v1.
- O conector do ChatGPT continua usando OAuth (tela Automação → ChatGPT). Para Claude e demais clientes MCP, use a chave `ewk_`.

## Como conectar

1. **Gere a chave no painel.** Entre como administrador e abra **Chaves de API** (menu Automação ou Configurações → Canais). Clique em **Nova chave**, dê um nome (ex.: "Claude da equipe") e escolha o papel:
   - `user` — atendimento;
   - `admin` — gestão da empresa;
   - `superadmin` — gestão da plataforma (só aparece para superadministradores).
2. **Copie o token `ewk_`.** Ele aparece uma única vez. Se perder, revogue a chave e crie outra.
3. **Adicione o servidor ao seu cliente** com um dos exemplos abaixo, trocando `ewk_SEU_TOKEN` pelo token copiado.
4. **Teste:** peça ao assistente "Liste meus atendimentos abertos no Espaço Whats". As ferramentas exibidas dependem do papel da chave.

### Claude Code

```bash
claude mcp add --transport http espaco-whats https://espacowhats.com.br/backend/mcp --header "Authorization: Bearer ewk_SEU_TOKEN"
```

Para disponibilizar em todos os projetos, adicione `--scope user`. Confira com `claude mcp list` ou `/mcp` dentro do Claude Code.

### Claude Desktop e clientes MCP HTTP

Clientes que aceitam servidores HTTP remotos com cabeçalhos (como o arquivo `.mcp.json` do Claude Code e outros clientes MCP):

```json
{
  "mcpServers": {
    "espaco-whats": {
      "type": "http",
      "url": "https://espacowhats.com.br/backend/mcp",
      "headers": {
        "Authorization": "Bearer ewk_SEU_TOKEN"
      }
    }
  }
}
```

Se a sua versão do Claude Desktop só aceita servidores locais em `claude_desktop_config.json`, use a ponte `mcp-remote` (requer Node.js) e reinicie o aplicativo:

```json
{
  "mcpServers": {
    "espaco-whats": {
      "command": "npx",
      "args": [
        "-y",
        "mcp-remote",
        "https://espacowhats.com.br/backend/mcp",
        "--header",
        "Authorization:${AUTH_HEADER}"
      ],
      "env": {
        "AUTH_HEADER": "Bearer ewk_SEU_TOKEN"
      }
    }
  }
}
```

### Teste direto com cURL

Lista as ferramentas liberadas para a sua chave:

```bash
curl --request POST \
  --url 'https://espacowhats.com.br/backend/mcp' \
  --header 'Authorization: Bearer ewk_SEU_TOKEN' \
  --header 'Content-Type: application/json' \
  --header 'Accept: application/json, text/event-stream' \
  --data '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'
```

## Ferramentas por papel

Cada papel herda as ferramentas do anterior. O servidor só lista (`tools/list`) e só executa o que o papel da chave permite; a empresa vem sempre da chave.

### `user` — Atendente

| Ferramenta                 | Área              | O que faz                                                                         | Modo                  |
| -------------------------- | ----------------- | --------------------------------------------------------------------------------- | --------------------- |
| `get_espaco_whats_context` | Contexto          | Contexto da empresa, papel da chave, limites e recursos disponíveis no modo atual | oficial e não oficial |
| `get_me`                   | Contexto          | Usuário, chave e empresa conectados                                               | oficial e não oficial |
| `list_tickets`             | Atendimentos      | Lista atendimentos com filtros de status e fila                                   | oficial e não oficial |
| `get_ticket`               | Atendimentos      | Detalhes de um atendimento                                                        | oficial e não oficial |
| `create_ticket`            | Atendimentos      | Abre atendimento para um contato existente                                        | oficial e não oficial |
| `update_ticket`            | Atendimentos      | Transfere, aceita ou encerra atendimento                                          | oficial e não oficial |
| `list_conversations`       | Atendimentos      | Metadados de conversas para triagem                                               | oficial e não oficial |
| `read_conversation`        | Atendimentos      | Lê uma conversa paginada                                                          | oficial e não oficial |
| `read_conversations`       | Atendimentos      | Lê várias conversas de uma vez, com limites                                       | oficial e não oficial |
| `list_ticket_messages`     | Mensagens         | Histórico de mensagens de um atendimento                                          | oficial e não oficial |
| `send_message`             | Mensagens         | Envia texto em atendimento (oficial: dentro da janela de 24 h)                    | oficial e não oficial |
| `send_template_message`    | Mensagens         | Envia template aprovado pela Meta                                                 | **só oficial**        |
| `edit_message`             | Mensagens         | Edita mensagem enviada                                                            | **só não oficial**    |
| `delete_message`           | Mensagens         | Apaga mensagem para todos                                                         | **só não oficial**    |
| `forward_message`          | Mensagens         | Encaminha mensagem para um contato                                                | **só não oficial**    |
| `list_chats`               | Chat interno      | Lista conversas do chat interno                                                   | oficial e não oficial |
| `read_chat`                | Chat interno      | Lê mensagens do chat interno                                                      | oficial e não oficial |
| `create_chat`              | Chat interno      | Cria conversa interna com colegas                                                 | oficial e não oficial |
| `send_chat_message`        | Chat interno      | Envia mensagem no chat interno                                                    | oficial e não oficial |
| `list_contacts`            | Contatos          | Busca contatos                                                                    | oficial e não oficial |
| `get_contact`              | Contatos          | Detalhes de um contato                                                            | oficial e não oficial |
| `create_contact`           | Contatos          | Cadastra contato                                                                  | oficial e não oficial |
| `update_contact`           | Contatos          | Atualiza contato                                                                  | oficial e não oficial |
| `list_schedules`           | Agendamentos      | Lista agendamentos                                                                | **só não oficial**    |
| `preview_schedule`         | Agendamentos      | Simula um agendamento e devolve o token de confirmação                            | **só não oficial**    |
| `create_schedule`          | Agendamentos      | Cria agendamento confirmado                                                       | **só não oficial**    |
| `update_schedule`          | Agendamentos      | Altera agendamento pendente                                                       | **só não oficial**    |
| `delete_schedule`          | Agendamentos      | Cancela agendamento                                                               | **só não oficial**    |
| `list_queues`              | Filas e fluxos    | Lista filas                                                                       | oficial e não oficial |
| `list_tags`                | Etiquetas         | Lista etiquetas                                                                   | oficial e não oficial |
| `list_quick_messages`      | Mensagens rápidas | Lista mensagens rápidas                                                           | oficial e não oficial |
| `create_quick_message`     | Mensagens rápidas | Cria mensagem rápida                                                              | oficial e não oficial |
| `update_quick_message`     | Mensagens rápidas | Altera mensagem rápida                                                            | oficial e não oficial |
| `delete_quick_message`     | Mensagens rápidas | Remove mensagem rápida                                                            | oficial e não oficial |
| `list_whatsapps`           | Conexões          | Status das conexões (sem dados de sessão)                                         | oficial e não oficial |

### `admin` — Administrador

Inclui todas as ferramentas de `user`.

| Ferramenta               | Área           | O que faz                                     | Modo                  |
| ------------------------ | -------------- | --------------------------------------------- | --------------------- |
| `get_conversation_stats` | Indicadores    | Indicadores agregados de atendimento          | oficial e não oficial |
| `get_attendant_metrics`  | Indicadores    | Métricas por atendente                        | oficial e não oficial |
| `delete_contact`         | Contatos       | Remove contato                                | oficial e não oficial |
| `create_queue`           | Filas e fluxos | Cria fila                                     | oficial e não oficial |
| `update_queue`           | Filas e fluxos | Altera fila                                   | oficial e não oficial |
| `delete_queue`           | Filas e fluxos | Remove fila                                   | oficial e não oficial |
| `list_queue_options`     | Filas e fluxos | Lista opções do menu da fila                  | oficial e não oficial |
| `save_queue_option`      | Filas e fluxos | Cria ou altera opção do menu da fila          | oficial e não oficial |
| `get_queue_flow`         | Filas e fluxos | Lê o fluxo da fila                            | oficial e não oficial |
| `update_queue_flow`      | Filas e fluxos | Salva o fluxo da fila                         | oficial e não oficial |
| `create_tag`             | Etiquetas      | Cria etiqueta                                 | oficial e não oficial |
| `update_tag`             | Etiquetas      | Altera etiqueta                               | oficial e não oficial |
| `delete_tag`             | Etiquetas      | Remove etiqueta                               | oficial e não oficial |
| `get_whatsapp`           | Conexões       | Detalhes de uma conexão (sem dados de sessão) | oficial e não oficial |
| `list_users`             | Usuários       | Lista usuários                                | oficial e não oficial |
| `create_user`            | Usuários       | Cria usuário                                  | oficial e não oficial |
| `update_user`            | Usuários       | Altera usuário                                | oficial e não oficial |
| `delete_user`            | Usuários       | Remove usuário                                | oficial e não oficial |
| `list_settings`          | Configurações  | Lista configurações da empresa                | oficial e não oficial |
| `update_setting`         | Configurações  | Altera configuração da empresa                | oficial e não oficial |

### `superadmin` — Superadministrador

Inclui todas as ferramentas de `admin`.

| Ferramenta       | Área     | O que faz                                 | Modo                  |
| ---------------- | -------- | ----------------------------------------- | --------------------- |
| `list_companies` | Empresas | Lista empresas da plataforma              | oficial e não oficial |
| `get_company`    | Empresas | Detalhes de uma empresa                   | oficial e não oficial |
| `create_company` | Empresas | Cria empresa                              | oficial e não oficial |
| `update_company` | Empresas | Altera plano, modo ou situação da empresa | oficial e não oficial |
| `delete_company` | Empresas | Remove empresa                            | oficial e não oficial |
| `list_plans`     | Planos   | Lista planos                              | oficial e não oficial |
| `create_plan`    | Planos   | Cria plano                                | oficial e não oficial |
| `update_plan`    | Planos   | Altera plano                              | oficial e não oficial |
| `delete_plan`    | Planos   | Remove plano                              | oficial e não oficial |

## Segurança e limites

- A chave age com o papel escolhido. Prefira `user` para assistentes de atendimento e reserve `admin`/`superadmin` para quem administra.
- Ferramentas que enviam mensagens ou alteram dados pedem confirmação no cliente MCP. Agendamentos exigem prévia (`preview_schedule`) antes de criar.
- No modo não oficial valem os mesmos limites anti-ban da API: intervalo entre envios, teto por conexão e `429` com `Retry-After`.
- No modo oficial, `send_message` fora da janela de 24 h retorna `ERR_META_WINDOW_CLOSED`; ferramentas marcadas "só não oficial" retornam `ERR_WAPP_OFFICIAL_MODE_NOT_SUPPORTED`.
- Conexões do WhatsApp (QR Code, sessão, reiniciar, desconectar) não são expostas por nenhuma ferramenta, para nenhum papel.
- Revogue a chave no painel para desconectar o cliente na hora.

## Onde fica no código

- Tela de chaves: `frontend/src/pages/ApiKeys/`.
- Guia publicado: `frontend/src/pages/Documentation/McpGuide.js`, dados em `frontend/src/pages/Documentation/apiV1.js` e textos em `frontend/src/translate/languages/documentationApiV1.js`.
- Ao adicionar ou renomear ferramentas no backend, atualize `mcpTools` em `apiV1.js`, os textos em `documentationApiV1.js` e este arquivo.
