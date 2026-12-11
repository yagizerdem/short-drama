import "dotenv/config";
import app from "@/app.js";

const port = Number(process.env.PORT ?? 4000);
const SHUTDOWN_TIMEOUT_MS = 10_000;

const server = app.listen(port, () => {
  console.log(`studio-server listening on http://localhost:${port}`);
});

let isShuttingDown = false;

const shutdown = (signal: NodeJS.Signals): void => {
  if (isShuttingDown) return;
  isShuttingDown = true;
  console.log(`${signal} received, shutting down gracefully...`);

  server.close((err) => {
    if (err) {
      console.error("Error while closing server", err);
      process.exit(1);
    }
    console.log("studio-server closed");
    process.exit(0);
  });
  server.closeIdleConnections();

  setTimeout(() => {
    console.error("Shutdown timed out, forcing exit");
    process.exit(1);
  }, SHUTDOWN_TIMEOUT_MS).unref();
};

process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
