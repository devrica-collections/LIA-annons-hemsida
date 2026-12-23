import type { Request, RequestHandler, Response } from 'express';
import type { AdRepository } from '../database/ads.ts';
import { ApiError } from '../errors/ApiError.ts';
import { getAuth0Id } from '../middleware/auth.ts';
import { parseAdChanges, parseAdId, parseFullAd } from '../validation/ads.ts';

export class AdController {
  private readonly ads: AdRepository;

  constructor(ads: AdRepository) {
    this.ads = ads;
  }

  // Pilfunktioner behåller "this" när Express anropar metoderna.
  list: RequestHandler = async (_req, res) => {
    res.json(await this.ads.listPublic());
  };

  get: RequestHandler = async (req, res) => {
    const ad = await this.ads.findPublic(parseAdId(req.params.id));
    if (!ad) throw new ApiError(404, 'Annonsen hittades inte.');
    res.json(ad);
  };

  listMine: RequestHandler = async (req, res) => {
    res.json(await this.ads.listOwn(getAuth0Id(req)));
  };

  create: RequestHandler = async (req, res) => {
    const id = await this.ads.create(getAuth0Id(req), parseFullAd(req.body));
    if (id === null) {
      throw new ApiError(403, 'Ditt Auth0-konto saknar en användare i databasen.');
    }
    res.status(201).json({ id, status: 'utkast' });
  };

  update: RequestHandler = async (req, res) => {
    const { id, auth0Id } = this.ownerRequest(req);
    const changes = req.method === 'PUT' ? parseFullAd(req.body) : parseAdChanges(req.body);
    const updated = await this.ads.updateOwn(id, auth0Id, changes);
    this.finishChange(res, updated);
  };

  deactivate: RequestHandler = async (req, res) => {
    const { id, auth0Id } = this.ownerRequest(req);
    const updated = await this.ads.deactivateOwn(id, auth0Id);
    this.finishChange(res, updated);
  };

  markAsSold: RequestHandler = async (req, res) => {
    const { id, auth0Id } = this.ownerRequest(req);
    const updated = await this.ads.markAsSoldOwn(id, auth0Id);
    this.finishChange(res, updated);
  };

  remove: RequestHandler = async (req, res) => {
    const { id, auth0Id } = this.ownerRequest(req);
    const deleted = await this.ads.deleteOwn(id, auth0Id);
    this.finishChange(res, deleted);
  };

  private ownerRequest(req: Request) {
    return { id: parseAdId(req.params.id), auth0Id: getAuth0Id(req) };
  }

  private finishChange(res: Response, success: boolean) {
    if (!success) throw new ApiError(404, 'Annonsen hittades inte eller kan inte ändras.');
    res.sendStatus(204);
  }
}
