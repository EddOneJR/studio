
// The .env.local file is automatically loaded by Next.js in the development environment.
// We just need to ensure the project ID is set for Genkit.
if (!process.env.GCLOUD_PROJECT) {
  process.env.GCLOUD_PROJECT = 'help3-htgh1';
}

// Import flows after setting up the environment.
import './flows/user-actions';
