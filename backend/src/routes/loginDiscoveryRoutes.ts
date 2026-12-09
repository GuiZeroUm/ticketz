import { Router } from "express";
import * as LoginDiscoveryController from "../controllers/LoginDiscoveryController";
import {
  createLoginDiscoveryLimiters,
  requireLoginDiscovery
} from "../middleware/loginDiscovery";

// Montado em /auth/login: expoe /discover e /select (feature flag
// LOGIN_DISCOVERY_ENABLED). A flag e' checada antes dos limitadores.
export const buildLoginDiscoveryRoutes = (): Router => {
  const router = Router();
  const limiters = createLoginDiscoveryLimiters();

  router.post(
    "/discover",
    requireLoginDiscovery,
    ...limiters.discover,
    LoginDiscoveryController.discover
  );
  router.post(
    "/select",
    requireLoginDiscovery,
    ...limiters.select,
    LoginDiscoveryController.select
  );

  return router;
};

export default buildLoginDiscoveryRoutes();
