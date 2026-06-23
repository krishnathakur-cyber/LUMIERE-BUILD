import type { Request, Response, NextFunction } from 'express';
import { db } from '../db';

export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;

  if (!token || !db.isValidSession(token)) {
    return res.status(401).json({ error: 'Please log in to access the admin panel.' });
  }
  next();
}
