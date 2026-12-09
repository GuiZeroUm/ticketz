import { Router } from "express";
import multer from "multer";
import uploadConfig from "../config/upload";
import apiKeyAuth, {
  rejectForeignCompany,
  requireApiRole
} from "../middleware/apiKeyAuth";
import isCompliant from "../middleware/isCompliant";
import * as Me from "../controllers/ExternalApiV1/MeController";
import * as Tickets from "../controllers/ExternalApiV1/TicketsController";
import * as Messages from "../controllers/ExternalApiV1/MessagesController";
import * as Chats from "../controllers/ExternalApiV1/ChatsController";
import * as Contacts from "../controllers/ExternalApiV1/ContactsController";
import * as Schedules from "../controllers/ExternalApiV1/SchedulesController";
import * as Queues from "../controllers/ExternalApiV1/QueuesController";
import * as Catalog from "../controllers/ExternalApiV1/CatalogController";
import * as Whatsapps from "../controllers/ExternalApiV1/WhatsappsController";
import * as Users from "../controllers/ExternalApiV1/UsersController";
import * as Settings from "../controllers/ExternalApiV1/SettingsController";
import * as Admin from "../controllers/ExternalApiV1/AdminController";
import openapi from "../docs/openapi.json";

const upload = multer(uploadConfig);

const user = (scope?: string) => requireApiRole("user", scope);
const admin = (scope?: string) => requireApiRole("admin", scope);
const superadmin = (scope?: string) => requireApiRole("superadmin", scope);

// Documento publico do contrato (sem dados).
export const openapiRoutes = Router();
openapiRoutes.get("/api/v1/openapi.json", (_req, res) => res.json(openapi));

// Montado em /api/v1. Todas as rotas exigem Authorization: Bearer ewk_...
const v1 = Router();
v1.use(apiKeyAuth);

v1.get("/me", Me.show);

// Tickets
v1.get("/tickets", user("tickets:read"), isCompliant, Tickets.index);
v1.post("/tickets", user("tickets:write"), isCompliant, Tickets.store);
v1.get("/tickets/:id", user("tickets:read"), isCompliant, Tickets.show);
v1.put("/tickets/:id", user("tickets:write"), isCompliant, Tickets.update);
v1.delete("/tickets/:id", admin("tickets:delete"), isCompliant, Tickets.remove);

// Mensagens de atendimento
v1.get(
  "/tickets/:id/messages",
  user("messages:read"),
  isCompliant,
  Messages.index
);
v1.post(
  "/tickets/:id/messages",
  user("messages:send"),
  isCompliant,
  upload.array("medias"),
  rejectForeignCompany,
  Messages.store
);
v1.put("/messages/:id", user("messages:send"), isCompliant, Messages.update);
v1.delete("/messages/:id", user("messages:send"), isCompliant, Messages.remove);
v1.post(
  "/messages/:id/forward",
  user("messages:send"),
  isCompliant,
  Messages.forward
);

// Chat interno
v1.get("/chats", user("chats:read"), Chats.index);
v1.post("/chats", user("chats:write"), Chats.store);
v1.get("/chats/contacts", user("chats:read"), Chats.contacts);
v1.get("/chats/:id/messages", user("chats:read"), Chats.messages);
v1.post(
  "/chats/:id/messages",
  user("chats:write"),
  upload.array("medias"),
  rejectForeignCompany,
  Chats.storeMessage
);

// Contatos
v1.get("/contacts", user("contacts:read"), Contacts.index);
v1.post("/contacts", user("contacts:write"), Contacts.store);
v1.get("/contacts/:id", user("contacts:read"), Contacts.show);
v1.put("/contacts/:id", user("contacts:write"), Contacts.update);
v1.delete("/contacts/:id", admin("contacts:delete"), Contacts.remove);

// Agendamentos
v1.get("/schedules", user("schedules:read"), Schedules.index);
v1.post(
  "/schedules",
  user("schedules:write"),
  isCompliant,
  upload.single("file"),
  rejectForeignCompany,
  Schedules.store
);
v1.get("/schedules/:id", user("schedules:read"), Schedules.show);
v1.put(
  "/schedules/:id",
  user("schedules:write"),
  isCompliant,
  upload.single("file"),
  rejectForeignCompany,
  Schedules.update
);
v1.delete("/schedules/:id", user("schedules:write"), Schedules.remove);

// Filas, opcoes e fluxo
v1.get("/queues", user("queues:read"), Queues.index);
v1.post("/queues", admin("queues:write"), Queues.store);
v1.get("/queues/:id", user("queues:read"), Queues.show);
v1.put("/queues/:id", admin("queues:write"), Queues.update);
v1.delete("/queues/:id", admin("queues:write"), Queues.remove);
v1.get("/queues/:id/options", user("queues:read"), Queues.options);
v1.post("/queues/:id/options", admin("flows:write"), Queues.storeOption);
v1.put(
  "/queues/:id/options/:optionId",
  admin("flows:write"),
  Queues.updateOption
);
v1.delete(
  "/queues/:id/options/:optionId",
  admin("flows:write"),
  Queues.removeOption
);
v1.get("/queues/:id/flow", user("queues:read"), Queues.flow);
v1.put("/queues/:id/flow", admin("flows:write"), Queues.updateFlow);

// Tags
v1.get("/tags", user("tags:read"), Catalog.listTags);
v1.post("/tags", admin("tags:write"), Catalog.storeTag);
v1.get("/tags/:id", user("tags:read"), Catalog.showTag);
v1.put("/tags/:id", admin("tags:write"), Catalog.updateTag);
v1.delete("/tags/:id", admin("tags:write"), Catalog.removeTag);

// Mensagens rapidas
v1.get(
  "/quick-messages",
  user("quick_messages:read"),
  Catalog.listQuickMessages
);
v1.post(
  "/quick-messages",
  admin("quick_messages:write"),
  Catalog.storeQuickMessage
);
v1.get(
  "/quick-messages/:id",
  user("quick_messages:read"),
  Catalog.showQuickMessage
);
v1.put(
  "/quick-messages/:id",
  admin("quick_messages:write"),
  Catalog.updateQuickMessage
);
v1.delete(
  "/quick-messages/:id",
  admin("quick_messages:write"),
  Catalog.removeQuickMessage
);

// Conexoes (sempre sanitizadas)
v1.get("/whatsapps", user("whatsapps:read"), Whatsapps.index);
v1.get("/whatsapps/:id", admin("whatsapps:read"), Whatsapps.show);
v1.put("/whatsapps/:id", admin("whatsapps:write"), Whatsapps.update);

// Usuarios e configuracoes da propria empresa
v1.get("/users", admin("users:read"), Users.index);
v1.post("/users", admin("users:write"), Users.store);
v1.get("/users/:id", admin("users:read"), Users.show);
v1.put("/users/:id", admin("users:write"), Users.update);
v1.delete("/users/:id", admin("users:write"), Users.remove);
v1.get("/settings", admin("settings:read"), Settings.index);
v1.put("/settings", admin("settings:write"), Settings.update);
v1.put("/settings/:key", admin("settings:write"), Settings.update);

// Plataforma: exclusivo do superadmin
v1.get("/admin/companies", superadmin(), Admin.listCompanies);
v1.post("/admin/companies", superadmin(), Admin.storeCompany);
v1.get("/admin/companies/:id", superadmin(), Admin.showCompany);
v1.put("/admin/companies/:id", superadmin(), Admin.updateCompany);
v1.delete("/admin/companies/:id", superadmin(), Admin.removeCompany);
v1.patch("/admin/companies/:id/status", superadmin(), Admin.setCompanyStatus);
v1.get("/admin/plans", superadmin(), Admin.listPlans);
v1.post("/admin/plans", superadmin(), Admin.storePlan);
v1.get("/admin/plans/:id", superadmin(), Admin.showPlan);
v1.put("/admin/plans/:id", superadmin(), Admin.updatePlan);
v1.delete("/admin/plans/:id", superadmin(), Admin.removePlan);

export default v1;
