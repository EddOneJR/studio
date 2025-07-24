
import { config } from 'dotenv';

// Load environment variables from .env file
config();

// Validate that the required environment variables are set
if (!process.env.GCLOUD_PROJECT) {
  process.env.GCLOUD_PROJECT = 'help3-htgh1';
}

if (!process.env.FIREBASE_PRIVATE_KEY || !process.env.FIREBASE_CLIENT_EMAIL) {
  throw new Error(
    'Firebase Admin initialization failed. Make sure FIREBASE_PRIVATE_KEY and FIREBASE_CLIENT_EMAIL environment variables are set.'
  );
}

export const firebaseAdminConfig = {
  projectId: process.env.GCLOUD_PROJECT,
  privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
  clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
};
