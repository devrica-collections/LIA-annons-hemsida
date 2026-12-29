import { json, Router, type RequestHandler } from 'express';
import { AdController } from '../controllers/AdController.ts';
import { AdRepository } from '../database/ads.ts';
import { pool } from '../database/connection.ts';
import { requireAuth } from '../middleware/auth.ts';

export function createAdsRouter(repository: AdRepository, authenticate: RequestHandler) {
  const router = Router();
  const ads = new AdController(repository);
  const readJson = json();

  // Publika annonser
  router.get('/ads', ads.list);
  router.get('/ads/:id', ads.get);

  // Annonser för den inloggade användaren
  router.get('/my-ads', authenticate, ads.listMine);
  router.post('/ads', authenticate, readJson, ads.create);
  router.put('/ads/:id', authenticate, readJson, ads.update);
  router.patch('/ads/:id', authenticate, readJson, ads.update);
  router.patch('/ads/:id/deactivate', authenticate, ads.deactivate);
  router.patch('/ads/:id/sold', authenticate, ads.markAsSold);
  router.delete('/ads/:id', authenticate, ads.remove);
  return router;
}

export default createAdsRouter(new AdRepository(pool), requireAuth);
