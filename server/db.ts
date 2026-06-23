// A small file-backed JSON database. No native dependencies, no setup required —
// good enough for a single-instance app, and easy to swap for Postgres/SQLite later
// since every read/write goes through this one module.

import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';
import type { Product, Order, ActivityEvent, PromptConfig } from '../shared/types';

const DB_PATH = path.join(process.cwd(), 'data', 'db.json');

interface AdminUser {
  email: string;
  passwordHash: string;
}

interface Session {
  token: string;
  expiresAt: string;
}

interface DBShape {
  products: Product[];
  orders: Order[];
  activity: ActivityEvent[];
  prompt: PromptConfig;
  admin: AdminUser | null;
  sessions: Session[];
}

const DEFAULT_PROMPT: PromptConfig = {
  systemInstruction:
    'You are a helpful gift advisor for Lumière, a wellness and self-care gift shop. ' +
    'Write clear, warm, concise product descriptions in 1-2 sentences. Avoid purple prose. ' +
    'Suggest realistic products a small wellness boutique could actually sell.',
  updatedAt: new Date().toISOString(),
};

const SEED_PRODUCTS: Product[] = [
  {
    id: 'midnight-glow',
    name: 'The Midnight Glow Set',
    price: 185,
    description: 'A hand-poured soy candle, botanical sleep spray, and silk eye mask for winding down at night.',
    tags: ['RESTORATIVE', 'BESTSELLER'],
    category: 'wellness',
    image: 'https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&q=80&w=600',
    featured: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'celestial-tea',
    name: 'Celestial Tea Ceremony',
    price: 240,
    description: 'A ceramic teapot and two cups paired with rare blooming teas, for slow afternoons.',
    tags: ['ARTISANAL', 'RELAXATION'],
    category: 'tea',
    image: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&q=80&w=600',
    featured: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'aura-necklace',
    name: 'Aura Necklace',
    price: 450,
    description: '14k rose gold chain with a floating moonstone pendant.',
    tags: ['ELEGANT', 'ROSE GOLD'],
    category: 'jewelry',
    image: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&q=80&w=600',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'silk-mist',
    name: 'Silk Mist',
    price: 45,
    description: 'A pure herbal aromatic mist for skin and pillow.',
    tags: ['REFRESHING', 'WELLNESS'],
    category: 'skincare',
    image: 'https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?auto=format&fit=crop&q=80&w=600',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'reflection-journal',
    name: 'Reflection Journal',
    price: 38,
    description: 'A gilded leather-bound journal with gratitude prompts for evening writing.',
    tags: ['MINDFULNESS', 'GOLD INLAY'],
    category: 'journal',
    image: 'https://images.unsplash.com/photo-1517842645767-c639042777db?auto=format&fit=crop&q=80&w=600',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'rosewood-diffuser',
    name: 'Rosewood Diffuser',
    price: 65,
    description: 'A cold-air mist diffuser with our signature warm cedar scent.',
    tags: ['SIGNATURE', 'SOOTHING'],
    category: 'diffuser',
    image: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&q=80&w=600',
    createdAt: new Date().toISOString(),
  },
];

function ensureDataDir() {
  const dir = path.dirname(DB_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

function seedFresh(): DBShape {
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@lumiere.test';
  const adminPassword = process.env.ADMIN_PASSWORD || 'ChangeMe123!';
  return {
    products: SEED_PRODUCTS,
    orders: [],
    activity: [],
    prompt: DEFAULT_PROMPT,
    admin: {
      email: adminEmail.toLowerCase(),
      passwordHash: bcrypt.hashSync(adminPassword, 10),
    },
    sessions: [],
  };
}

let cache: DBShape | null = null;

function load(): DBShape {
  if (cache) return cache;
  ensureDataDir();
  if (!fs.existsSync(DB_PATH)) {
    cache = seedFresh();
    persist();
    return cache;
  }
  try {
    const raw = fs.readFileSync(DB_PATH, 'utf-8');
    cache = JSON.parse(raw) as DBShape;
    // Re-seed admin if missing (e.g. db.json was hand-edited).
    if (!cache.admin) {
      cache.admin = seedFresh().admin;
      persist();
    }
    return cache;
  } catch (err) {
    console.error('Failed to read database, reseeding:', err);
    cache = seedFresh();
    persist();
    return cache;
  }
}

function persist() {
  if (!cache) return;
  ensureDataDir();
  fs.writeFileSync(DB_PATH, JSON.stringify(cache, null, 2), 'utf-8');
}

export const db = {
  // Products
  getProducts(): Product[] {
    return load().products;
  },
  getProduct(id: string): Product | undefined {
    return load().products.find((p) => p.id === id);
  },
  createProduct(product: Product) {
    const state = load();
    state.products.push(product);
    persist();
    return product;
  },
  updateProduct(id: string, patch: Partial<Product>) {
    const state = load();
    const idx = state.products.findIndex((p) => p.id === id);
    if (idx === -1) return null;
    state.products[idx] = { ...state.products[idx], ...patch, id };
    persist();
    return state.products[idx];
  },
  deleteProduct(id: string) {
    const state = load();
    const before = state.products.length;
    state.products = state.products.filter((p) => p.id !== id);
    persist();
    return state.products.length < before;
  },

  // Orders
  getOrders(): Order[] {
    return [...load().orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },
  createOrder(order: Order) {
    const state = load();
    state.orders.push(order);
    persist();
    return order;
  },
  updateOrderStatus(id: string, status: Order['status']) {
    const state = load();
    const idx = state.orders.findIndex((o) => o.id === id);
    if (idx === -1) return null;
    state.orders[idx].status = status;
    state.orders[idx].updatedAt = new Date().toISOString();
    persist();
    return state.orders[idx];
  },

  // Activity
  logActivity(event: ActivityEvent) {
    const state = load();
    state.activity.push(event);
    // Keep the log from growing unbounded; 5000 events is plenty for a small shop.
    if (state.activity.length > 5000) {
      state.activity = state.activity.slice(state.activity.length - 5000);
    }
    persist();
    return event;
  },
  getActivity(filter?: { type?: string; since?: string }): ActivityEvent[] {
    let events = [...load().activity];
    if (filter?.type) events = events.filter((e) => e.type === filter.type);
    if (filter?.since) events = events.filter((e) => e.createdAt >= filter.since!);
    return events.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  // Prompt config
  getPrompt(): PromptConfig {
    return load().prompt;
  },
  setPrompt(systemInstruction: string) {
    const state = load();
    state.prompt = { systemInstruction, updatedAt: new Date().toISOString() };
    persist();
    return state.prompt;
  },

  // Admin auth
  getAdmin(): AdminUser | null {
    return load().admin;
  },
  createSession(token: string, ttlHours = 24) {
    const state = load();
    const expiresAt = new Date(Date.now() + ttlHours * 60 * 60 * 1000).toISOString();
    state.sessions.push({ token, expiresAt });
    persist();
  },
  isValidSession(token: string): boolean {
    const state = load();
    const session = state.sessions.find((s) => s.token === token);
    if (!session) return false;
    if (session.expiresAt < new Date().toISOString()) return false;
    return true;
  },
  deleteSession(token: string) {
    const state = load();
    state.sessions = state.sessions.filter((s) => s.token !== token);
    persist();
  },
};
