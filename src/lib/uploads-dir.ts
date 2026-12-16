import "server-only";
import path from "node:path";

export const uploadsDir = () =>
  path.join(path.dirname(process.env.LOCAL_DATA_FILE ?? path.join(process.cwd(), ".data", "db.json")), "uploads");
