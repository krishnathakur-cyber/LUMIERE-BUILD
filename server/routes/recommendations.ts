import { Router } from 'express';
import crypto from 'crypto';
import { db } from '../db';
import { runGiftFinder } from '../lib/gemini';
import type { GiftFinderRequest } from '../../shared/types';

export const recommendationsRouter = Router();

recommendationsRouter.post('/', async (req, res) => {
  const { occasion, recipient, budgetMin, budgetMax, notes } = req.body || {};

  if (!occasion || !recipient) {
    return res.status(400).json({ error: 'Occasion and recipient are required.' });
  }

  const request: GiftFinderRequest = {
    occasion,
    recipient,
    budgetMin: Number(budgetMin) || 0,
    budgetMax: Number(budgetMax) || 500,
    notes: notes || '',
  };

  const result = await runGiftFinder(request);

  db.logActivity({
    id: crypto.randomUUID(),
    type: 'gift_finder_run',
    detail: `Gift finder run: ${occasion} for ${recipient}, up to $${request.budgetMax}`,
    meta: { occasion, recipient, budgetMax: request.budgetMax, source: result.source },
    createdAt: new Date().toISOString(),
  });

  res.json(result);
});
