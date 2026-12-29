import { loadConfig } from "../src/config/env.js";
import { HelpDeskService } from "../src/services/helpdeskService.js";
import { MemoryStore } from "../src/store/memoryStore.js";

export async function makeService(env = {}, deps = {}) {
  const config = loadConfig(env);
  const service = new HelpDeskService(new MemoryStore(), config, deps);
  await service.seedIfEmpty();
  return { service, config };
}
