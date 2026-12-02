import { Router } from "express";
import isAuth from "../middleware/isAuth";
import isAdmin from "../middleware/isAdmin";
import isSuper from "../middleware/isSuper";
import * as TicketInactivityController from "../controllers/TicketInactivityController";

const routes = Router();

// Company admins read and change their own company's automation settings.
routes.get(
  "/ticket-inactivity/settings",
  isAuth,
  isAdmin,
  TicketInactivityController.show
);

routes.put(
  "/ticket-inactivity/settings",
  isAuth,
  isAdmin,
  TicketInactivityController.update
);

// Only the super admin makes the feature available to a company.
routes.get(
  "/ticket-inactivity/admin/companies",
  isAuth,
  isSuper,
  TicketInactivityController.companies
);

routes.put(
  "/ticket-inactivity/admin/companies/:companyId",
  isAuth,
  isSuper,
  TicketInactivityController.updateCompany
);

export default routes;
