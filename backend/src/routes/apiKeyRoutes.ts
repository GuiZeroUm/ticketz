import { Router } from "express";
import isAuth from "../middleware/isAuth";
import * as ApiKeysController from "../controllers/ExternalApiV1/ApiKeysController";

const apiKeyRoutes = Router();

apiKeyRoutes.get("/api-keys", isAuth, ApiKeysController.index);
apiKeyRoutes.post("/api-keys", isAuth, ApiKeysController.store);
apiKeyRoutes.delete("/api-keys/:id", isAuth, ApiKeysController.remove);

export default apiKeyRoutes;
