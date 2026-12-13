import dotenv from "dotenv";
import { fileURLToPath } from "node:url";

const rootEnvPath = fileURLToPath(new URL("../../../.env", import.meta.url));
const backendEnvPath = fileURLToPath(new URL("../../.env", import.meta.url));

const result = dotenv.config({ path: rootEnvPath });
if (result.error) {
  dotenv.config({ path: backendEnvPath });
}

const REQUIRED_VARIABLES = [
  "MONGO_URI",
  "ALLOWED_ORIGINS",
  "JWT_ACCESS_SECRET",
  "JWT_REFRESH_SECRET",
];

const missingVariables = REQUIRED_VARIABLES.filter(
  (variableName) => !process.env[variableName]?.trim(),
);

if (missingVariables.length > 0) {
  console.error(
    `Missing required environment variables: ${missingVariables.join(", ")}`,
  );
  process.exit(1);
}

const isProduction = process.env.NODE_ENV === "production";

if (isProduction) {
  const weakSecrets = ["JWT_ACCESS_SECRET", "JWT_REFRESH_SECRET"].filter(
    (variableName) => process.env[variableName].length < 32,
  );
  if (weakSecrets.length > 0) {
    console.error(
      `Secrets must be at least 32 characters in production: ${weakSecrets.join(", ")}`,
    );
    process.exit(1);
  }
}

const allowedOrigins = process.env.ALLOWED_ORIGINS.split(",")
  .map((origin) => origin.trim().replace(/\/$/, ""))
  .filter(Boolean);

export const env = Object.freeze({
  nodeEnv: process.env.NODE_ENV || "development",
  isProduction,
  port: Number(process.env.PORT) || 5000,
  mongoUri: process.env.MONGO_URI,
  allowedOrigins,
  jwtAccessSecret: process.env.JWT_ACCESS_SECRET,
  jwtRefreshSecret: process.env.JWT_REFRESH_SECRET,
});
