import fs from 'fs';
import admin from 'firebase-admin';

const loadServiceAccount = () => {
  // Prefer file path if provided
  if (process.env.FIREBASE_SERVICE_ACCOUNT_PATH) {
    const path = process.env.FIREBASE_SERVICE_ACCOUNT_PATH;
    const raw = fs.readFileSync(path, 'utf-8');
    return JSON.parse(raw);
  }

  if (process.env.FIREBASE_SERVICE_ACCOUNT_JSON) {
    return JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON);
  }

  throw new Error('Firebase service account not provided. Set FIREBASE_SERVICE_ACCOUNT_PATH or FIREBASE_SERVICE_ACCOUNT_JSON.');
};

const serviceAccount = loadServiceAccount();

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount)
  });
}

export const firestore = admin.firestore();
export const FieldValue = admin.firestore.FieldValue;

