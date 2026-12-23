import { ApiError } from '../errors/ApiError.ts';
import type { CreateAdBody, UpdateAdBody } from '../types/ad.ts';

export function parseAdId(value: unknown): number {
  if (typeof value !== 'string' || !/^[1-9]\d*$/.test(value) || Number(value) > 4294967295) {
    throw new ApiError(400, 'Ogiltigt annons-ID.');
  }
  return Number(value);
}

function parseText(field: string, value: unknown, limit: number): string {
  if (typeof value !== 'string' || !value.trim()) {
    throw new ApiError(400, `${field} får inte vara tomt.`);
  }
  const text = value.trim();
  // MySQL TEXT har en gräns i byte. VARCHAR räknar tecken.
  const length = field === 'description' ? Buffer.byteLength(text) : [...text].length;
  if (length > limit) throw new ApiError(400, `${field} är för långt.`);
  return text;
}

function parsePrice(value: unknown): string {
  if ((typeof value !== 'string' && typeof value !== 'number') ||
      !/^\d{1,8}(\.\d{1,2})?$/.test(String(value))) {
    throw new ApiError(400, 'Ange ett pris mellan 0 och 99999999.99 med högst två decimaler.');
  }
  return String(value);
}

// PATCH får innehålla en del av annonsen. Ägare och status styrs alltid av backend.
export function parseAdChanges(body: unknown): UpdateAdBody {
  if (!body || typeof body !== 'object' || Array.isArray(body) || !Object.keys(body).length) {
    throw new ApiError(400, 'Skicka ett JSON-objekt med minst ett annonsfält.');
  }

  const changes: UpdateAdBody = {};
  for (const [field, value] of Object.entries(body)) {
    switch (field) {
      case 'title':
        changes.title = parseText(field, value, 255);
        break;
      case 'description':
        changes.description = parseText(field, value, 65535);
        break;
      case 'category':
        changes.category = parseText(field, value, 100);
        break;
      case 'price':
        changes.price = parsePrice(value);
        break;
      case 'image_url':
        changes.image_url = value === null ? null : parseText(field, value, 2083);
        break;
      default:
        throw new ApiError(400, 'Tillåtna fält är title, description, price, category och image_url.');
    }
  }
  return changes;
}

// POST och PUT kräver hela annonsen. En utelämnad bildlänk blir NULL.
export function parseFullAd(body: unknown): CreateAdBody {
  const { title, description, price, category, image_url } = parseAdChanges(body);
  if (!title || !description || !price || !category) {
    throw new ApiError(400, 'title, description, price och category krävs.');
  }
  return { title, description, price, category, image_url: image_url ?? null };
}
