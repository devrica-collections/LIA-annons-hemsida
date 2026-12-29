import type { RequestHandler } from 'express';
import type { UserRepository } from '../database/users.ts';
import { ApiError } from '../errors/ApiError.ts';
import { getAuth0Id } from '../middleware/auth.ts';

async function verifiedEmail(auth0Id: string, token: string): Promise<string> {
  // Använd enbart den konfigurerade Auth0-domänen och den verifierade access-tokenen.
  const url = new URL('/userinfo', `https://${process.env.AUTH0_DOMAIN?.trim()}`);
  let profile;
  try {
    const response = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
      redirect: 'error',
      signal: AbortSignal.timeout(5000),
    });
    if (response.status === 401 || response.status === 403) {
      throw new ApiError(401, 'Logga in igen och ge tillgång till din e-postadress.');
    }
    if (!response.ok) throw new Error();
    profile = await response.json();
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(503, 'Kunde inte hämta din profil från Auth0. Försök igen.');
  }

  if (profile?.sub !== auth0Id || profile.email_verified !== true ||
      typeof profile.email !== 'string' || !profile.email.trim() || profile.email.length > 255) {
    throw new ApiError(403, 'Det behövs en verifierad e-postadress för att skapa ett konto.');
  }
  return profile.email.trim();
}

export function login(users: Pick<UserRepository, 'findId' | 'create'>): RequestHandler {
  return async (req, res) => {
    const auth0Id = getAuth0Id(req);
    if (!req.auth?.token || !auth0Id.startsWith('email|')) {
      throw new ApiError(403, 'Logga in med en engångskod via e-post.');
    }
    const existingId = await users.findId(auth0Id);
    if (existingId !== undefined) {
      res.json({ user_id: existingId });
      return;
    }
    const email = await verifiedEmail(auth0Id, req.auth.token);
    const userId = await users.create(auth0Id, email);
    res.status(201).json({ user_id: userId });
  };
}
