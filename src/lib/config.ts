
// The .env.local file is automatically loaded by Next.js.
// This file can be used for other shared configurations if needed.

// Ensure the project is set for Genkit environment before any other imports
if (!process.env.GCLOUD_PROJECT) {
  process.env.GCLOUD_PROJECT = 'help3-htgh1';
}

export const firebaseAdminConfig = {
  projectId: process.env.GCLOUD_PROJECT,
  privateKey: process.env.FIREBASE_PRIVATE_KEY,
  clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
};
