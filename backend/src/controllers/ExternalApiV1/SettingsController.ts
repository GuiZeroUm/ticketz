import { Request, Response } from "express";
import { Op } from "sequelize";
import AppError from "../../errors/AppError";
import Setting from "../../models/Setting";
import UpdateSettingService from "../../services/SettingServices/UpdateSettingService";
import { actorOf } from "./helpers";

// Chaves `_*` sao internas (reservadas ao superadmin da plataforma) e o
// token legado da API nunca e lido nem escrito por aqui.
const BLOCKED_KEYS = ["apiToken"];
const SECRET_PATTERN =
  /(token|secret|password|apikey|api_key|openaikey|asaas)/i;
const MAX_VALUE_LENGTH = 10000;

const isBlocked = (key: string): boolean =>
  key.startsWith("_") || BLOCKED_KEYS.includes(key);

const maskValue = (key: string, value: string | null): string | null =>
  SECRET_PATTERN.test(key) && value ? "********" : value;

export const index = async (req: Request, res: Response): Promise<Response> => {
  const actor = actorOf(req);
  const settings = await Setting.findAll({
    where: {
      companyId: actor.companyId,
      key: { [Op.notLike]: "\\_%", [Op.notIn]: BLOCKED_KEYS }
    },
    attributes: ["key", "value", "updatedAt"],
    order: [["key", "ASC"]]
  });
  return res.json({
    settings: settings.map(setting => ({
      key: setting.key,
      value: maskValue(setting.key, setting.value),
      updatedAt: setting.updatedAt
    }))
  });
};

const normalizeEntries = (req: Request): Array<[string, string]> => {
  const body = req.body || {};
  let entries: Array<[string, unknown]>;
  if (req.params.key) {
    entries = [[req.params.key, body.value]];
  } else if (body.settings && typeof body.settings === "object") {
    entries = Object.entries(body.settings);
  } else if (typeof body.key === "string") {
    entries = [[body.key, body.value]];
  } else {
    throw new AppError("ERR_INVALID_SETTING", 400);
  }
  if (!entries.length || entries.length > 50) {
    throw new AppError("ERR_INVALID_SETTING", 400);
  }
  return entries.map(([key, value]) => {
    if (typeof key !== "string" || !/^[A-Za-z_][A-Za-z0-9_]{0,63}$/.test(key)) {
      throw new AppError("ERR_INVALID_SETTING", 400);
    }
    if (isBlocked(key)) throw new AppError("ERR_NO_PERMISSION", 403);
    if (
      value === undefined ||
      value === null ||
      (typeof value === "object" && value !== null)
    ) {
      throw new AppError("ERR_INVALID_SETTING", 400);
    }
    const text = String(value);
    if (text.length > MAX_VALUE_LENGTH) {
      throw new AppError("ERR_INVALID_SETTING", 400);
    }
    return [key, text];
  });
};

export const update = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const actor = actorOf(req);
  const entries = normalizeEntries(req);
  const updated = [];
  // eslint-disable-next-line no-restricted-syntax
  for (const [key, value] of entries) {
    const setting = await UpdateSettingService({
      key,
      value,
      companyId: actor.companyId
    });
    updated.push({ key, value: maskValue(key, setting?.value ?? value) });
  }
  return res.json({ settings: updated });
};
