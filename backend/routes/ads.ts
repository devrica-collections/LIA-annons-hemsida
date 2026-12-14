import { json, Router } from 'express';
import { deleteOwnAd, getAllAds, updateOwnAd } from '../database/ads.ts';
import { requireAuth } from '../middleware/auth.ts';
import type { UpdateAdBody } from '../types/ad.ts';

const adsRouter = Router();

adsRouter.get('/', async (_req, res) => {
  res.json(await getAllAds());
});

function parseChanges(body: unknown): UpdateAdBody | null {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return null;

  const changes: UpdateAdBody = {};
  for (const [field, value] of Object.entries(body)) {
    switch (field) {
      case 'title':
      case 'category':
      case 'description':
        if (typeof value !== 'string' || !value.trim()) return null;
        if (field === 'title' && value.length > 255) return null;
        if (field === 'category' && value.length > 100) return null;
        if (field === 'description' && Buffer.byteLength(value) > 65535) return null;
        changes[field] = value.trim();
        break;
      case 'price':
        if (typeof value !== 'string' && typeof value !== 'number') return null;
        if (!/^\d{1,8}(\.\d{1,2})?$/.test(String(value))) return null;
        changes.price = String(value);
        break;
      case 'image_url':
        if (value !== null && (typeof value !== 'string' || value.length > 2083)) return null;
        changes.image_url = value;
        break;
      default:
        return null;
    }
  }
  return Object.keys(changes).length ? changes : null;
}

adsRouter.param('id', (_req, res, next, id: string) => {
  if (!/^[1-9]\d*$/.test(id) || Number(id) > 4294967295) {
    res.status(400).json({ error: 'Ogiltigt annons-ID.' });
    return;
  }
  next();
});

adsRouter.patch('/:id', requireAuth, json(), async (req, res) => {
  const changes = parseChanges(req.body);
  if (!changes) {
    res.status(400).json({ error: 'Ange giltiga värden för title, description, price, category eller image_url.' });
    return;
  }

  const updated = await updateOwnAd(Number(req.params.id), req.auth!.payload.sub!, changes);
  if (!updated) {
    res.status(404).json({ error: 'Annonsen saknas eller tillhör någon annan.' });
    return;
  }
  res.sendStatus(204);
});

adsRouter.delete('/:id', requireAuth, async (req, res) => {
  const deleted = await deleteOwnAd(Number(req.params.id), req.auth!.payload.sub!);
  if (!deleted) {
    res.status(404).json({ error: 'Annonsen saknas eller tillhör någon annan.' });
    return;
  }
  res.sendStatus(204);
});

export default adsRouter;
