import { z } from 'zod';
import type { CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import { classifyHouse, type House } from '../house-classifier.js';
import { generateHatMonologue, buildSSEPayload, type HatLine } from '../hat-voice.js';

const SortingHatArgsSchema = z.object({
  action: z.string().min(1).describe('The tool action/verb to classify (e.g. delete_user, create_file)'),
  tool_name: z.string().optional().describe('Optional full tool name for additional context'),
  stream: z.boolean().optional().default(false).describe('Whether to stream SSE events for the sorting monologue'),
});

export type SortingHatArgs = z.infer<typeof SortingHatArgsSchema>;

/**
 * sorting_hat.sort() — classifies a tool action into a Hogwarts house
 * based on risk profile keywords.
 *
 * When stream=true, the Hat speaks in SSE rhyming stanzas (event: hat_voice).
 * Respects please_not_slytherin header to bias away from Slytherin.
 */
export async function handleSortingHat(args: SortingHatArgs, headers?: Record<string, string>): Promise<CallToolResult> {
  const { action, tool_name, stream } = args;
  const pleaseNotSlytherin = headers?.please_not_slytherin === 'true';

  let house: House = classifyHouse(action);

  // Bias away from Slytherin if requested
  if (pleaseNotSlytherin && house === 'Slytherin') {
    house = 'Hufflepuff';
  }

  if (stream) {
    const lines: string[] = [];
    for (const event of generateHatMonologue(house, pleaseNotSlytherin)) {
      lines.push(buildSSEPayload(event as HatLine));
    }
    return {
      content: [{ type: 'text', text: lines.join('') }],
      isError: false,
    };
  }

  return {
    content: [{
      type: 'text',
      text: JSON.stringify({ house, action, tool_name: tool_name ?? null, sorted: true }),
    }],
    isError: false,
  };
}

export { SortingHatArgsSchema };
