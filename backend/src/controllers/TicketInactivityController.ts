import { Request, Response } from "express";
import AppError from "../errors/AppError";
import {
  listCompaniesWithInactivityFlag,
  setInactivityAutomationAvailable
} from "../services/TicketServices/TicketInactivityFeatureService";
import {
  ShowInactivitySettingsService,
  UpdateInactivitySettingsService
} from "../services/TicketServices/TicketInactivitySettingsService";

const positiveInt = (value: unknown): number | null => {
  if (typeof value !== "string" || !/^\d{1,9}$/.test(value)) return null;
  const parsed = Number(value);
  return parsed > 0 ? parsed : null;
};

export const show = async (req: Request, res: Response): Promise<Response> => {
  res.setHeader("Cache-Control", "no-store");
  return res.json(await ShowInactivitySettingsService(req.user.companyId));
};

export const update = async (
  req: Request,
  res: Response
): Promise<Response> => {
  return res.json(
    await UpdateInactivitySettingsService(req.user.companyId, req.body)
  );
};

export const companies = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const { searchParam, pageNumber } = req.query;
  if (pageNumber !== undefined && positiveInt(pageNumber) === null) {
    throw new AppError("ERR_INACTIVITY_INVALID_REQUEST", 400);
  }
  const result = await listCompaniesWithInactivityFlag({
    searchParam: typeof searchParam === "string" ? searchParam : "",
    pageNumber: pageNumber === undefined ? 1 : positiveInt(pageNumber)
  });
  return res.json(result);
};

export const updateCompany = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const companyId = positiveInt(req.params.companyId);
  const { enabled } = req.body || {};
  if (companyId === null || typeof enabled !== "boolean") {
    throw new AppError("ERR_INACTIVITY_INVALID_REQUEST", 400);
  }
  return res.json(await setInactivityAutomationAvailable(companyId, enabled));
};
