import { Request, Response } from "express";
import AppError from "../../errors/AppError";
import * as ContactController from "../ContactController";
import Contact from "../../models/Contact";
import ListContactsService from "../../services/ContactServices/ListContactsService";
import { actorOf, delegate, parseId, pick } from "./helpers";

const WRITABLE = [
  "name",
  "number",
  "email",
  "disableBot",
  "language",
  "nickname",
  "birthdayDay",
  "birthdayMonth"
] as const;

const assertContact = async (req: Request): Promise<number> => {
  const actor = actorOf(req);
  const id = parseId(req.params.id, "ERR_NO_CONTACT_FOUND");
  const exists = await Contact.count({
    where: { id, companyId: actor.companyId }
  });
  if (!exists) throw new AppError("ERR_NO_CONTACT_FOUND", 404);
  return id;
};

export const index = async (req: Request, res: Response): Promise<Response> => {
  const actor = actorOf(req);
  const { contacts, count, hasMore } = await ListContactsService({
    searchParam:
      typeof req.query.searchParam === "string" ? req.query.searchParam : "",
    pageNumber:
      typeof req.query.pageNumber === "string" ? req.query.pageNumber : "1",
    companyId: actor.companyId,
    isGroup:
      req.query.isGroup === "true"
        ? true
        : req.query.isGroup === "false"
          ? false
          : undefined
  });
  return res.json({ contacts, count, hasMore });
};

export const store = async (req: Request, res: Response): Promise<Response> => {
  actorOf(req);
  const data = pick(req.body, WRITABLE) as Record<string, unknown>;
  if (typeof data.name !== "string" || typeof data.number !== "string") {
    throw new AppError("ERR_CONTACT_INVALID", 400);
  }
  req.body = { ...data, isGroup: false };
  return delegate(ContactController.store, req, {
    status: () => ({ json: (body: unknown) => res.status(201).json(body) })
  } as unknown as Response) as Promise<Response>;
};

export const show = async (req: Request, res: Response): Promise<Response> => {
  const id = await assertContact(req);
  return delegate(ContactController.show, req, res, {
    contactId: String(id)
  }) as Promise<Response>;
};

export const update = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const id = await assertContact(req);
  const current = await Contact.findByPk(id, {
    attributes: ["id", "number", "isGroup"]
  });
  const data = pick(req.body, WRITABLE) as Record<string, unknown>;
  req.body = {
    ...data,
    number: typeof data.number === "string" ? data.number : current.number,
    isGroup: current.isGroup
  };
  return delegate(ContactController.update, req, res, {
    contactId: String(id)
  }) as Promise<Response>;
};

export const remove = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const id = await assertContact(req);
  return delegate(ContactController.remove, req, res, {
    contactId: String(id)
  }) as Promise<Response>;
};
