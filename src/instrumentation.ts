const RETRY_INTERVAL_MS = 5 * 60 * 1000;

/** Picks up attachments whose upload failed or was cut off by a restart. */
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { offloadAttachments } = await import(
    "./server/services/attachment-storage"
  );
  const run = () =>
    offloadAttachments().catch((error: Error) =>
      console.error("[storage] run failed:", error.message),
    );
  setInterval(run, RETRY_INTERVAL_MS).unref();
  void run();
}
