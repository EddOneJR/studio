// Explicitly load environment variables from a .env file
// at the root of the project. This is necessary because the Genkit
// server runs in a separate process and doesn't automatically load
// environment variables from .env.local like Next.js does.
require('dotenv').config({ path: '.env' });


// The .env.local file is automatically loaded by Next.js in the development environment.
// We just need to ensure the project ID is set for Genkit.
if (!process.env.GCLOUD_PROJECT) {
  process.env.GCLOUD_PROJECT = 'help3-htgh1';
}

// Import flows after setting up the environment.
import './flows/user-actions';
