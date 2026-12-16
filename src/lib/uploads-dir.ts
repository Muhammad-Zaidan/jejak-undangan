import "server-only";
import path from "node:path";
import { localDataFile } from "@/store/data-file";

export const uploadsDir = () => path.join(path.dirname(localDataFile()), "uploads");
