import { useEffect, useState } from "react";

export type SpaceId = "midnight" | "library" | "ocean" | "forest" | "dusk" | "paper";

export const SPACES: { id: SpaceId; name: string; hint: string }[] = [
  { id: "midnight", name: "Midnight", hint: "The default Arth room. Deep, quiet, teal." },
  { id: "library", name: "Warm Library", hint: "Muted browns and cream. Lamp-lit reading." },
  { id: "ocean", name: "Deep Ocean", hint: "Blue-black calm with a restrained accent." },
  { id: "forest", name: "Forest", hint: "Green-black stillness for long sessions." },
  { id: "dusk", name: "Dusk", hint: "Warm purple-gray, soft violet accents." },
  { id: "paper", name: "Paper", hint: "Off-white reading light. Best for long reads." },
];

export type Density = "comfortable" | "compact";

const SPACE_KEY = "arth.space.theme";
const DENSITY_KEY = "arth.space.density";

function read<T extends string>(key: string, fallback: T): T {
  try { return (localStorage.getItem(key) as T) || fallback; } catch { return fallback; }
}

export function applySpace(space: SpaceId, density: Density = "comfortable") {
  const root = document.documentElement;
  root.setAttribute("data-space", space);
  root.setAttribute("data-density", density);
  root.style.colorScheme = space === "paper" ? "light" : "dark";
}

/** Applies the saved study space on mount and exposes setters. */
export function useStudySpace() {
  const [space, setSpaceState] = useState<SpaceId>(() => read<SpaceId>(SPACE_KEY, "midnight"));
  const [density, setDensityState] = useState<Density>(() => read<Density>(DENSITY_KEY, "comfortable"));

  useEffect(() => { applySpace(space, density); }, [space, density]);

  const setSpace = (s: SpaceId) => {
    try { localStorage.setItem(SPACE_KEY, s); } catch { /* noop */ }
    setSpaceState(s);
  };
  const setDensity = (d: Density) => {
    try { localStorage.setItem(DENSITY_KEY, d); } catch { /* noop */ }
    setDensityState(d);
  };

  return { space, setSpace, density, setDensity };
}