
import { config } from 'dotenv';
config();

// Ensure the project is set for Genkit environment
if (!process.env.GCLOUD_PROJECT) {
  process.env.GCLOUD_PROJECT = 'help3-htgh1';
}

import './flows/user-actions';
