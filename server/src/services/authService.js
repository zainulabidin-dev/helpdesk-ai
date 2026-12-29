import { randomUUID } from "node:crypto";
import bcrypt from "bcryptjs";
import { config as defaultConfig } from "../config/env.js";
import { conflict, HttpError } from "../utils/errors.js";
import { validateCreateUserInput, validateLoginInput } from "../utils/validation.js";

// Authentication, replicated from SlotDesk and adapted for HelpDesk AI:
// bcrypt-hashed passwords (bcryptjs, pure JS — no native build step) and
// role-based access ("admin" full access / "agent" read-only staff).
//
// There is NO public registration: accounts are the seeded demo accounts
// below, or created by a signed-in admin (POST /api/auth/users).
//
// Users live in memory ONLY, even when helpdesk data persists in MongoDB:
// the seeded demo accounts are re-created (and re-hashed) on every start,
// and admin-created accounts reset on restart / serverless cold start. That
// is a deliberate demo limitation, documented in the README — a production
// build moves users into the database alongside the other collections.
const BCRYPT_ROUNDS = 10;

// Compared against when the email is unknown, so login timing does not
// reveal whether an account exists.
const DUMMY_HASH = bcrypt.hashSync("helpdesk-dummy-password", BCRYPT_ROUNDS);

export function publicUser(user) {
  if (!user) return null;
  const { passwordHash, ...rest } = user;
  return rest;
}

export class AuthService {
  constructor(config = defaultConfig) {
    this.config = config;
    this.users = new Map(); // id -> user record (passwordHash, never plaintext)
    this.byEmail = new Map(); // lowercased email -> id
    if (config.seedDemoAccounts) this.#seedDemoAccounts();
  }

  // Labelled demo accounts so the admin panel can be explored without
  // setup. Credentials are overridable via DEMO_ADMIN_* / DEMO_AGENT_* env
  // vars and seeding can be disabled with SEED_DEMO_ACCOUNTS=false.
  #seedDemoAccounts() {
    this.#insert({
      id: "demo-admin",
      name: "Demo Admin",
      email: this.config.demoAdminEmail,
      password: this.config.demoAdminPassword,
      role: "admin",
      demo: true,
    });
    this.#insert({
      id: "demo-agent",
      name: "Demo Agent",
      email: this.config.demoAgentEmail,
      password: this.config.demoAgentPassword,
      role: "agent",
      demo: true,
    });
  }

  #insert({ id, name, email, password, role, demo = false }) {
    const timestamp = new Date().toISOString();
    const user = {
      id: id || randomUUID(),
      name,
      email: email.trim().toLowerCase(),
      passwordHash: bcrypt.hashSync(password, BCRYPT_ROUNDS),
      role,
      demo,
      createdAt: timestamp,
      updatedAt: timestamp,
    };
    this.users.set(user.id, user);
    this.byEmail.set(user.email, user.id);
    return user;
  }

  getById(id) {
    return this.users.get(id) || null;
  }

  getByEmail(email) {
    const id = this.byEmail.get(String(email || "").trim().toLowerCase());
    return id ? this.users.get(id) : null;
  }

  listUsers() {
    return [...this.users.values()]
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt) || a.email.localeCompare(b.email))
      .map(publicUser);
  }

  // Admin-only account creation. `actor` is the authenticated user making
  // the request; anyone else (including anonymous) is refused here as well
  // as at the route, so no caller can bypass the check.
  async createUser(input, actor = null) {
    if (actor?.role !== "admin") {
      throw new HttpError(403, "Only an admin can create accounts. Public registration is disabled.");
    }
    const data = validateCreateUserInput(input);
    if (this.getByEmail(data.email)) {
      throw conflict("An account with that email already exists.");
    }
    const user = this.#insert({
      name: data.name,
      email: data.email,
      password: data.password,
      role: data.role,
    });
    return publicUser(user);
  }

  async login(input) {
    const { email, password } = validateLoginInput(input);
    const user = this.getByEmail(email);
    const matches = await bcrypt.compare(password, user?.passwordHash || DUMMY_HASH);
    if (!user || !matches) {
      throw new HttpError(401, "Invalid email or password.");
    }
    return publicUser(user);
  }
}
