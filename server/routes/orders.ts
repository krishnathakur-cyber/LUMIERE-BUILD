import { Router } from 'express';
import crypto from 'crypto';
import { db } from '../db';
import { requireAdmin } from '../middleware/auth';
import type { Order } from '../../shared/types';

export const ordersRouter = Router();

const BOX_FEE = 12;

// POST /api/orders — checkout. Public: a real shop would tie this to a payment
// provider; this records the order so it shows up for the admin to fulfill.
ordersRouter.post('/', (req, res) => {
  const { items, customerName, note } = req.body || {};
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Your gift box is empty.' });
  }

  const itemsTotal = items.reduce((sum: number, item: any) => sum + Number(item.price || 0), 0);
  const order: Order = {
    id: crypto.randomUUID(),
    items: items.map((i: any) => ({ productId: i.productId, name: i.name, price: Number(i.price) })),
    itemsTotal,
    boxFee: BOX_FEE,
    total: itemsTotal + BOX_FEE,
    status: 'pending',
    customerName: customerName || undefined,
    note: note || undefined,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  db.createOrder(order);
  db.logActivity({
    id: crypto.randomUUID(),
    type: 'checkout_completed',
    detail: `Checkout completed: ${items.length} item(s), $${order.total}`,
    meta: { orderId: order.id, total: order.total },
    createdAt: new Date().toISOString(),
  });

  res.status(201).json(order);
});

export const adminOrdersRouter = Router();

adminOrdersRouter.get('/', requireAdmin, (req, res) => {
  res.json(db.getOrders());
});

adminOrdersRouter.patch('/:id/status', requireAdmin, (req, res) => {
  const { status } = req.body || {};
  if (!['pending', 'dispatched', 'delivered'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status.' });
  }
  const updated = db.updateOrderStatus(req.params.id, status);
  if (!updated) return res.status(404).json({ error: 'Order not found.' });
  res.json(updated);
});
