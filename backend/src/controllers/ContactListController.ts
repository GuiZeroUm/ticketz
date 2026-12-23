import * as Yup from "yup";
import { Request, Response } from "express";
import { getIO } from "../libs/socket";

import ListService from "../services/ContactListService/ListService";
import CreateService from "../services/ContactListService/CreateService";
import ShowService from "../services/ContactListService/ShowService";
import UpdateService from "../services/ContactListService/UpdateService";
import DeleteService from "../services/ContactListService/DeleteService";
import FindService from "../services/ContactListService/FindService";
import {
  audienceOptions,
  previewAudience
} from "../services/ContactListService/audience";
import RefreshContactList from "../services/ContactListService/RefreshContactList";
import ContactListItem from "../models/ContactListItem";
import { head } from "lodash";

import ContactList, { ContactListFilters } from "../models/ContactList";

import AppError from "../errors/AppError";
import { ImportContacts } from "../services/ContactListService/ImportContacts";

type IndexQuery = {
  searchParam: string;
  pageNumber: string;
  companyId: string | number;
};

type StoreData = {
  name: string;
  companyId: string;
  filters?: ContactListFilters | null;
  autoUpdate?: boolean;
};

// A tela mostra a quantidade; sem ela a lista recem-criada aparecia com zero.
const withCount = async (record: ContactList) => ({
  ...record.get({ plain: true }),
  contactsCount: await ContactListItem.count({
    where: { contactListId: record.id }
  })
});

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

  const record = await withCount(
    await CreateService({
      ...data,
      companyId
    })
  );

  const io = getIO();
  io.to(`company-${companyId}-mainchannel`).emit(
    `company-${companyId}-ContactList`,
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

  const record = await withCount(
    await UpdateService({
      ...data,
      id,
      companyId
    })
  );

  const io = getIO();
  io.to(`company-${companyId}-mainchannel`).emit(
    `company-${companyId}-ContactList`,
    {
      action: "update",
      record
    }
  );

  return res.status(200).json(record);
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
    `company-${companyId}-ContactList`,
    {
      action: "delete",
      id
    }
  );

  return res.status(200).json({ message: "Contact list deleted" });
};

export const filterOptions = async (
  req: Request,
  res: Response
): Promise<Response> => res.json(await audienceOptions(req.user.companyId));

export const preview = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const { filters, search, pageNumber } = req.body;

  return res.json(
    await previewAudience(req.user.companyId, filters, {
      search: String(search || ""),
      pageNumber: Number(pageNumber) || 1
    })
  );
};

export const refresh = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const list = await ShowService(req.params.id, req.user.companyId);
  const result = await RefreshContactList(list.id);

  if (result.status === "IN_USE") {
    throw new AppError("ERR_CONTACTLIST_IN_USE", 409);
  }

  return res.json(result);
};

export const findList = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const params: FindParams = { companyId: String(req.user.companyId) };
  const records: ContactList[] = await FindService(params);

  return res.status(200).json(records);
};

export const upload = async (req: Request, res: Response) => {
  const files = req.files as Express.Multer.File[];
  const file: Express.Multer.File = head(files) as Express.Multer.File;
  const { id } = req.params;
  const { companyId } = req.user;

  await ShowService(+id, companyId);

  const response = await ImportContacts(+id, companyId, file);

  const io = getIO();

  io.to(`company-${companyId}-mainchannel`).emit(
    `company-${companyId}-ContactListItem-${+id}`,
    {
      action: "reload",
      records: response
    }
  );

  return res.status(200).json(response);
};
