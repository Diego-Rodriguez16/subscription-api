import { readAuditLogs } from "../utils/audit-logger.js";

/**
 * Obtener logs de auditoría
 * Solo para propósitos de demostración y testing
 */
export const getAuditLogs = async (req, res, next) => {
  try {
    // En producción, esto debería estar protegido con roles de administrador
    const count = req.query.count ? parseInt(req.query.count) : 100;
    const logs = readAuditLogs(count);

    res.status(200).json({
      success: true,
      count: logs.length,
      data: logs,
    });
  } catch (error) {
    next(error);
  }
};

export default {
  getAuditLogs,
};
