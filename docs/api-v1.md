# API externa v1

Referência da API externa v1 do Espaço Whats. A mesma referência está publicada no portal em **`/api`** (visualização "API externa v1"); a referência OpenAPI completa das rotas internas continua em `/api?visao=openapi`.

> Guia do Servidor MCP (Claude Code, Claude Desktop e outros clientes): [`docs/mcp-server.md`](mcp-server.md) e **`/documentacao#servidor-mcp`** no portal.

## URL base

```
https://espacowhats.com.br/backend/api/v1
```

Todas as rotas abaixo são relativas a essa URL. Corpos e respostas são JSON, exceto envio de arquivos (`multipart/form-data`).

## Autenticação

Envie a chave de API em toda requisição:

```http
Authorization: Bearer ewk_SEU_TOKEN
```

- A chave é criada no painel, em **Chaves de API** (`/api-keys`, menu Automação ou Configurações → Canais), por administradores.
- Ao criar, escolha o papel: `user`, `admin` ou `superadmin` (este último só aparece para superadministradores).
- O token completo (`ewk_...`) aparece **uma única vez**. Depois o painel mostra só o prefixo. Perdeu? Revogue e crie outra.
- Guarde a chave no servidor da sua integração, nunca no navegador ou no app do cliente.
- Erros: chave ausente, inválida, expirada ou revogada → `401`; papel insuficiente → `403`; excesso de requisições → `429` com `Retry-After`.

Teste a chave:

```bash
curl --request GET \
  --url 'https://espacowhats.com.br/backend/api/v1/me' \
  --header 'Authorization: Bearer ewk_SEU_TOKEN'
```

### Contrato do painel (gestão de chaves)

O painel usa estas rotas com a sessão do usuário (JWT), não com a chave `ewk_`:

| Método   | Caminho         | Uso                                                                                                                                  |
| -------- | --------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| `GET`    | `/api-keys`     | Lista as chaves da empresa (e as globais, para superadmin)                                                                           |
| `POST`   | `/api-keys`     | Cria: `{ name, role: "user" \| "admin" \| "superadmin", expiresAt?, scopes?, allowedWhatsappIds? }` → `{ apiKey, token: "ewk_..." }` |
| `DELETE` | `/api-keys/:id` | Revoga a chave                                                                                                                       |

## Papéis e permissões

O papel é escolhido na criação da chave e verificado pelo backend em toda chamada.

| Grupo                   | `user`         | `admin`        | `superadmin`   |
| ----------------------- | -------------- | -------------- | -------------- |
| `/me`                   | Completo       | Completo       | Completo       |
| `/tickets`              | Só os próprios | Completo       | Completo       |
| `/tickets/:id/messages` | Só os próprios | Completo       | Completo       |
| `/messages/:id`         | Só os próprios | Completo       | Completo       |
| `/chats`                | Só os próprios | Só os próprios | Só os próprios |
| `/contacts`             | Ler e editar   | Completo       | Completo       |
| `/schedules`            | Só os próprios | Completo       | Completo       |
| `/queues`               | Leitura        | Completo       | Completo       |
| `/tags`                 | Leitura        | Completo       | Completo       |
| `/quick-messages`       | Só os próprios | Completo       | Completo       |
| `/whatsapps`            | Leitura        | Leitura        | Leitura        |
| `/users`                | Sem acesso     | Completo       | Completo       |
| `/settings`             | Sem acesso     | Completo       | Completo       |
| `/admin/companies`      | Sem acesso     | Sem acesso     | Completo       |
| `/admin/plans`          | Sem acesso     | Sem acesso     | Completo       |

- **`user` (Atendente)** — age como um atendente. Vê e responde atendimentos das filas a que tem acesso, conversa no chat interno, cadastra contatos, cria agendamentos e mensagens rápidas próprias. Lê filas, etiquetas e o status das conexões.
- **`admin` (Administrador da empresa)** — tudo do atendente, em toda a empresa, mais filas e fluxos, etiquetas, usuários, configurações e detalhes das conexões.
- **`superadmin` (Superadministrador da plataforma)** — tudo do administrador mais `/admin/companies` e `/admin/plans`. Só pode ser criado por um superadministrador da empresa da plataforma.

### Isolamento entre empresas (multi-tenant)

- A empresa vem sempre da chave, nunca do corpo ou da URL. Trocar um ID não dá acesso a outra empresa: o recurso não é encontrado (`404`).
- Mesmo a chave `superadmin` acessa atendimentos, mensagens e contatos apenas da própria empresa; outras empresas só pelos endpoints `/admin`.
- A API nunca devolve credenciais de sessão do WhatsApp nem permite criar, reiniciar ou desconectar conexões. Isso continua só no painel.

## Modo oficial (Meta Cloud API) × não oficial (Baileys)

Cada empresa opera em um modo de WhatsApp. A API é a mesma; alguns recursos existem só em um dos modos.

| Recurso                                         | Não oficial (Baileys)          | Oficial (Meta Cloud API)                                                                               |
| ----------------------------------------------- | ------------------------------ | ------------------------------------------------------------------------------------------------------ |
| Texto livre em atendimento                      | Sim, a qualquer momento        | Só dentro da janela de 24 h após a última mensagem do cliente. Fora dela: `400 ERR_META_WINDOW_CLOSED` |
| Templates aprovados (`/messages/template`)      | Não se aplica                  | Sim. Use para reabrir a conversa fora da janela                                                        |
| Editar, apagar e encaminhar mensagem            | Sim                            | Não. `ERR_WAPP_OFFICIAL_MODE_NOT_SUPPORTED`                                                            |
| Agendamentos (`/schedules`)                     | Sim, com cadência entre envios | Não. `ERR_WAPP_OFFICIAL_MODE_NOT_SUPPORTED`                                                            |
| Mídia (imagem, áudio, documento)                | Sim                            | Sim, nos formatos e tamanhos aceitos pela Meta                                                         |
| Leitura de atendimentos, contatos, chat interno | Sim                            | Sim                                                                                                    |

### Códigos de erro dos modos

| Código                                 | Quando                                                                                                                              |
| -------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `ERR_META_WINDOW_CLOSED`               | Modo oficial: a janela de 24 h está fechada. Envie um template aprovado e aguarde a resposta do cliente para voltar ao texto livre. |
| `ERR_WAPP_OFFICIAL_MODE_NOT_SUPPORTED` | Modo oficial: o recurso só existe no não oficial (editar, apagar, encaminhar, agendamentos). Não repita a chamada.                  |
| `ERR_WAPP_NOT_INITIALIZED`             | Modo não oficial: a conexão do WhatsApp não está conectada. Confira `GET /whatsapps` antes de enviar.                               |

Formato dos erros: `{ "error": "ERR_..." }`.

### Boas práticas no não oficial (anti-ban e limites)

- Responda conversas existentes; evite abrir atendimentos com números que nunca falaram com a empresa.
- Espalhe os envios: deixe intervalo de vários segundos entre mensagens da mesma conexão e evite rajadas.
- Não use a API para disparo em massa nem para validar listas de números: cada contato novo é verificado no WhatsApp.
- Respeite o `429`: aguarde o tempo de `Retry-After` antes de tentar de novo. Os limites valem por chave e por empresa.
- Antes de enviar, confira se a conexão está `CONNECTED` em `GET /whatsapps`.
- Envio não é idempotente: após timeout, consulte as mensagens do atendimento antes de repetir.

## Endpoints

Exemplos prontos para copiar. Troque `ewk_SEU_TOKEN` pela sua chave e os IDs pelos da sua empresa. Todos os dados são fictícios. Os campos acompanham a versão publicada do backend; em caso de divergência, vale a resposta do servidor.

### `/me`

Identifica a chave, o usuário e a empresa. Use para validar a configuração.

| Método | Caminho | O que faz                                                  | Papel mínimo | Modo                  |
| ------ | ------- | ---------------------------------------------------------- | ------------ | --------------------- |
| `GET`  | `/me`   | Dados da chave, do usuário que ela representa e da empresa | `user`       | oficial e não oficial |

**Dados da chave, do usuário que ela representa e da empresa**

```bash
curl --request GET \
  --url 'https://espacowhats.com.br/backend/api/v1/me' \
  --header 'Authorization: Bearer ewk_SEU_TOKEN'
```

Resposta de exemplo:

```json
{
  "user": {
    "id": 7,
    "name": "Integração CRM",
    "profile": "admin",
    "companyId": 5
  },
  "apiKey": {
    "id": 12,
    "name": "Integração CRM",
    "prefix": "ewk_ab12cd",
    "role": "admin",
    "expiresAt": null
  },
  "company": {
    "id": 5,
    "name": "Empresa Exemplo",
    "whatsappMode": "normal"
  }
}
```

### `/tickets`

Lista, abre, consulta, transfere e encerra atendimentos. user vê só as filas a que tem acesso.

| Método | Caminho        | O que faz                                                  | Papel mínimo | Modo                  |
| ------ | -------------- | ---------------------------------------------------------- | ------------ | --------------------- |
| `GET`  | `/tickets`     | Listar atendimentos (filtros: status, queueId, pageNumber) | `user`       | oficial e não oficial |
| `GET`  | `/tickets/:id` | Consultar um atendimento                                   | `user`       | oficial e não oficial |
| `POST` | `/tickets`     | Abrir atendimento para um contato                          | `user`       | oficial e não oficial |
| `PUT`  | `/tickets/:id` | Atualizar atendimento (status, fila, responsável)          | `user`       | oficial e não oficial |

**Listar atendimentos (filtros: status, queueId, pageNumber)**

```bash
curl --request GET \
  --url 'https://espacowhats.com.br/backend/api/v1/tickets?status=open&queueId=2&pageNumber=1' \
  --header 'Authorization: Bearer ewk_SEU_TOKEN'
```

Resposta de exemplo:

```json
{
  "tickets": [
    {
      "id": 456,
      "status": "open",
      "contactId": 123,
      "queueId": 2,
      "userId": 7,
      "whatsappId": 1,
      "lastMessage": "Olá!",
      "updatedAt": "2026-12-02T12:00:00.000Z"
    }
  ],
  "count": 1,
  "hasMore": false
}
```

**Consultar um atendimento**

```bash
curl --request GET \
  --url 'https://espacowhats.com.br/backend/api/v1/tickets/456' \
  --header 'Authorization: Bearer ewk_SEU_TOKEN'
```

**Abrir atendimento para um contato**

```bash
curl --request POST \
  --url 'https://espacowhats.com.br/backend/api/v1/tickets' \
  --header 'Authorization: Bearer ewk_SEU_TOKEN' \
  --header 'Content-Type: application/json' \
  --data '{
  "contactId": 123,
  "queueId": 2,
  "whatsappId": 1
}'
```

Resposta de exemplo:

```json
{
  "id": 456,
  "status": "open",
  "contactId": 123,
  "queueId": 2
}
```

**Atualizar atendimento (status, fila, responsável)**

```bash
curl --request PUT \
  --url 'https://espacowhats.com.br/backend/api/v1/tickets/456' \
  --header 'Authorization: Bearer ewk_SEU_TOKEN' \
  --header 'Content-Type: application/json' \
  --data '{
  "status": "closed"
}'
```

### `/tickets/:id/messages`

Histórico e envio de mensagens no atendimento: texto, mídia e templates do oficial.

| Método | Caminho                          | O que faz                                          | Papel mínimo | Modo                  |
| ------ | -------------------------------- | -------------------------------------------------- | ------------ | --------------------- |
| `GET`  | `/tickets/:id/messages`          | Listar mensagens do atendimento                    | `user`       | oficial e não oficial |
| `POST` | `/tickets/:id/messages`          | Enviar texto                                       | `user`       | oficial e não oficial |
| `POST` | `/tickets/:id/messages`          | Enviar arquivo (multipart/form-data, campo medias) | `user`       | oficial e não oficial |
| `POST` | `/tickets/:id/messages/template` | Enviar template aprovado (oficial)                 | `user`       | **só oficial**        |

**Listar mensagens do atendimento**

```bash
curl --request GET \
  --url 'https://espacowhats.com.br/backend/api/v1/tickets/456/messages?pageNumber=1' \
  --header 'Authorization: Bearer ewk_SEU_TOKEN'
```

Resposta de exemplo:

```json
{
  "messages": [
    {
      "id": "3EB0C767D82B4D1E",
      "body": "Olá! Como podemos ajudar?",
      "fromMe": true,
      "mediaType": "chat",
      "ack": 2,
      "createdAt": "2026-12-02T12:00:00.000Z"
    }
  ],
  "count": 1,
  "hasMore": false
}
```

**Enviar texto**

```bash
curl --request POST \
  --url 'https://espacowhats.com.br/backend/api/v1/tickets/456/messages' \
  --header 'Authorization: Bearer ewk_SEU_TOKEN' \
  --header 'Content-Type: application/json' \
  --data '{
  "body": "Olá! Como podemos ajudar?"
}'
```

Resposta de exemplo:

```json
{
  "id": "3EB0C767D82B4D1E",
  "ack": 0,
  "fromMe": true
}
```

**Enviar arquivo (multipart/form-data, campo medias)**

```bash
curl --request POST \
  --url 'https://espacowhats.com.br/backend/api/v1/tickets/456/messages' \
  --header 'Authorization: Bearer ewk_SEU_TOKEN' \
  --form 'body=Confira o documento' \
  --form 'medias=@./documento.pdf'
```

**Enviar template aprovado (oficial)**

```bash
curl --request POST \
  --url 'https://espacowhats.com.br/backend/api/v1/tickets/456/messages/template' \
  --header 'Authorization: Bearer ewk_SEU_TOKEN' \
  --header 'Content-Type: application/json' \
  --data '{
  "name": "boas_vindas",
  "language": "pt_BR",
  "parameters": [
    "Maria"
  ]
}'
```

### `/messages/:id`

Edita, apaga ou encaminha uma mensagem já enviada. Só no modo não oficial.

| Método   | Caminho                 | O que faz                           | Papel mínimo | Modo               |
| -------- | ----------------------- | ----------------------------------- | ------------ | ------------------ |
| `PUT`    | `/messages/:id`         | Editar mensagem enviada             | `user`       | **só não oficial** |
| `DELETE` | `/messages/:id`         | Apagar mensagem para todos          | `user`       | **só não oficial** |
| `POST`   | `/messages/:id/forward` | Encaminhar mensagem para um contato | `user`       | **só não oficial** |

**Editar mensagem enviada**

```bash
curl --request PUT \
  --url 'https://espacowhats.com.br/backend/api/v1/messages/3EB0C767D82B4D1E' \
  --header 'Authorization: Bearer ewk_SEU_TOKEN' \
  --header 'Content-Type: application/json' \
  --data '{
  "body": "Mensagem corrigida"
}'
```

**Apagar mensagem para todos**

```bash
curl --request DELETE \
  --url 'https://espacowhats.com.br/backend/api/v1/messages/3EB0C767D82B4D1E' \
  --header 'Authorization: Bearer ewk_SEU_TOKEN'
```

**Encaminhar mensagem para um contato**

```bash
curl --request POST \
  --url 'https://espacowhats.com.br/backend/api/v1/messages/3EB0C767D82B4D1E/forward' \
  --header 'Authorization: Bearer ewk_SEU_TOKEN' \
  --header 'Content-Type: application/json' \
  --data '{
  "contactId": 124
}'
```

### `/chats`

Chat interno entre usuários da empresa. Não passa pelo WhatsApp.

| Método | Caminho               | O que faz                            | Papel mínimo | Modo                  |
| ------ | --------------------- | ------------------------------------ | ------------ | --------------------- |
| `GET`  | `/chats`              | Listar conversas do chat interno     | `user`       | oficial e não oficial |
| `POST` | `/chats`              | Criar conversa interna               | `user`       | oficial e não oficial |
| `GET`  | `/chats/:id/messages` | Listar mensagens da conversa interna | `user`       | oficial e não oficial |
| `POST` | `/chats/:id/messages` | Enviar mensagem no chat interno      | `user`       | oficial e não oficial |

**Listar conversas do chat interno**

```bash
curl --request GET \
  --url 'https://espacowhats.com.br/backend/api/v1/chats' \
  --header 'Authorization: Bearer ewk_SEU_TOKEN'
```

Resposta de exemplo:

```json
{
  "records": [
    {
      "id": 3,
      "title": "Equipe de vendas",
      "unreads": 2
    }
  ],
  "hasMore": false
}
```

**Criar conversa interna**

```bash
curl --request POST \
  --url 'https://espacowhats.com.br/backend/api/v1/chats' \
  --header 'Authorization: Bearer ewk_SEU_TOKEN' \
  --header 'Content-Type: application/json' \
  --data '{
  "title": "Equipe de vendas",
  "users": [
    {
      "id": 7
    },
    {
      "id": 8
    }
  ]
}'
```

**Listar mensagens da conversa interna**

```bash
curl --request GET \
  --url 'https://espacowhats.com.br/backend/api/v1/chats/3/messages?pageNumber=1' \
  --header 'Authorization: Bearer ewk_SEU_TOKEN'
```

**Enviar mensagem no chat interno**

```bash
curl --request POST \
  --url 'https://espacowhats.com.br/backend/api/v1/chats/3/messages' \
  --header 'Authorization: Bearer ewk_SEU_TOKEN' \
  --header 'Content-Type: application/json' \
  --data '{
  "message": "Cliente aguardando retorno no atendimento #456"
}'
```

### `/contacts`

Cadastro de contatos. A criação verifica o número no WhatsApp: não use para importar listas grandes.

| Método   | Caminho         | O que faz                | Papel mínimo | Modo                  |
| -------- | --------------- | ------------------------ | ------------ | --------------------- |
| `GET`    | `/contacts`     | Listar e buscar contatos | `user`       | oficial e não oficial |
| `GET`    | `/contacts/:id` | Consultar contato        | `user`       | oficial e não oficial |
| `POST`   | `/contacts`     | Cadastrar contato        | `user`       | oficial e não oficial |
| `PUT`    | `/contacts/:id` | Atualizar contato        | `user`       | oficial e não oficial |
| `DELETE` | `/contacts/:id` | Remover contato          | `admin`      | oficial e não oficial |

**Listar e buscar contatos**

```bash
curl --request GET \
  --url 'https://espacowhats.com.br/backend/api/v1/contacts?searchParam=maria&pageNumber=1' \
  --header 'Authorization: Bearer ewk_SEU_TOKEN'
```

Resposta de exemplo:

```json
{
  "contacts": [
    {
      "id": 123,
      "name": "Maria Exemplo",
      "number": "5568999990000",
      "email": "maria@example.com"
    }
  ],
  "count": 1,
  "hasMore": false
}
```

**Consultar contato**

```bash
curl --request GET \
  --url 'https://espacowhats.com.br/backend/api/v1/contacts/123' \
  --header 'Authorization: Bearer ewk_SEU_TOKEN'
```

**Cadastrar contato**

```bash
curl --request POST \
  --url 'https://espacowhats.com.br/backend/api/v1/contacts' \
  --header 'Authorization: Bearer ewk_SEU_TOKEN' \
  --header 'Content-Type: application/json' \
  --data '{
  "name": "Maria Exemplo",
  "number": "5568999990000",
  "email": "maria@example.com"
}'
```

**Atualizar contato**

```bash
curl --request PUT \
  --url 'https://espacowhats.com.br/backend/api/v1/contacts/123' \
  --header 'Authorization: Bearer ewk_SEU_TOKEN' \
  --header 'Content-Type: application/json' \
  --data '{
  "name": "Maria Exemplo da Silva"
}'
```

**Remover contato**

```bash
curl --request DELETE \
  --url 'https://espacowhats.com.br/backend/api/v1/contacts/123' \
  --header 'Authorization: Bearer ewk_SEU_TOKEN'
```

### `/schedules`

Mensagens agendadas. Só no modo não oficial; no oficial retorna ERR_WAPP_OFFICIAL_MODE_NOT_SUPPORTED.

| Método   | Caminho          | O que faz                    | Papel mínimo | Modo               |
| -------- | ---------------- | ---------------------------- | ------------ | ------------------ |
| `GET`    | `/schedules`     | Listar agendamentos          | `user`       | **só não oficial** |
| `POST`   | `/schedules`     | Criar agendamento            | `user`       | **só não oficial** |
| `PUT`    | `/schedules/:id` | Alterar agendamento pendente | `user`       | **só não oficial** |
| `DELETE` | `/schedules/:id` | Cancelar agendamento         | `user`       | **só não oficial** |

**Listar agendamentos**

```bash
curl --request GET \
  --url 'https://espacowhats.com.br/backend/api/v1/schedules?pageNumber=1' \
  --header 'Authorization: Bearer ewk_SEU_TOKEN'
```

**Criar agendamento**

```bash
curl --request POST \
  --url 'https://espacowhats.com.br/backend/api/v1/schedules' \
  --header 'Authorization: Bearer ewk_SEU_TOKEN' \
  --header 'Content-Type: application/json' \
  --data '{
  "body": "Lembrete: sua consulta é amanhã às 10h.",
  "sendAt": "2026-12-10T13:00:00.000Z",
  "contactId": 123,
  "whatsappId": 1
}'
```

Resposta de exemplo:

```json
{
  "id": 88,
  "status": "PENDENTE"
}
```

**Alterar agendamento pendente**

```bash
curl --request PUT \
  --url 'https://espacowhats.com.br/backend/api/v1/schedules/88' \
  --header 'Authorization: Bearer ewk_SEU_TOKEN' \
  --header 'Content-Type: application/json' \
  --data '{
  "sendAt": "2026-12-10T14:00:00.000Z"
}'
```

**Cancelar agendamento**

```bash
curl --request DELETE \
  --url 'https://espacowhats.com.br/backend/api/v1/schedules/88' \
  --header 'Authorization: Bearer ewk_SEU_TOKEN'
```

### `/queues`

Filas, opções do menu (/options) e fluxo de atendimento (/flow).

| Método   | Caminho               | O que faz                     | Papel mínimo | Modo                  |
| -------- | --------------------- | ----------------------------- | ------------ | --------------------- |
| `GET`    | `/queues`             | Listar filas                  | `user`       | oficial e não oficial |
| `POST`   | `/queues`             | Criar fila                    | `admin`      | oficial e não oficial |
| `PUT`    | `/queues/:id`         | Alterar fila                  | `admin`      | oficial e não oficial |
| `DELETE` | `/queues/:id`         | Remover fila                  | `admin`      | oficial e não oficial |
| `GET`    | `/queues/:id/options` | Listar opções do menu da fila | `admin`      | oficial e não oficial |
| `POST`   | `/queues/:id/options` | Criar opção do menu da fila   | `admin`      | oficial e não oficial |
| `GET`    | `/queues/:id/flow`    | Consultar fluxo da fila       | `admin`      | oficial e não oficial |
| `PUT`    | `/queues/:id/flow`    | Salvar fluxo da fila          | `admin`      | oficial e não oficial |

**Listar filas**

```bash
curl --request GET \
  --url 'https://espacowhats.com.br/backend/api/v1/queues' \
  --header 'Authorization: Bearer ewk_SEU_TOKEN'
```

Resposta de exemplo:

```json
[
  {
    "id": 2,
    "name": "Suporte",
    "color": "#1E88E5"
  }
]
```

**Criar fila**

```bash
curl --request POST \
  --url 'https://espacowhats.com.br/backend/api/v1/queues' \
  --header 'Authorization: Bearer ewk_SEU_TOKEN' \
  --header 'Content-Type: application/json' \
  --data '{
  "name": "Suporte",
  "color": "#1E88E5",
  "greetingMessage": "Olá! Em que podemos ajudar?"
}'
```

**Alterar fila**

```bash
curl --request PUT \
  --url 'https://espacowhats.com.br/backend/api/v1/queues/2' \
  --header 'Authorization: Bearer ewk_SEU_TOKEN' \
  --header 'Content-Type: application/json' \
  --data '{
  "name": "Suporte técnico"
}'
```

**Remover fila**

```bash
curl --request DELETE \
  --url 'https://espacowhats.com.br/backend/api/v1/queues/2' \
  --header 'Authorization: Bearer ewk_SEU_TOKEN'
```

**Listar opções do menu da fila**

```bash
curl --request GET \
  --url 'https://espacowhats.com.br/backend/api/v1/queues/2/options' \
  --header 'Authorization: Bearer ewk_SEU_TOKEN'
```

**Criar opção do menu da fila**

```bash
curl --request POST \
  --url 'https://espacowhats.com.br/backend/api/v1/queues/2/options' \
  --header 'Authorization: Bearer ewk_SEU_TOKEN' \
  --header 'Content-Type: application/json' \
  --data '{
  "option": "1",
  "title": "Financeiro",
  "message": "Aguarde um momento."
}'
```

**Consultar fluxo da fila**

```bash
curl --request GET \
  --url 'https://espacowhats.com.br/backend/api/v1/queues/2/flow' \
  --header 'Authorization: Bearer ewk_SEU_TOKEN'
```

**Salvar fluxo da fila**

```bash
curl --request PUT \
  --url 'https://espacowhats.com.br/backend/api/v1/queues/2/flow' \
  --header 'Authorization: Bearer ewk_SEU_TOKEN' \
  --header 'Content-Type: application/json' \
  --data '{
  "nodes": [],
  "edges": []
}'
```

### `/tags`

Etiquetas usadas em atendimentos e contatos.

| Método   | Caminho     | O que faz        | Papel mínimo | Modo                  |
| -------- | ----------- | ---------------- | ------------ | --------------------- |
| `GET`    | `/tags`     | Listar etiquetas | `user`       | oficial e não oficial |
| `POST`   | `/tags`     | Criar etiqueta   | `admin`      | oficial e não oficial |
| `PUT`    | `/tags/:id` | Alterar etiqueta | `admin`      | oficial e não oficial |
| `DELETE` | `/tags/:id` | Remover etiqueta | `admin`      | oficial e não oficial |

**Listar etiquetas**

```bash
curl --request GET \
  --url 'https://espacowhats.com.br/backend/api/v1/tags' \
  --header 'Authorization: Bearer ewk_SEU_TOKEN'
```

Resposta de exemplo:

```json
[
  {
    "id": 4,
    "name": "VIP",
    "color": "#E53935"
  }
]
```

**Criar etiqueta**

```bash
curl --request POST \
  --url 'https://espacowhats.com.br/backend/api/v1/tags' \
  --header 'Authorization: Bearer ewk_SEU_TOKEN' \
  --header 'Content-Type: application/json' \
  --data '{
  "name": "VIP",
  "color": "#E53935"
}'
```

**Alterar etiqueta**

```bash
curl --request PUT \
  --url 'https://espacowhats.com.br/backend/api/v1/tags/4' \
  --header 'Authorization: Bearer ewk_SEU_TOKEN' \
  --header 'Content-Type: application/json' \
  --data '{
  "name": "Cliente VIP"
}'
```

**Remover etiqueta**

```bash
curl --request DELETE \
  --url 'https://espacowhats.com.br/backend/api/v1/tags/4' \
  --header 'Authorization: Bearer ewk_SEU_TOKEN'
```

### `/quick-messages`

Mensagens rápidas (atalhos de resposta). user gerencia as próprias.

| Método   | Caminho               | O que faz                | Papel mínimo | Modo                  |
| -------- | --------------------- | ------------------------ | ------------ | --------------------- |
| `GET`    | `/quick-messages`     | Listar mensagens rápidas | `user`       | oficial e não oficial |
| `POST`   | `/quick-messages`     | Criar mensagem rápida    | `user`       | oficial e não oficial |
| `PUT`    | `/quick-messages/:id` | Alterar mensagem rápida  | `user`       | oficial e não oficial |
| `DELETE` | `/quick-messages/:id` | Remover mensagem rápida  | `user`       | oficial e não oficial |

**Listar mensagens rápidas**

```bash
curl --request GET \
  --url 'https://espacowhats.com.br/backend/api/v1/quick-messages' \
  --header 'Authorization: Bearer ewk_SEU_TOKEN'
```

**Criar mensagem rápida**

```bash
curl --request POST \
  --url 'https://espacowhats.com.br/backend/api/v1/quick-messages' \
  --header 'Authorization: Bearer ewk_SEU_TOKEN' \
  --header 'Content-Type: application/json' \
  --data '{
  "shortcode": "saudacao",
  "message": "Olá! Em que posso ajudar?"
}'
```

**Alterar mensagem rápida**

```bash
curl --request PUT \
  --url 'https://espacowhats.com.br/backend/api/v1/quick-messages/9' \
  --header 'Authorization: Bearer ewk_SEU_TOKEN' \
  --header 'Content-Type: application/json' \
  --data '{
  "message": "Olá! Tudo bem? Em que posso ajudar?"
}'
```

**Remover mensagem rápida**

```bash
curl --request DELETE \
  --url 'https://espacowhats.com.br/backend/api/v1/quick-messages/9' \
  --header 'Authorization: Bearer ewk_SEU_TOKEN'
```

### `/whatsapps`

Status das conexões. Nunca devolve credenciais de sessão; criar, ler QR Code, reiniciar ou desconectar fica só no painel.

| Método | Caminho          | O que faz                            | Papel mínimo | Modo                  |
| ------ | ---------------- | ------------------------------------ | ------------ | --------------------- |
| `GET`  | `/whatsapps`     | Listar conexões e status             | `user`       | oficial e não oficial |
| `GET`  | `/whatsapps/:id` | Detalhes de uma conexão (sem sessão) | `admin`      | oficial e não oficial |

**Listar conexões e status**

```bash
curl --request GET \
  --url 'https://espacowhats.com.br/backend/api/v1/whatsapps' \
  --header 'Authorization: Bearer ewk_SEU_TOKEN'
```

Resposta de exemplo:

```json
[
  {
    "id": 1,
    "name": "Atendimento",
    "status": "CONNECTED",
    "isDefault": true
  }
]
```

**Detalhes de uma conexão (sem sessão)**

```bash
curl --request GET \
  --url 'https://espacowhats.com.br/backend/api/v1/whatsapps/1' \
  --header 'Authorization: Bearer ewk_SEU_TOKEN'
```

### `/users`

Usuários da empresa, perfis e filas.

| Método   | Caminho      | O que faz       | Papel mínimo | Modo                  |
| -------- | ------------ | --------------- | ------------ | --------------------- |
| `GET`    | `/users`     | Listar usuários | `admin`      | oficial e não oficial |
| `POST`   | `/users`     | Criar usuário   | `admin`      | oficial e não oficial |
| `PUT`    | `/users/:id` | Alterar usuário | `admin`      | oficial e não oficial |
| `DELETE` | `/users/:id` | Remover usuário | `admin`      | oficial e não oficial |

**Listar usuários**

```bash
curl --request GET \
  --url 'https://espacowhats.com.br/backend/api/v1/users' \
  --header 'Authorization: Bearer ewk_SEU_TOKEN'
```

**Criar usuário**

```bash
curl --request POST \
  --url 'https://espacowhats.com.br/backend/api/v1/users' \
  --header 'Authorization: Bearer ewk_SEU_TOKEN' \
  --header 'Content-Type: application/json' \
  --data '{
  "name": "Ana Atendente",
  "email": "ana@example.com",
  "password": "SenhaForte#2026",
  "profile": "user",
  "queueIds": [
    2
  ]
}'
```

**Alterar usuário**

```bash
curl --request PUT \
  --url 'https://espacowhats.com.br/backend/api/v1/users/8' \
  --header 'Authorization: Bearer ewk_SEU_TOKEN' \
  --header 'Content-Type: application/json' \
  --data '{
  "queueIds": [
    2,
    3
  ]
}'
```

**Remover usuário**

```bash
curl --request DELETE \
  --url 'https://espacowhats.com.br/backend/api/v1/users/8' \
  --header 'Authorization: Bearer ewk_SEU_TOKEN'
```

### `/settings`

Configurações da empresa. Chaves globais da plataforma não aparecem aqui.

| Método | Caminho          | O que faz                       | Papel mínimo | Modo                  |
| ------ | ---------------- | ------------------------------- | ------------ | --------------------- |
| `GET`  | `/settings`      | Listar configurações da empresa | `admin`      | oficial e não oficial |
| `PUT`  | `/settings/:key` | Alterar uma configuração        | `admin`      | oficial e não oficial |

**Listar configurações da empresa**

```bash
curl --request GET \
  --url 'https://espacowhats.com.br/backend/api/v1/settings' \
  --header 'Authorization: Bearer ewk_SEU_TOKEN'
```

**Alterar uma configuração**

```bash
curl --request PUT \
  --url 'https://espacowhats.com.br/backend/api/v1/settings/userRating' \
  --header 'Authorization: Bearer ewk_SEU_TOKEN' \
  --header 'Content-Type: application/json' \
  --data '{
  "value": "enabled"
}'
```

### `/admin/companies`

Empresas da plataforma: criar, alterar plano/modo, suspender e remover. Exclusivo superadmin.

| Método   | Caminho                | O que faz       | Papel mínimo | Modo                  |
| -------- | ---------------------- | --------------- | ------------ | --------------------- |
| `GET`    | `/admin/companies`     | Listar empresas | `superadmin` | oficial e não oficial |
| `POST`   | `/admin/companies`     | Criar empresa   | `superadmin` | oficial e não oficial |
| `PUT`    | `/admin/companies/:id` | Alterar empresa | `superadmin` | oficial e não oficial |
| `DELETE` | `/admin/companies/:id` | Remover empresa | `superadmin` | oficial e não oficial |

**Listar empresas**

```bash
curl --request GET \
  --url 'https://espacowhats.com.br/backend/api/v1/admin/companies?pageNumber=1' \
  --header 'Authorization: Bearer ewk_SEU_TOKEN'
```

**Criar empresa**

```bash
curl --request POST \
  --url 'https://espacowhats.com.br/backend/api/v1/admin/companies' \
  --header 'Authorization: Bearer ewk_SEU_TOKEN' \
  --header 'Content-Type: application/json' \
  --data '{
  "name": "Empresa Exemplo",
  "email": "contato@example.com",
  "planId": 2,
  "whatsappMode": "normal",
  "dueDate": "2027-01-31"
}'
```

**Alterar empresa**

```bash
curl --request PUT \
  --url 'https://espacowhats.com.br/backend/api/v1/admin/companies/5' \
  --header 'Authorization: Bearer ewk_SEU_TOKEN' \
  --header 'Content-Type: application/json' \
  --data '{
  "planId": 3
}'
```

**Remover empresa**

```bash
curl --request DELETE \
  --url 'https://espacowhats.com.br/backend/api/v1/admin/companies/5' \
  --header 'Authorization: Bearer ewk_SEU_TOKEN'
```

### `/admin/plans`

Planos da plataforma e seus limites. Exclusivo superadmin.

| Método   | Caminho            | O que faz     | Papel mínimo | Modo                  |
| -------- | ------------------ | ------------- | ------------ | --------------------- |
| `GET`    | `/admin/plans`     | Listar planos | `superadmin` | oficial e não oficial |
| `POST`   | `/admin/plans`     | Criar plano   | `superadmin` | oficial e não oficial |
| `PUT`    | `/admin/plans/:id` | Alterar plano | `superadmin` | oficial e não oficial |
| `DELETE` | `/admin/plans/:id` | Remover plano | `superadmin` | oficial e não oficial |

**Listar planos**

```bash
curl --request GET \
  --url 'https://espacowhats.com.br/backend/api/v1/admin/plans' \
  --header 'Authorization: Bearer ewk_SEU_TOKEN'
```

**Criar plano**

```bash
curl --request POST \
  --url 'https://espacowhats.com.br/backend/api/v1/admin/plans' \
  --header 'Authorization: Bearer ewk_SEU_TOKEN' \
  --header 'Content-Type: application/json' \
  --data '{
  "name": "Profissional",
  "users": 10,
  "connections": 3,
  "queues": 5,
  "amount": "199.90"
}'
```

**Alterar plano**

```bash
curl --request PUT \
  --url 'https://espacowhats.com.br/backend/api/v1/admin/plans/3' \
  --header 'Authorization: Bearer ewk_SEU_TOKEN' \
  --header 'Content-Type: application/json' \
  --data '{
  "amount": "219.90"
}'
```

**Remover plano**

```bash
curl --request DELETE \
  --url 'https://espacowhats.com.br/backend/api/v1/admin/plans/3' \
  --header 'Authorization: Bearer ewk_SEU_TOKEN'
```
