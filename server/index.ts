import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { productsRouter, adminProductsRouter } from './routes/products';
import { ordersRouter, adminOrdersRouter } from './routes/orders';
import { activityRouter, adminActivityRouter } from './routes/activity';
import { adminRouter } from './routes/admin';
import { adminPromptsRouter } from './routes/prompts';
import { recommendationsRouter } from './routes/recommendations';

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json());

  if (!process.env.GEMINI_API_KEY) {
    console.warn(
      '⚠️  GEMINI_API_KEY is not set — the gift finder will return sample recommendations instead of AI-generated ones.'
    );
  }

  // Public API
  app.use('/api/products', productsRouter);
  app.use('/api/orders', ordersRouter);
  app.use('/api/activity', activityRouter);
  app.use('/api/recommendations', recommendationsRouter);

  // Admin API (each router enforces its own auth via requireAdmin)
  app.use('/api/admin', adminRouter);
  app.use('/api/admin/products', adminProductsRouter);
  app.use('/api/admin/orders', adminOrdersRouter);
  app.use('/api/admin/activity', adminActivityRouter);
  app.use('/api/admin/prompts', adminPromptsRouter);

  if (process.env.NODE_ENV === 'production') {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, () => {
    console.log(`Lumière running at http://localhost:${PORT}`);
  });
}

startServer();
