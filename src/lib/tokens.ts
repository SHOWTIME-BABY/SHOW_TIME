import "server-only";
import { createHash, randomBytes } from "node:crypto";

// The link token goes in the email; only its hash is stored.
export const newToken = () => randomBytes(24).toString("base64url");
export const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");
