import { Router, Request, Response } from 'express';

export const healthRouter = Router();

healthRouter.get('/', (_req: Request, res: Response): void => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    service: 'satellite-mapping-backend',
  });
});

healthRouter.get('/ready', (_req: Request, res: Response): void => {
  res.json({
    status: 'ready',
    timestamp: new Date().toISOString(),
  });
});

