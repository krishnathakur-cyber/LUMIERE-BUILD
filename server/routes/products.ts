import { Router } from 'express';
import crypto from 'crypto';
import { db } from '../db';
import { requireAdmin } from '../middleware/auth';
import type { Product } from '../../shared/types';

export const productsRouter = Router();

// GET /api/products — public catalog
productsRouter.get('/', (req, res) => {
  res.json(db.getProducts());
});

// GET /api/admin/products — same data, kept under /admin for symmetry with the panel's nav
export const adminProductsRouter = Router();

adminProductsRouter.get('/', requireAdmin, (req, res) => {
  res.json(db.getProducts());
});

adminProductsRouter.post('/', requireAdmin, (req, res) => {
  const { name, price, description, tags, category, image, featured } = req.body || {};
  if (!name || !price || !category) {
    return res.status(400).json({ error: 'Name, price, and category are required.' });
  }
  const product: Product = {
    id: crypto.randomUUID(),
    name,
    price: Number(price),
    description: description || '',
    tags: Array.isArray(tags) ? tags : [],
    category,
    image: image || undefined,
    featured: Boolean(featured),
    createdAt: new Date().toISOString(),
  };
  db.createProduct(product);
  res.status(201).json(product);
});

adminProductsRouter.put('/:id', requireAdmin, (req, res) => {
  const updated = db.updateProduct(req.params.id, req.body || {});
  if (!updated) return res.status(404).json({ error: 'Product not found.' });
  res.json(updated);
});

adminProductsRouter.delete('/:id', requireAdmin, (req, res) => {
  const ok = db.deleteProduct(req.params.id);
  if (!ok) return res.status(404).json({ error: 'Product not found.' });
  res.json({ ok: true });
});
