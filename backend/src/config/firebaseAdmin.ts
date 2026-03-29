import admin from 'firebase-admin';
import { config } from './env.js';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

try {
  if (config.firebase.serviceAccountPath && !admin.apps.length) {
    const serviceAccountPath = path.resolve(__dirname, '../../..', config.firebase.serviceAccountPath.replace('../backend/', 'backend/'));
    
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccountPath),
      databaseURL: `https://${config.firebase.projectId}.firebaseio.com`, // if using realtime db
      projectId: config.firebase.projectId
    });
    console.log('✓ Firebase Admin initialized successfully');
  }
} catch (error) {
  console.error('✗ Firebase Admin initialization failed:', error);
}

export { admin };
