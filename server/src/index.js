import { createApp } from "./app.js";
import { config } from "./config/env.js";
import { HelpDeskService } from "./services/helpdeskService.js";
import { MemoryStore } from "./store/memoryStore.js";
import { MongoStore } from "./store/mongoStore.js";

async function main() {
  let store;
  if (config.mongoUri) {
    store = new MongoStore(config.mongoUri);
    await store.connect();
    console.log("HelpDesk AI: MongoDB store connected.");
  } else {
    store = new MemoryStore();
    console.log("HelpDesk AI: seeded in-memory demo store (set MONGODB_URI to persist).");
  }
  const service = new HelpDeskService(store, config);
  await service.seedIfEmpty();
  console.log(`HelpDesk AI mode: ${config.mode} — ${config.modeLabel}`);
  createApp(service, config).listen(config.port, () => {
    console.log(`HelpDesk AI API listening on http://localhost:${config.port}/api/health`);
  });
}

main().catch((err) => { console.error(err); process.exit(1); });
