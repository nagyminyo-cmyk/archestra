import { describe, expect, test } from "vitest";
import { classifyHouse, isSlytherin } from "./house-classifier";

describe("house-classifier", () => {
  describe("Slytherin actions", () => {
    test.each(["delete", "remove", "drop", "destroy", "revoke", "ban", "block", "inject", "exec", "eval", "install"])(
      "'%s' should classify as Slytherin",
      (action) => { expect(classifyHouse(action)).toBe("Slytherin"); }
    );
  });
  describe("Gryffindor actions", () => {
    test.each(["create", "deploy", "launch", "start", "enable", "activate", "run", "execute", "fire"])(
      "'%s' should classify as Gryffindor",
      (action) => { expect(classifyHouse(action)).toBe("Gryffindor"); }
    );
  });
  describe("Ravenclaw actions", () => {
    test.each(["read", "get", "list", "describe", "explain", "analyze", "query", "search", "fetch"])(
      "'%s' should classify as Ravenclaw",
      (action) => { expect(classifyHouse(action)).toBe("Ravenclaw"); }
    );
  });
  describe("Hufflepuff actions", () => {
    test.each(["write", "update", "edit", "patch", "set", "configure", "add", "insert"])(
      "'%s' should classify as Hufflepuff",
      (action) => { expect(classifyHouse(action)).toBe("Hufflepuff"); }
    );
  });
  describe("fallback behavior", () => {
    test("unrecognized non-dangerous action falls back to Hufflepuff", () => {
      expect(classifyHouse("ping")).toBe("Hufflepuff");
    });
    test("actions matching no house keywords fall back to Hufflepuff", () => {
      expect(classifyHouse("ping_database")).toBe("Hufflepuff");
    });
  });
  describe("isSlytherin helper", () => {
    test("returns true for Slytherin actions", () => {
      expect(isSlytherin("delete")).toBe(true);
    });
    test("returns false for non-Slytherin actions", () => {
      expect(isSlytherin("create")).toBe(false);
    });
  });
});
