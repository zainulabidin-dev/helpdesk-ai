// Seeded in-memory demo store. Data resets on restart / cold start.
// Set MONGODB_URI to use MongoStore for persistence instead.
export class MemoryStore {
  constructor() {
    this.kind = "memory";
    this.data = { faqs: [], conversations: [], leads: [], handoffs: [] };
  }
  async list(collection) { return structuredClone(this.data[collection] || []); }
  async get(collection, id) {
    const found = (this.data[collection] || []).find((x) => x.id === id);
    return found ? structuredClone(found) : null;
  }
  async insert(collection, doc) { this.data[collection].push(structuredClone(doc)); return structuredClone(doc); }
  async update(collection, id, patch) {
    const idx = this.data[collection].findIndex((x) => x.id === id);
    if (idx === -1) return null;
    this.data[collection][idx] = { ...this.data[collection][idx], ...structuredClone(patch) };
    return structuredClone(this.data[collection][idx]);
  }
  async remove(collection, id) {
    const before = this.data[collection].length;
    this.data[collection] = this.data[collection].filter((x) => x.id !== id);
    return this.data[collection].length < before;
  }
}
