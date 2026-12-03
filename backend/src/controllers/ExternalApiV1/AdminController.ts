import * as Yup from "yup";
import { Request, Response } from "express";
import AppError from "../../errors/AppError";
import { getPlatformCompanyId } from "../../helpers/platformSuper";
import {
  hasCentralizedBillingFields,
  isBillingConsoleCompany
} from "../../helpers/billingConsole";
import Company from "../../models/Company";
import Plan from "../../models/Plan";
import CreateCompanyService from "../../services/CompanyService/CreateCompanyService";
import DeleteCompanyService from "../../services/CompanyService/DeleteCompanyService";
import ListCompaniesService from "../../services/CompanyService/ListCompaniesService";
import ShowCompanyService from "../../services/CompanyService/ShowCompanyService";
import UpdateCompanyService from "../../services/CompanyService/UpdateCompanyService";
import CreatePlanService from "../../services/PlanService/CreatePlanService";
import DeletePlanService from "../../services/PlanService/DeletePlanService";
import ListPlansService from "../../services/PlanService/ListPlansService";
import ShowPlanService from "../../services/PlanService/ShowPlanService";
import UpdatePlanService from "../../services/PlanService/UpdatePlanService";
import { actorOf, parseId } from "./helpers";

// Rotas exclusivas do superadmin da plataforma (empresa master).

// A empresa master (MASTER_COMPANY_ID, padrao 1) e a empresa 1 nunca podem
// ser excluidas nem desativadas.
export const isProtectedCompany = (id: number): boolean =>
  id === 1 || id === getPlatformCompanyId();

const validate = async (
  schema: Yup.AnyObjectSchema,
  body: unknown
): Promise<Record<string, unknown>> => {
  try {
    return await schema.validate(body ?? {}, { abortEarly: true });
  } catch (error) {
    throw new AppError((error as Error).message || "ERR_VALIDATION", 400);
  }
};

const companyBase = {
  name: Yup.string().min(2, "ERR_COMPANY_INVALID_NAME"),
  phone: Yup.string().nullable(),
  email: Yup.string().email("ERR_COMPANY_INVALID_EMAIL"),
  status: Yup.boolean(),
  planId: Yup.number().integer().positive().nullable(),
  dueDate: Yup.string().nullable(),
  recurrence: Yup.string(),
  language: Yup.string(),
  timezone: Yup.string().nullable(),
  slug: Yup.string().nullable(),
  trialDays: Yup.number().integer().min(0).max(3650),
  dueDay: Yup.number().integer().min(1).max(31),
  campaignsEnabled: Yup.boolean()
};

// Criacao nunca usa senha padrao: a senha do admin inicial e obrigatoria.
const createCompanySchema = Yup.object()
  .shape({
    ...companyBase,
    name: companyBase.name.required("ERR_COMPANY_INVALID_NAME"),
    email: companyBase.email.required("ERR_COMPANY_INVALID_EMAIL"),
    password: Yup.string()
      .min(8, "ERR_COMPANY_INVALID_PASSWORD")
      .required("ERR_COMPANY_INVALID_PASSWORD"),
    whatsappMode: Yup.string().oneOf(
      ["normal", "meta"],
      "ERR_COMPANY_INVALID_WHATSAPP_MODE"
    )
  })
  .noUnknown(true, "ERR_UNKNOWN_FIELD")
  .strict(true);

const updateCompanySchema = Yup.object()
  .shape(companyBase)
  .noUnknown(true, "ERR_UNKNOWN_FIELD")
  .strict(true);

const planSchema = (required: boolean) =>
  Yup.object()
    .shape({
      name: required
        ? Yup.string().min(2, "ERR_PLAN_INVALID_NAME").required()
        : Yup.string().min(2, "ERR_PLAN_INVALID_NAME"),
      users: Yup.number().integer().min(0),
      connections: Yup.number().integer().min(0),
      queues: Yup.number().integer().min(0),
      value: Yup.number().min(0),
      currency: Yup.string().max(8),
      isPublic: Yup.boolean()
    })
    .noUnknown(true, "ERR_UNKNOWN_FIELD")
    .strict(true);

const assertPlanExists = async (planId: unknown): Promise<void> => {
  if (planId === undefined || planId === null) return;
  const exists = await Plan.count({ where: { id: Number(planId) } });
  if (!exists) throw new AppError("ERR_NO_PLAN_FOUND", 404);
};

const companyIdOf = (req: Request): number =>
  parseId(req.params.id, "ERR_NO_COMPANY_FOUND");

// ---- Empresas ----
export const listCompanies = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const result = await ListCompaniesService({
    searchParam:
      typeof req.query.searchParam === "string" ? req.query.searchParam : "",
    pageNumber:
      typeof req.query.pageNumber === "string" ? req.query.pageNumber : "1"
  });
  return res.json(result);
};

export const showCompany = async (
  req: Request,
  res: Response
): Promise<Response> => res.json(await ShowCompanyService(companyIdOf(req)));

export const storeCompany = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const data = await validate(createCompanySchema, req.body);
  await assertPlanExists(data.planId);
  const company = await CreateCompanyService(
    data as unknown as Parameters<typeof CreateCompanyService>[0]
  );
  return res.status(201).json(company);
};

const assertBillingNotCentralized = async (
  req: Request,
  data: Record<string, unknown>
): Promise<void> => {
  if (!hasCentralizedBillingFields(data)) return;
  const requesterCompany = await Company.findByPk(actorOf(req).companyId, {
    attributes: ["id", "slug"]
  });
  if (isBillingConsoleCompany(requesterCompany)) {
    throw new AppError("ERR_BILLING_MANAGED_IN_CENTRAL", 409);
  }
};

export const updateCompany = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const id = companyIdOf(req);
  const data = await validate(updateCompanySchema, req.body);
  if (data.status === false && isProtectedCompany(id)) {
    throw new AppError("ERR_PROTECTED_COMPANY", 403);
  }
  await ShowCompanyService(id);
  await assertPlanExists(data.planId);
  await assertBillingNotCentralized(req, data);
  const company = await UpdateCompanyService({
    id,
    ...(data as { name?: string })
  } as Parameters<typeof UpdateCompanyService>[0]);
  return res.json(company);
};

export const setCompanyStatus = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const id = companyIdOf(req);
  const { status } = req.body || {};
  if (typeof status !== "boolean") {
    throw new AppError("ERR_INVALID_STATUS", 400);
  }
  if (!status && isProtectedCompany(id)) {
    throw new AppError("ERR_PROTECTED_COMPANY", 403);
  }
  const current = await ShowCompanyService(id);
  const company = await UpdateCompanyService({
    id,
    name: current.name,
    status
  } as Parameters<typeof UpdateCompanyService>[0]);
  return res.json({ id: company.id, status: company.status });
};

// Exclusao exige a empresa desativada antes e a confirmacao pelo nome.
export const removeCompany = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const id = companyIdOf(req);
  if (isProtectedCompany(id) || id === actorOf(req).companyId) {
    throw new AppError("ERR_PROTECTED_COMPANY", 403);
  }
  const company = await ShowCompanyService(id);
  if (company.status !== false) {
    throw new AppError("ERR_COMPANY_MUST_BE_INACTIVE", 409);
  }
  if (req.query.confirm !== company.name) {
    throw new AppError("ERR_CONFIRMATION_MISMATCH", 400);
  }
  await DeleteCompanyService(String(id));
  return res.json({ deleted: true, id });
};

// ---- Planos ----
const planIdOf = (req: Request): number =>
  parseId(req.params.id, "ERR_NO_PLAN_FOUND");

export const listPlans = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const result = await ListPlansService({
    searchParam:
      typeof req.query.searchParam === "string" ? req.query.searchParam : "",
    pageNumber:
      typeof req.query.pageNumber === "string" ? req.query.pageNumber : "1"
  });
  return res.json(result);
};

export const showPlan = async (
  req: Request,
  res: Response
): Promise<Response> => res.json(await ShowPlanService(planIdOf(req)));

export const storePlan = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const data = await validate(planSchema(true), req.body);
  const plan = await CreatePlanService({
    users: 0,
    connections: 0,
    queues: 0,
    value: 0,
    isPublic: false,
    ...(data as { name: string })
  });
  return res.status(201).json(plan);
};

// O id vem sempre da URL, nunca do corpo.
export const updatePlan = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const id = planIdOf(req);
  const data = await validate(planSchema(false), req.body);
  const plan = await UpdatePlanService({
    ...(data as { name: string }),
    id
  });
  return res.json(plan);
};

export const removePlan = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const id = planIdOf(req);
  await ShowPlanService(id);
  const inUse = await Company.count({ where: { planId: id } });
  if (inUse > 0) throw new AppError("ERR_PLAN_IN_USE", 409);
  await DeletePlanService(String(id));
  return res.json({ deleted: true, id });
};
