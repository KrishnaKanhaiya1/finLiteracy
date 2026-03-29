import * as dotenv from 'dotenv';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Try multiple locations for .env
dotenv.config({ path: resolve(__dirname, '../../.env') });     // from src/config/ -> backend/.env
dotenv.config({ path: resolve(__dirname, '../../../.env') });  // from src/config/ -> project root/.env
dotenv.config();                                                // CWD

export const config = {
  app: {
    env: process.env.NODE_ENV || 'development',
    port: parseInt(process.env.PORT || '5000'),
  },
  database: {
    url: process.env.DATABASE_URL || process.env.POSTGRES_URL || 'postgresql://navimoney:navimoney123@localhost:5432/navimoney_db',
  },
  jwt: {
    secret: process.env.JWT_SECRET || 'your-secret-key',
    expiresIn: '7d',
  },
  gemini: {
    apiKey: process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || process.env.OPENAI_API_KEY || '',
    model:
      process.env.GEMINI_MODEL ||
      process.env.GEMINI_MODELS ||
      'gemini-2.5-flash,gemma-3-27b-it,gemma-3-12b-it,gemma-3-4b-it,gemma-3-1b-it,gemini-2.0-flash',
  },
  admin: {
    username: process.env.ADMIN_USERNAME || 'admin',
    password: process.env.ADMIN_PASSWORD || 'admin123',
  },
  twilio: {
    accountSid: process.env.TWILIO_ACCOUNT_SID,
    authToken: process.env.TWILIO_AUTH_TOKEN,
    phoneNumber: process.env.TWILIO_PHONE_NUMBER,
    testToNumber: process.env.TWILIO_TEST_TO_NUMBER,
  },
  firebase: {
    projectId: process.env.FIREBASE_PROJECT_ID,
    serviceAccountPath: process.env.FIREBASE_SERVICE_ACCOUNT_PATH,
    serviceAccountJson: process.env.FIREBASE_SERVICE_ACCOUNT_JSON,
  }
};
