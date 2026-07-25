import admin from 'firebase-admin';
import { config } from './env.js';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

try {
  if (!admin.apps.length) {
    let credential;

    if (config.firebase.serviceAccountJson) {
      // Use direct JSON string from env var (for Vercel/Production)
      try {
        const serviceAccount = JSON.parse(config.firebase.serviceAccountJson);
        credential = admin.credential.cert(serviceAccount);
      } catch (parseError) {
        console.error('✗ Failed to parse FIREBASE_SERVICE_ACCOUNT_JSON:', parseError);
      }
    } else if (config.firebase.serviceAccountPath) {
      // Use file path (for local development)
      const serviceAccountPath = path.isAbsolute(config.firebase.serviceAccountPath)
        ? config.firebase.serviceAccountPath
        : path.resolve(process.cwd(), config.firebase.serviceAccountPath);

      if (fs.existsSync(serviceAccountPath)) {
        credential = admin.credential.cert(serviceAccountPath);
      } else {
        console.warn(`⚠ Firebase service account file not found at ${serviceAccountPath}`);
      }
    }

    if (credential) {
      admin.initializeApp({
        credential,
        databaseURL: config.firebase.projectId
          ? `https://${config.firebase.projectId}.firebaseio.com`
          : undefined,
        projectId: config.firebase.projectId
      });
      console.log('✓ Firebase Admin initialized successfully');
    } else {
      console.warn('⚠ Firebase Admin initialization skipped: No credentials provided');
    }
  }
} catch (error) {
  console.error('✗ Firebase Admin initialization failed:', error);
}

export { admin };
