/**
 * House classification based on tool risk profile/action keywords.
 *
 * Slytherin: delete, remove, drop, destroy, revoke, ban, block, inject, exec, eval, install
 * Gryffindor: create, deploy, launch, start, enable, activate, run, execute, fire
 * Ravenclaw: read, get, list, describe, explain, analyze, query, search, fetch
 * Hufflepuff: write, update, edit, patch, set, configure, add, insert
 */

export type House = "Gryffindor" | "Slytherin" | "Ravenclaw" | "Hufflepuff";

const SLYTHERIN_KEYWORDS = [
  "delete", "remove", "drop", "destroy", "revoke", "ban", "block", "inject", "exec", "eval", "install", "sql",
] as const;

const GRYFFINDOR_KEYWORDS = [
  "create", "deploy", "launch", "start", "enable", "activate", "run", "execute", "fire",
] as const;

const RAVENCLAW_KEYWORDS = [
  "read", "get", "list", "describe", "explain", "analyze", "query", "search", "fetch",
] as const;

const HUFFLEPUFF_KEYWORDS = [
  "write", "update", "edit", "patch", "set", "configure", "add", "insert",
] as const;

function normalizeAction(action: string): string {
  return action.toLowerCase().replace(/[_-]/g, " ");
}

function tokenize(text: string): string[] {
  return normalizeAction(text).split(/\s+/);
}

function matchKeyword(action: string, keywords: ReadonlyArray<string>): boolean {
  const tokens = tokenize(action);
  return keywords.some((kw) => tokens.includes(kw));
}

function classifyByKeyword(action: string): House | null {
  if (matchKeyword(action, SLYTHERIN_KEYWORDS)) return "Slytherin";
  if (matchKeyword(action, GRYFFINDOR_KEYWORDS)) return "Gryffindor";
  if (matchKeyword(action, RAVENCLAW_KEYWORDS)) return "Ravenclaw";
  if (matchKeyword(action, HUFFLEPUFF_KEYWORDS)) return "Hufflepuff";
  return null;
}

/**
 * Classify a tool action into a Hogwarts house based on its risk profile.
 */
export function classifyHouse(action: string): House {
  const keywordMatch = classifyByKeyword(action);
  if (keywordMatch) return keywordMatch;
  // Fallback: non-dangerous actions → Hufflepuff
  return "Hufflepuff";
}

export function isSlytherin(action: string): boolean {
  return classifyHouse(action) === "Slytherin";
}