import { Request, Response } from "express";
import { getIO } from "../libs/socket";
import { SendRefreshToken } from "../helpers/SendRefreshToken";
import {
  AuthenticatedResult,
  discoverLogin,
  selectLoginCompany
} from "../services/UserServices/LoginDiscoveryService";

const respondAuthenticated = (
  res: Response,
  result: AuthenticatedResult
): Response => {
  SendRefreshToken(res, result.refreshToken);

  const { user } = result;
  getIO()
    .to(`user-${user.id}`)
    .emit(`company-${user.companyId}-auth`, {
      action: "update",
      user: { id: user.id, email: user.email, companyId: user.companyId }
    });

  return res.status(200).json({
    status: result.status,
    token: result.token,
    user,
    company: result.company
  });
};

export const discover = async (
  req: Request,
  res: Response
): Promise<Response> => {
  res.set("Cache-Control", "no-store");
  const result = await discoverLogin(req.body?.email, req.body?.password);
  if (result.status === "authenticated") {
    return respondAuthenticated(res, result);
  }
  return res.status(200).json(result);
};

export const select = async (
  req: Request,
  res: Response
): Promise<Response> => {
  res.set("Cache-Control", "no-store");
  const result = await selectLoginCompany(
    req.body?.selectionToken,
    req.body?.companyId
  );
  return respondAuthenticated(res, result);
};
