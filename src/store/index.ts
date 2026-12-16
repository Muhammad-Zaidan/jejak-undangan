import "server-only";
import { localDataFile } from "./data-file";
import { LocalStore } from "./local";
import { seedIfEmpty } from "./seed";
import type { Store } from "./types";

let instance: Store | undefined;

export async function getStore(): Promise<Store> {
  if (instance) return instance;
  if (process.env.DATA_DRIVER === "supabase") {
    const { SupabaseStore } = await import("./supabase");
    instance = new SupabaseStore();
  } else {
    const local = new LocalStore(localDataFile());
    if (process.env.SEED_DEMO !== "0") await seedIfEmpty(local);
    instance = local;
  }
  return instance;
}

export * from "./types";
