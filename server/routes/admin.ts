import { Router } from 'express';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { db } from '../db';
import { requireAdmin } from '../middleware/auth';
import type { DashboardSummary } from '../../shared/types';

export const adminRouter = Router();

// POST /api/admin/login
adminRouter.post('/login', (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  const admin = db.getAdmin();
  if (!admin || admin.email !== String(email).toLowerCase()) {
    return res.status(401).json({ error: 'Incorrect email or password.' });
  }

  const valid = bcrypt.compareSync(password, admin.passwordHash);
  if (!valid) {
    return res.status(401).json({ error: 'Incorrect email or password.' });
  }

  const token = crypto.randomBytes(32).toString('hex');
  db.createSession(token);
  res.json({ token, email: admin.email });
});

// POST /api/admin/logout
adminRouter.post('/logout', requireAdmin, (req, res) => {
  const header = req.headers.authorization || '';
  const token = header.slice(7);
  db.deleteSession(token);
  res.json({ ok: true });
});

// GET /api/admin/dashboard — aggregated metrics for the overview page.
adminRouter.get('/dashboard', requireAdmin, (req, res) => {
  const orders = db.getOrders();
  const activity = db.getActivity();

  const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0);
  const wishlistAdds = activity.filter((a) => a.type === 'wishlist_added').length;
  const giftFinderRuns = activity.filter((a) => a.type === 'gift_finder_run').length;
  const boxAdds = activity.filter((a) => a.type === 'box_added').length;
  const checkouts = activity.filter((a) => a.type === 'checkout_completed').length;

  const occasionCounts = new Map<string, number>();
  const recipientCounts = new Map<string, number>();
  activity
    .filter((a) => a.type === 'gift_finder_run')
    .forEach((a) => {
      const occasion = a.meta?.occasion as string | undefined;
      const recipient = a.meta?.recipient as string | undefined;
      if (occasion) occasionCounts.set(occasion, (occasionCounts.get(occasion) || 0) + 1);
      if (recipient) recipientCounts.set(recipient, (recipientCounts.get(recipient) || 0) + 1);
    });

  const productCounts = new Map<string, { name: string; count: number }>();
  activity
    .filter((a) => a.type === 'box_added')
    .forEach((a) => {
      const id = a.meta?.productId as string | undefined;
      const name = (a.meta?.productName as string | undefined) || 'Unknown product';
      if (!id) return;
      const existing = productCounts.get(id);
      productCounts.set(id, { name, count: (existing?.count || 0) + 1 });
    });

  const toSortedList = (map: Map<string, number>) =>
    [...map.entries()]
      .map(([label, count]) => ({ label, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

  const summary: DashboardSummary = {
    totalOrders: orders.length,
    totalRevenue,
    wishlistAdds,
    giftFinderRuns,
    topOccasions: toSortedList(occasionCounts),
    topRecipients: toSortedList(recipientCounts),
    topProducts: [...productCounts.entries()]
      .map(([id, v]) => ({ id, name: v.name, count: v.count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5),
    funnel: { giftFinderRuns, boxAdds, checkouts },
  };

  res.json(summary);
});
