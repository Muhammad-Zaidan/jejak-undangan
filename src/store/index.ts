import "server-only";
import path from "node:path";
import { LocalStore } from "./local";
import type { Store } from "./types";

let instance: Store | undefined;

export async function getStore(): Promise<Store> {
  if (instance) return instance;
  if (process.env.DATA_DRIVER === "supabase") {
    const { SupabaseStore } = await import("./supabase");
    instance = new SupabaseStore() as unknown as Store;
  } else {
    instance = new LocalStore(process.env.LOCAL_DATA_FILE ?? path.join(process.cwd(), ".data", "db.json"));
  }
  return instance;
}

export * from "./types";
