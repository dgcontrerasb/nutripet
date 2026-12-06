import express, { Request, Response, NextFunction } from 'express';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import initializeTrialHandler from './api/initialize-trial.ts';
import activateHandler from './api/subscription/activate.ts';
import wompiCheckoutHandler from './api/wompi/create-checkout.ts';
import wompiWebhookHandler from './api/wompi/webhook.ts';
import paypalCreateOrderHandler from './api/paypal/create-order.ts';
import paypalCaptureOrderHandler from './api/paypal/capture-order.ts';
import deleteAccountHandler from './api/account/delete.ts';

dotenv.config();

const dirName = typeof __dirname !== 'undefined' ? __dirname : process.cwd();

const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://www.googletagmanager.com https://checkout.wompi.co https://apis.google.com https://www.google.com https://www.gstatic.com",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com data:",
  "img-src 'self' data: blob: https://lh3.googleusercontent.com https://images.unsplash.com https://www.google-analytics.com https://www.googletagmanager.com",
  "connect-src 'self' https://*.googleapis.com https://*.firebaseio.com wss://*.firebaseio.com https://identitytoolkit.googleapis.com https://securetoken.googleapis.com https://www.google-analytics.com https://region1.google-analytics.com https://www.googletagmanager.com https://production.wompi.co https://checkout.wompi.co https://api-m.paypal.com",
  "frame-src 'self' https://*.firebaseapp.com https://accounts.google.com https://checkout.wompi.co https://www.google.com",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "frame-ancestors 'none'"
].join('; ');

function securityHeadersMiddleware(req: Request, res: Response, next: NextFunction) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader('Content-Security-Policy', CONTENT_SECURITY_POLICY);

  const isHttps = req.secure || req.headers['x-forwarded-proto'] === 'https';
  if (isHttps) {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }
  next();
}

function resolveDistPath(): string {
  // Cuando se ejecuta `node dist/server.cjs`, dirName ya apunta a `dist/`
  if (fs.existsSync(path.join(dirName, 'index.html'))) {
    return dirName;
  }
  const cwdDist = path.resolve(process.cwd(), 'dist');
  if (fs.existsSync(path.join(cwdDist, 'index.html'))) {
    return cwdDist;
  }
  return path.resolve(dirName, 'dist');
}

async function startServer() {
  const app = express();
  const PORT = process.env.PORT || 3000;

  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.use(securityHeadersMiddleware);
  app.use(express.json({ limit: '100kb' }));

  // Healthcheck estándar para Render, Railway, Cloud Run y VPS
  app.get('/api/health', (_req: Request, res: Response) => {
    res.status(200).json({
      status: 'ok',
      service: 'nutripet',
      timestamp: new Date().toISOString()
    });
  });

  // Mount API endpoints
  app.all('/api/initialize-trial', (req: Request, res: Response) => {
    return (initializeTrialHandler as any)(req, res);
  });

  app.all('/api/subscription/activate', (req: Request, res: Response) => {
    return (activateHandler as any)(req, res);
  });

  app.all('/api/wompi/create-checkout', (req: Request, res: Response) => {
    return (wompiCheckoutHandler as any)(req, res);
  });

  app.all('/api/wompi/webhook', (req: Request, res: Response) => {
    return (wompiWebhookHandler as any)(req, res);
  });

  app.all('/api/paypal/create-order', (req: Request, res: Response) => {
    return (paypalCreateOrderHandler as any)(req, res);
  });

  app.all('/api/paypal/capture-order', (req: Request, res: Response) => {
    return (paypalCaptureOrderHandler as any)(req, res);
  });

  app.all('/api/account/delete', (req: Request, res: Response) => {
    return (deleteAccountHandler as any)(req, res);
  });

  const isProduction = process.env.NODE_ENV === 'production';

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = resolveDistPath();
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(Number(PORT), '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
