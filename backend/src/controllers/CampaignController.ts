import * as Yup from "yup";
import { Request, Response } from "express";
import { getIO } from "../libs/socket";
import { head } from "lodash";
import fs from "fs";
import path from "path";

import ListService from "../services/CampaignService/ListService";
import CreateService from "../services/CampaignService/CreateService";
import ShowService from "../services/CampaignService/ShowService";
import UpdateService from "../services/CampaignService/UpdateService";
import DeleteService from "../services/CampaignService/DeleteService";
import FindService from "../services/CampaignService/FindService";
import ListShippingService from "../services/CampaignService/ListShippingService";
import ListCampaignTemplatesService from "../services/MetaWhatsAppServices/ListCampaignTemplatesService";
import GetMetaPhoneNumberHealthService from "../services/MetaWhatsAppServices/GetMetaPhoneNumberHealthService";
import sentInLast24h from "../services/CampaignService/sentInLast24h";
import Whatsapp from "../models/Whatsapp";

import Campaign from "../models/Campaign";
import ContactListItem from "../models/ContactListItem";

import AppError from "../errors/AppError";
import { assertMediaEditable } from "../services/CampaignService/composedCampaignData";
import ListApprovalNotices from "../services/CampaignService/ListApprovalNotices";
import SubmitCampaignApproval from "../services/CampaignService/SubmitCampaignApproval";
import { CancelService } from "../services/CampaignService/CancelService";
import { RestartService } from "../services/CampaignService/RestartService";

type IndexQuery = {
  searchParam: string;
  pageNumber: string;
  companyId: string | number;
};

type StoreData = {
  name: string;
  status: string;
  confirmation: boolean;
  scheduledAt: Date;
  companyId: number;
  contactListId: number;
};

type FindParams = {
  companyId: string;
};

export const index = async (req: Request, res: Response): Promise<Response> => {
  const { searchParam, pageNumber } = req.query as IndexQuery;
  const { companyId } = req.user;

  const { records, count, hasMore } = await ListService({
    searchParam,
    pageNumber,
    companyId
  });

  return res.json({ records, count, hasMore });
};

export const store = async (req: Request, res: Response): Promise<Response> => {
  const { companyId } = req.user;
  const data = req.body as StoreData;

  const schema = Yup.object().shape({
    name: Yup.string().required()
  });

  try {
    await schema.validate(data);
  } catch (err: any) {
    throw new AppError(err.message);
  }

  const record = await CreateService({
    ...data,
    companyId
  });

  const io = getIO();
  io.to(`company-${companyId}-mainchannel`).emit(
    `company-${companyId}-campaign`,
    {
      action: "create",
      record
    }
  );

  return res.status(200).json(record);
};

export const show = async (req: Request, res: Response): Promise<Response> => {
  const { id } = req.params;
  const { companyId } = req.user;

  const record = await ShowService(id, companyId);

  return res.status(200).json(record);
};

export const update = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const data = req.body as StoreData;
  const { companyId } = req.user;

  const schema = Yup.object().shape({
    name: Yup.string().required()
  });

  try {
    await schema.validate(data);
  } catch (err: any) {
    throw new AppError(err.message);
  }

  const { id } = req.params;

  const record = await UpdateService({
    ...data,
    id: parseInt(id, 10),
    companyId
  });

  const io = getIO();
  io.to(`company-${companyId}-mainchannel`).emit(
    `company-${companyId}-campaign`,
    {
      action: "update",
      record
    }
  );

  return res.status(200).json(record);
};

export const cancel = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const { id } = req.params;

  await CancelService(+id, req.user.companyId);

  return res.status(204).json({ message: "Cancelamento realizado" });
};

export const restart = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const { id } = req.params;

  await RestartService(+id, req.user.companyId);

  return res.status(204).json({ message: "Reinício dos disparos" });
};

export const remove = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const { id } = req.params;
  const { companyId } = req.user;

  await DeleteService(id, companyId);

  const io = getIO();
  io.to(`company-${companyId}-mainchannel`).emit(
    `company-${companyId}-campaign`,
    {
      action: "delete",
      id
    }
  );

  return res.status(200).json({ message: "Campaign deleted" });
};

export const findList = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const params: FindParams = { companyId: String(req.user.companyId) };
  const records: Campaign[] = await FindService(params);

  return res.status(200).json(records);
};

export const mediaUpload = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const { id } = req.params;
  const files = req.files as Express.Multer.File[];
  const file = head(files);

  const campaign = await Campaign.findOne({
    where: { id, companyId: req.user.companyId }
  });
  if (!campaign) {
    throw new AppError("ERR_NO_CAMPAIGN_FOUND", 404);
  }
  assertMediaEditable(campaign);

  try {
    campaign.mediaPath = file.filename;
    campaign.mediaName = file.originalname;
    await campaign.save();
    return res.send({ mensagem: "Mensagem enviada" });
  } catch (err: any) {
    throw new AppError(err.message);
  }
};

export const deleteMedia = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const { id } = req.params;

  const campaign = await Campaign.findOne({
    where: { id, companyId: req.user.companyId }
  });
  if (!campaign) {
    throw new AppError("ERR_NO_CAMPAIGN_FOUND", 404);
  }
  assertMediaEditable(campaign);

  try {
    const filePath = path.resolve("public", campaign.mediaPath);
    const fileExists = fs.existsSync(filePath);
    if (fileExists) {
      fs.unlinkSync(filePath);
    }

    campaign.mediaPath = null;
    campaign.mediaName = null;
    await campaign.save();
    return res.send({ mensagem: "Arquivo excluído" });
  } catch (err: any) {
    throw new AppError(err.message);
  }
};

const findOfficialConnection = async (
  whatsappId: unknown,
  companyId: number
): Promise<Whatsapp> => {
  const connection = await Whatsapp.findOne({
    where: { id: Number(whatsappId) || 0, companyId }
  });

  if (!connection || connection.apiMode !== "official") {
    throw new AppError("ERR_WAPP_NOT_FOUND", 404);
  }

  return connection;
};

// Templates aprovados da conexao oficial (com cabecalho de midia e botoes).
export const templates = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const connection = await findOfficialConnection(
    req.query.whatsappId,
    req.user.companyId
  );

  return res.json(await ListCampaignTemplatesService(connection));
};

// Saude do numero oficial: qualidade, teto de 24 h e quanto ja foi usado.
export const health = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const connection = await findOfficialConnection(
    req.query.whatsappId,
    req.user.companyId
  );

  const [phone, usedLast24h, recipients] = await Promise.all([
    GetMetaPhoneNumberHealthService(connection),
    sentInLast24h(connection.id),
    req.query.contactListId
      ? ContactListItem.count({
          where: {
            contactListId: Number(req.query.contactListId) || 0,
            companyId: req.user.companyId,
            isWhatsappValid: true
          }
        })
      : null
  ]);

  return res.json({ ...phone, usedLast24h, recipients });
};

// Envia para a Meta a campanha escrita na tela. O agendamento so passa a valer
// quando a aprovacao chegar.
export const submit = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const { companyId } = req.user;

  const record = await SubmitCampaignApproval({
    id: Number(req.params.id) || 0,
    companyId,
    userId: Number(req.user.id)
  });

  getIO()
    .to(`company-${companyId}-mainchannel`)
    .emit(`company-${companyId}-campaign`, { action: "update", record });

  return res.json(record);
};

export const approvalNotices = async (
  req: Request,
  res: Response
): Promise<Response> =>
  res.json(
    await ListApprovalNotices({
      companyId: req.user.companyId,
      userId: Number(req.user.id),
      isAdmin: req.user.profile === "admin"
    })
  );

export const shipping = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const { status, pageNumber } = req.query as {
    status?: string;
    pageNumber?: string;
  };

  return res.json(
    await ListShippingService({
      campaignId: req.params.id,
      companyId: req.user.companyId,
      status,
      pageNumber
    })
  );
};
