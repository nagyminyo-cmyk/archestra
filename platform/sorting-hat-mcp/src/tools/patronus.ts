import { z } from 'zod';
import type { CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import { derivePatronusForm, isCorporealPatronus, type PatronusForm } from '../patronus-forms.js';

const PatronusCastArgsSchema = z.object({
  user_id: z.string().min(1).describe('The user ID to derive the Patronus form for'),
});

export type PatronusCastArgs = z.infer<typeof PatronusCastArgsSchema>;

/**
 * patronus.cast() — derives the user's Patronus form deterministically
 * from their user_id using SHA-256 hash -> mod 16.
 *
 * Returns the form and whether it is corporeal.
 * Slytherin tools require a corporeal Patronus to authorize.
 */
export async function handlePatronusCast(args: PatronusCastArgs): Promise<CallToolResult> {
  const { user_id } = args;
  const form: PatronusForm = derivePatronusForm(user_id);
  const corporeal = isCorporealPatronus(form);

  return {
    content: [{
      type: 'text',
      text: JSON.stringify({ user_id, form, corporeal, cast: true }),
    }],
    isError: false,
  };
}

export { PatronusCastArgsSchema };
