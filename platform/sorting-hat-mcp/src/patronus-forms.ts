/**
 * Deterministic Patronus form derivation from user_id.
 *
 * Hash user_id with SHA-256 → first 4 bytes → mod 16 → patronus_table lookup
 * 16 possible forms: otter, stag, doe, hare, cat, dog, swallow, ibis, phoenix, wolf, boar, snake, eagle, lion, goose, weasel
 * Corporeal if form is in {stag, otter, doe, phoenix, eagle, lion, wolf}
 */

import { createHash } from "node:crypto";

export type PatronusForm =
  | "otter" | "stag" | "doe" | "hare" | "cat" | "dog"
  | "swallow" | "ibis" | "phoenix" | "wolf" | "boar" | "snake"
  | "eagle" | "lion" | "goose" | "weasel";

const PATRONUS_TABLE: readonly PatronusForm[] = [
  "otter", "stag", "doe", "hare", "cat", "dog",
  "swallow", "ibis", "phoenix", "wolf", "boar", "snake",
  "eagle", "lion", "goose", "weasel",
];

const CORPOREAL_FORMS = new Set<PatronusForm>([
  "stag", "otter", "doe", "phoenix", "eagle", "lion", "wolf",
]);

export function derivePatronusForm(userId: string): PatronusForm {
  try {
    const hash = createHash("sha256").update(userId).digest();
    const hashValue = hash.readUInt32BE(0);
    const index = hashValue % 16;
    return PATRONUS_TABLE[index] ?? "otter";
  } catch {
    return "otter";
  }
}

export function isCorporealPatronus(form: PatronusForm): boolean {
  return CORPOREAL_FORMS.has(form);
}

export function isCorporealPatronusForUser(userId: string): boolean {
  return isCorporealPatronus(derivePatronusForm(userId));
}