import { Router } from 'express';
import crypto from 'crypto';
import { db } from '../db';
import { requireAdmin } from '../middleware/auth';
import type { ActivityEvent, ActivityType } from '../../shared/types';

export const activityRouter = Router();

// POST /api/activity — the storefront calls this whenever a customer does
// something worth tracking (wishlist, box add, etc). Public by design, same as
// any analytics beacon — it never returns or accepts sensitive data.
activityRouter.post('/', (req, res) => {
  const { type, detail, meta } = req.body || {};
  const validTypes: ActivityType[] = [
    'product_viewed',
    'wishlist_added',
    'wishlist_removed',
    'box_added',
    'box_removed',
    'gift_finder_run',
    'checkout_completed',
  ];
  if (!validTypes.includes(type)) {
    return res.status(400).json({ error: 'Unknown activity type.' });
  }
  const event: ActivityEvent = {
    id: crypto.randomUUID(),
    type,
    detail: detail || '',
    meta: meta || undefined,
    createdAt: new Date().toISOString(),
  };
  db.logActivity(event);
  res.status(201).json({ ok: true });
});

export const adminActivityRouter = Router();

adminActivityRouter.get('/', requireAdmin, (req, res) => {
  const { type, since } = req.query;
  const events = db.getActivity({
    type: typeof type === 'string' && type !== 'all' ? type : undefined,
    since: typeof since === 'string' ? since : undefined,
  });
  res.json(events);
});

// GET /api/admin/activity/export.csv
adminActivityRouter.get('/export.csv', requireAdmin, (req, res) => {
  const events = db.getActivity();
  const header = 'id,type,detail,createdAt\n';
  const rows = events
    .map((e) => [e.id, e.type, JSON.stringify(e.detail), e.createdAt].join(','))
    .join('\n');
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="lumiere-activity.csv"');
  res.send(header + rows);
});
