import auditLog from "../utils/audit-logger.js";

/**
 * Middleware para registrar operaciones de auditoría
 * @param {string} action - Descripción de la acción realizada
 */
const auditMiddleware = (action) => {
  return (req, res, next) => {
    // Guardar el método original res.json
    const originalJson = res.json.bind(res);

    // Override res.json para capturar la respuesta
    res.json = function (data) {
      // Solo registrar si la operación fue exitosa (status 2xx)
      if (res.statusCode >= 200 && res.statusCode < 300) {
        const logData = {
          action,
          userId: req.user ? req.user._id.toString() : "anonymous",
          userEmail: req.user ? req.user.email : "N/A",
          ip: req.ip || req.connection.remoteAddress,
          method: req.method,
          path: req.originalUrl,
          statusCode: res.statusCode,
          userAgent: req.get("user-agent"),
        };

        // Agregar información adicional según el tipo de acción
        if (req.body && Object.keys(req.body).length > 0) {
          // No registrar passwords
          const sanitizedBody = { ...req.body };
          delete sanitizedBody.password;
          logData.requestBody = sanitizedBody;
        }

        if (req.params && Object.keys(req.params).length > 0) {
          logData.params = req.params;
        }

        auditLog(logData);
      }

      // Llamar al método original
      return originalJson(data);
    };

    next();
  };
};

export default auditMiddleware;
