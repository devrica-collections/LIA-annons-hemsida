import 'dotenv/config';
import type { Request, RequestHandler } from 'express';
import { auth } from 'express-oauth2-jwt-bearer';
import { ApiError } from '../errors/ApiError.ts';

const domain = process.env.AUTH0_DOMAIN?.trim();
const audience = process.env.AUTH0_AUDIENCE?.trim();
const clientId = process.env.AUTH0_CLIENT_ID?.trim();

const missingConfig: RequestHandler = (_req, res) => {
  res.status(503).json({ error: 'Auth0 är inte konfigurerat i backend/.env.' });
};

// Den publika annonslistan fungerar även innan Auth0 har konfigurerats.
export const requireAuth: RequestHandler = domain && audience
  ? auth({
      issuerBaseURL: `https://${domain}/`,
      audience,
      tokenSigningAlg: 'RS256',
      validators: {
        sub: value => typeof value === 'string' && value.length > 0 && !value.endsWith('@clients'),
      },
    })
  : missingConfig;

export function getAuth0Id(req: Request): string {
  const id = req.auth?.payload.sub;
  if (!id) throw new ApiError(401, 'Giltig access token krävs.');
  return id;
}

export const logout: RequestHandler = (req, res, next) => {
  if (!domain || !clientId) return missingConfig(req, res, next);

  const url = new URL(`https://${domain}/v2/logout`);
  url.searchParams.set('client_id', clientId);
  url.searchParams.set('returnTo', 'http://localhost:3000/api/auth/logged-out');
  res.redirect(url.toString());
};
