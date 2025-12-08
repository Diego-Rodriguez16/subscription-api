import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Crear carpeta de logs si no existe
const logsDir = path.join(__dirname, "..", "logs");
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

const logFilePath = path.join(logsDir, "audit.log");

/**
 * Registra eventos de auditoría en un archivo de log
 * @param {Object} logData - Datos del evento a registrar
 */
export const auditLog = (logData) => {
  const logEntry = {
    timestamp: new Date().toISOString(),
    ...logData,
  };

  const logLine = JSON.stringify(logEntry) + "\n";

  fs.appendFile(logFilePath, logLine, (err) => {
    if (err) {
      console.error("Error writing to audit log:", err);
    }
  });

  // También log en consola para desarrollo
  console.log("📝 AUDIT LOG:", logEntry);
};

/**
 * Lee los últimos N registros del log de auditoría
 * @param {number} count - Número de registros a leer
 * @returns {Array} Array de objetos de log
 */
export const readAuditLogs = (count = 100) => {
  try {
    if (!fs.existsSync(logFilePath)) {
      return [];
    }

    const logs = fs
      .readFileSync(logFilePath, "utf-8")
      .split("\n")
      .filter((line) => line.trim() !== "")
      .map((line) => JSON.parse(line))
      .slice(-count);

    return logs;
  } catch (error) {
    console.error("Error reading audit logs:", error);
    return [];
  }
};

export default auditLog;
