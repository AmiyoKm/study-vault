import { HASH_FACTOR, HASH_START, MODULUS, RANDOM_FACTOR } from "@/shared/seed/seed.constants.ts";

export function hashText(text: string): number {
  let hash = HASH_START;
  for (const character of text) {
    hash = (hash * HASH_FACTOR + (character.codePointAt(0) ?? 0)) % MODULUS;
  }
  return hash;
}

export function createRandom(seed: string): () => number {
  let state = hashText(seed);
  return () => {
    state = (state * RANDOM_FACTOR) % MODULUS;
    return state / MODULUS;
  };
}
