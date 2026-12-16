import path from "node:path";

/** Where the local driver keeps its JSON. On Vercel only /tmp is writable, so a demo there starts fresh on each cold start. */
export function localDataFile(env: Record<string, string | undefined> = process.env, cwd = process.cwd()): string {
  if (env.LOCAL_DATA_FILE) return env.LOCAL_DATA_FILE;
  if (env.VERCEL) return "/tmp/jejak-undangan/db.json";
  return path.join(cwd, ".data", "db.json");
}
