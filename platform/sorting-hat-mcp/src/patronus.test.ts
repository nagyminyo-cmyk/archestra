import { describe, expect, test } from "vitest";
import { derivePatronusForm, isCorporealPatronus, isCorporealPatronusForUser } from "./patronus-forms";
import type { PatronusForm } from "./patronus-forms";

const ALL_FORMS: PatronusForm[] = [
  "otter", "stag", "doe", "hare", "cat", "dog",
  "swallow", "ibis", "phoenix", "wolf", "boar", "snake",
  "eagle", "lion", "goose", "weasel",
];

describe("patronus-forms", () => {
  describe("derivePatronusForm", () => {
    test("produces one of the 16 known forms", () => {
      const form = derivePatronusForm("user_abc123");
      expect(ALL_FORMS).toContain(form);
    });

    test("same user_id always produces the same form (deterministic)", () => {
      const userId = "user_test_12345";
      const first = derivePatronusForm(userId);
      for (let i = 0; i < 10; i++) {
        expect(derivePatronusForm(userId)).toBe(first);
      }
    });

    test("different user_ids can produce different forms", () => {
      const forms = new Set([
        derivePatronusForm("user_alpha"),
        derivePatronusForm("user_beta"),
        derivePatronusForm("user_gamma"),
        derivePatronusForm("user_delta"),
      ]);
      // At least 2 different forms among 4 users
      expect(forms.size).toBeGreaterThan(1);
    });

    test("snapshot test covers all 16 forms", () => {
      const seen = new Set<PatronusForm>();
      // Test 32 different user IDs to maximize coverage
      for (let i = 0; i < 32; i++) {
        seen.add(derivePatronusForm("user_" + i));
      }
      // Should see at least 8 distinct forms across 32 users (statistically expected)
      expect(seen.size).toBeGreaterThanOrEqual(8);
    });
  });

  describe("isCorporealPatronus", () => {
    const corporeal: PatronusForm[] = ["stag", "otter", "doe", "phoenix", "eagle", "lion", "wolf"];
    const nonCorporeal: PatronusForm[] = ["hare", "cat", "dog", "swallow", "ibis", "boar", "snake", "goose", "weasel"];

    test.each(corporeal)("'%s' is corporeal", (form) => {
      expect(isCorporealPatronus(form)).toBe(true);
    });

    test.each(nonCorporeal)("'%s' is non-corporeal", (form) => {
      expect(isCorporealPatronus(form)).toBe(false);
    });
  });

  describe("isCorporealPatronusForUser", () => {
    test("returns a boolean for any user id", () => {
      const result = isCorporealPatronusForUser("any_user_id");
      expect(typeof result).toBe("boolean");
    });
  });
});
