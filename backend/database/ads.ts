import 'dotenv/config';
import mysql, { type ResultSetHeader, type RowDataPacket } from 'mysql2/promise';
import type { Ad, UpdateAdBody } from '../types/ad.ts';

const pool = mysql.createPool({
  host: process.env.DB_HOST ?? '127.0.0.1',
  port: Number(process.env.DB_PORT ?? 3306),
  database: process.env.DB_NAME ?? 'annons_plattform',
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  dateStrings: true,
});

export async function getAllAds(): Promise<Ad[]> {
  const [ads] = await pool.query<(Ad & RowDataPacket)[]>(`
    SELECT id, user_id, title, description, price, category, image_url,
           status, created_at, updated_at
    FROM ads
    ORDER BY created_at DESC, id DESC
  `);
  return ads;
}

export async function updateOwnAd(adId: number, auth0Id: string, changes: UpdateAdBody) {
  // Bara dessa kolumner får ändras. Ägaren hämtas från Auth0.
  const fields = (['title', 'description', 'price', 'category', 'image_url'] as const)
    .filter(field => changes[field] !== undefined);

  const [result] = await pool.execute<ResultSetHeader>(`
    UPDATE ads AS a
    JOIN users AS u ON u.id = a.user_id
    SET ${fields.map(field => `a.${field} = ?`).join(', ')}
    WHERE a.id = ? AND u.auth0_id = ?
  `, [...fields.map(field => changes[field] ?? null), adId, auth0Id]);

  return result.affectedRows === 1;
}

export async function deleteOwnAd(adId: number, auth0Id: string) {
  const [result] = await pool.execute<ResultSetHeader>(`
    DELETE a FROM ads AS a
    JOIN users AS u ON u.id = a.user_id
    WHERE a.id = ? AND u.auth0_id = ?
  `, [adId, auth0Id]);

  return result.affectedRows === 1;
}
