// Vercel serverless entry point. The same Express app used locally
// (server/src/index.js) runs here as a single function; the React client
// build is served as static files from the same deployment.
//
// Without GEMINI_API_KEY the assistant runs in clearly labelled demo
// fallback mode (local FAQ matching). Without MONGODB_URI it uses the
// seeded in-memory demo store, which may reset between invocations.
import { config } from "../server/src/config/env.js";
import { createApp } from "../server/src/app.js";
import { HelpDeskService } from "../server/src/services/helpdeskService.js";
import { MemoryStore } from "../server/src/store/memoryStore.js";
import { MongoStore } from "../server/src/store/mongoStore.js";

let appPromise;

function getApp() {
  if (!appPromise) {
    appPromise = (async () => {
      let store;
      if (config.mongoUri) {
        store = new MongoStore(config.mongoUri);
        await store.connect();
      } else {
        store = new MemoryStore();
      }
      const service = new HelpDeskService(store, config);
      await service.seedIfEmpty();
      return createApp(service, config);
    })();
  }
  return appPromise;
}

export default async function handler(req, res) {
  const app = await getApp();
  return app(req, res);
}
