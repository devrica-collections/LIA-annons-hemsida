import { json, Router } from 'express';
import { AdController } from '../controllers/AdController.ts';
import { AdRepository } from '../database/ads.ts';
import { pool } from '../database/connection.ts';
import { requireAuth } from '../middleware/auth.ts';

const adsRouter = Router();
const ads = new AdController(new AdRepository(pool));
const readJson = json();

// Publika annonser
adsRouter.get('/ads', ads.list);
adsRouter.get('/ads/:id', ads.get);

// Annonser för den inloggade användaren
adsRouter.get('/my-ads', requireAuth, ads.listMine);
adsRouter.post('/ads', requireAuth, readJson, ads.create);
adsRouter.put('/ads/:id', requireAuth, readJson, ads.update);
adsRouter.patch('/ads/:id', requireAuth, readJson, ads.update);
adsRouter.patch('/ads/:id/deactivate', requireAuth, ads.deactivate);
adsRouter.patch('/ads/:id/sold', requireAuth, ads.markAsSold);
adsRouter.delete('/ads/:id', requireAuth, ads.remove);

export default adsRouter;
