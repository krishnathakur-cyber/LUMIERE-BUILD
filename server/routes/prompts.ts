import { Router } from 'express';
import { db } from '../db';
import { requireAdmin } from '../middleware/auth';
import { runGiftFinder } from '../lib/gemini';

export const adminPromptsRouter = Router();

adminPromptsRouter.get('/', requireAdmin, (req, res) => {
  res.json(db.getPrompt());
});

adminPromptsRouter.put('/', requireAdmin, (req, res) => {
  const { systemInstruction } = req.body || {};
  if (!systemInstruction || typeof systemInstruction !== 'string') {
    return res.status(400).json({ error: 'systemInstruction is required.' });
  }
  res.json(db.setPrompt(systemInstruction));
});

// POST /api/admin/prompts/test — run the gift finder right now with the
// currently-saved prompt, so an admin can preview changes before relying on them.
adminPromptsRouter.post('/test', requireAdmin, async (req, res) => {
  const { occasion, recipient, budgetMin, budgetMax, notes } = req.body || {};
  const result = await runGiftFinder({
    occasion: occasion || 'Birthday',
    recipient: recipient || 'Bestie',
    budgetMin: Number(budgetMin) || 50,
    budgetMax: Number(budgetMax) || 300,
    notes: notes || '',
  });
  res.json(result);
});
