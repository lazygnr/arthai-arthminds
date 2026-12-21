export type AuthEntryStep = "choose" | "signin" | "signup";

export function getInitialAuthStep(search: string): AuthEntryStep {
  return new URLSearchParams(search).get("mode") === "signup" ? "signup" : "choose";
}