import { describe, it, expect } from "vitest";
import { getInitialAuthStep } from "@/lib/authRoute";

describe("example", () => {
  it("should pass", () => {
    expect(true).toBe(true);
  });
});

describe("auth entry routes", () => {
  it("opens the existing account form for signup links", () => {
    expect(getInitialAuthStep("?mode=signup")).toBe("signup");
  });

  it("keeps the existing chooser for regular sign-in links", () => {
    expect(getInitialAuthStep("")).toBe("choose");
    expect(getInitialAuthStep("?next=%2Fapp%2Fnotes")).toBe("choose");
  });
});
