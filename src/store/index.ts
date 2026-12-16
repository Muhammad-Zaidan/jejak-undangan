import "server-only";
import { localDataFile } from "./data-file";
import { appMode } from "@/lib/mode";
import { LocalStore } from "./local";
import type { Store } from "./types";

let instance: Store | undefined;

export async function getStore(): Promise<Store> {
  if (instance) return instance;
  if (appMode() === "cloud") {
    const { SupabaseStore } = await import("./supabase");
    instance = new SupabaseStore();
  } else {
    instance = new LocalStore(localDataFile());
  }
  return instance;
}

export * from "./types";
