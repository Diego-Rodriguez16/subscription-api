import { Router } from "express";
import { getAuditLogs } from "../controllers/audit.controller.js";
import authorize from "../middlewares/auth.middleware.js";

const auditRouter = Router();

// Endpoint para consultar logs de auditoría
// En producción, agregar middleware de role admin
auditRouter.get("/logs", authorize, getAuditLogs);

export default auditRouter;
