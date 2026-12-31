import { config } from "./config";
import { startServer } from "./server";

const server = startServer(config);
console.log(`Game server listening on port ${server.port}`);
if (config.allowedOrigins.length === 0) {
  console.warn("ALLOWED_ORIGINS is not set: accepting connections from any website");
}

for (const signal of ["SIGINT", "SIGTERM"] as const) {
  process.on(signal, () => void server.stop().then(() => process.exit(0)));
}
