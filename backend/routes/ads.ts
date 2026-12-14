import { Router } from 'express';
import { getAllAds } from '../database/ads.ts';

const adsRouter = Router();

adsRouter.get('/', async (_req, res) => {
  try {
    const ads = await getAllAds();
    res.json(ads);
  } catch (error) {
    console.error('Failed to load ads:', error);
    res.status(500).json({ error: 'Could not load ads.' });
  }
});

export default adsRouter;
