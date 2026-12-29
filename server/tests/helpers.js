import { loadConfig } from "../src/config/env.js";
import { HelpDeskService } from "../src/services/helpdeskService.js";
import { MemoryStore } from "../src/store/memoryStore.js";

// Fixed test-only JWT secret so sessions are deterministic and the
// ephemeral-secret warning stays out of test output.
export async function makeService(env = {}, deps = {}) {
  const config = loadConfig({ JWT_SECRET: "test-only-jwt-secret", ...env });
  const service = new HelpDeskService(new MemoryStore(), config, deps);
  await service.seedIfEmpty();
  return { service, config };
}
