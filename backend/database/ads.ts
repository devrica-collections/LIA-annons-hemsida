import 'dotenv/config';
import mysql, { type RowDataPacket } from 'mysql2/promise';
import type { Ad } from '../types/ad.ts';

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
