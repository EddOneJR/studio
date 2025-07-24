
import { config } from 'dotenv';

// Load environment variables from .env file
config();

// Validate that the required environment variables are set
if (!process.env.GCLOUD_PROJECT) {
  process.env.GCLOUD_PROJECT = 'help3-htgh1';
}

export const firebaseAdminConfig = {
  projectId: process.env.GCLOUD_PROJECT,
  privateKey: process.env.FIREBASE_PRIVATE_KEY, // May be undefined in production
  clientEmail: process.env.FIREBASE_CLIENT_EMAIL, // May be undefined in production
};
