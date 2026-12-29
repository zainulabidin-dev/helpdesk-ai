// Optional MongoDB persistence (MONGODB_URI). Same async CRUD interface as
// MemoryStore. Not live-tested in the demo environment — verify against your
// own Atlas cluster before relying on it in production.
import mongoose from "mongoose";

const docSchema = new mongoose.Schema({ _id: String }, { strict: false, versionKey: false });

export class MongoStore {
  constructor(uri) { this.kind = "mongodb"; this.uri = uri; this.models = {}; }
  async connect() {
    await mongoose.connect(this.uri);
    for (const name of ["faqs", "conversations", "leads", "handoffs"]) {
      this.models[name] = mongoose.models[`helpdesk_${name}`] || mongoose.model(`helpdesk_${name}`, docSchema, `helpdesk_${name}`);
    }
  }
  #clean(doc) { if (!doc) return null; const { _id, ...rest } = doc.toObject ? doc.toObject() : doc; return { id: _id, ...rest }; }
  async list(collection) { return (await this.models[collection].find().lean()).map((d) => this.#clean(d)); }
  async get(collection, id) { return this.#clean(await this.models[collection].findById(id).lean()); }
  async insert(collection, doc) { const { id, ...rest } = doc; await this.models[collection].create({ _id: id, ...rest }); return doc; }
  async update(collection, id, patch) {
    const { id: _ignored, ...rest } = patch;
    return this.#clean(await this.models[collection].findByIdAndUpdate(id, rest, { new: true }).lean());
  }
  async remove(collection, id) { return Boolean(await this.models[collection].findByIdAndDelete(id)); }
}
