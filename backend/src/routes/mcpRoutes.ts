import { Router } from "express";
import * as McpController from "../controllers/McpController";
import { mcpCallLimiter } from "../middleware/mcpRateLimit";
import mcpHostGuard from "../middleware/mcpHostGuard";

const routes = Router();

routes.post(
  "/mcp",
  mcpHostGuard,
  mcpCallLimiter,
  McpController.authenticate,
  McpController.post
);
routes.get("/mcp", McpController.methodNotAllowed);
routes.delete("/mcp", McpController.methodNotAllowed);

export default routes;
