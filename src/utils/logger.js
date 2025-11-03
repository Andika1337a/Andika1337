import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const logDir = path.join(__dirname, '..', '..', 'logs');

if (!fs.existsSync(logDir)) {
  fs.mkdirSync(logDir, { recursive: true });
}

function getTimestamp() {
  return new Date().toISOString();
}

function formatMessage(level, message, data = null) {
  const logEntry = {
    timestamp: getTimestamp(),
    level,
    message,
  };

  if (data) {
    logEntry.data = data;
  }

  return JSON.stringify(logEntry);
}

function writeLog(level, message, data = null) {
  const logMessage = formatMessage(level, message, data);
  const logFile = path.join(logDir, `${new Date().toISOString().split('T')[0]}.log`);

  console.log(`[${level.toUpperCase()}] ${message}`, data || '');
  
  fs.appendFileSync(logFile, logMessage + '\n');
}

export const logger = {
  info: (message, data) => writeLog('info', message, data),
  error: (message, data) => writeLog('error', message, data),
  warn: (message, data) => writeLog('warn', message, data),
  success: (message, data) => writeLog('success', message, data),
};
