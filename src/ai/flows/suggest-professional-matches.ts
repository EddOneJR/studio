// src/ai/flows/suggest-professional-matches.ts
'use server';

/**
 * @fileOverview This file defines a Genkit flow for suggesting relevant professional matches to clients based on their service requests.
 *
 * - suggestProfessionalMatches - A function that takes a service request and returns a list of suggested professionals.
 * - SuggestProfessionalMatchesInput - The input type for the suggestProfessionalMatches function.
 * - SuggestProfessionalMatchesOutput - The output type for the suggestProfessionalMatches function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';


const SuggestProfessionalMatchesInputSchema = z.object({
  serviceRequest: z.string().describe('The service request from the client.'),
  clientInfo: z.string().optional().describe('Additional information about the client, if available.'),
  pastCases: z.string().optional().describe('Information on past successful cases, if available.'),
  availableProfessionalInfo: z.string().optional().describe('Available information about each service provider.'),
});

export type SuggestProfessionalMatchesInput = z.infer<
  typeof SuggestProfessionalMatchesInputSchema
>;

const SuggestProfessionalMatchesOutputSchema = z.object({
  suggestedProfessionals: z
    .array(z.string())
    .describe('A list of suggested professional IDs.'),
  reasoning: z
    .string()
    .optional()
    .describe('The reasoning behind the suggestions.'),
});

export type SuggestProfessionalMatchesOutput = z.infer<
  typeof SuggestProfessionalMatchesOutputSchema
>;

export async function suggestProfessionalMatches(
  input: SuggestProfessionalMatchesInput
): Promise<SuggestProfessionalMatchesOutput> {
  return suggestProfessionalMatchesFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestProfessionalMatchesPrompt',
  input: {
    schema: SuggestProfessionalMatchesInputSchema,
  },
  output: {
    schema: SuggestProfessionalMatchesOutputSchema,
  },
  prompt: `You are an AI assistant designed to suggest the most relevant professionals
  to clients based on their service requests. Consider past successful cases and
  available information about each service provider to find the best fit.

  Service Request: {{{serviceRequest}}}
  Client Info: {{{clientInfo}}}
  Past Cases: {{{pastCases}}}
  Available Professional Info: {{{availableProfessionalInfo}}}

  Based on the information above, suggest a list of professional IDs that would be
  the best fit for the client's service request.
  Explain your reasoning for the suggestions.`, // Added reasoning to prompt.
});

const suggestProfessionalMatchesFlow = ai.defineFlow(
  {
    name: 'suggestProfessionalMatchesFlow',
    inputSchema: SuggestProfessionalMatchesInputSchema,
    outputSchema: SuggestProfessionalMatchesOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
