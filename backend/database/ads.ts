import type { Connection, ResultSetHeader, RowDataPacket } from 'mysql2/promise';
import type { Ad, CreateAdBody, UpdateAdBody } from '../types/ad.ts';

type AdRow = Ad & RowDataPacket;

const selectAds = `
  SELECT a.id, a.user_id, a.title, a.description, a.price, a.category,
         a.image_url, a.status, a.created_at, a.updated_at
  FROM ads AS a
`;
const publicAds = `${selectAds}
  WHERE a.status = 'aktiv'
    AND EXISTS (
      SELECT 1
      FROM payments AS p
      WHERE p.ad_id = a.id
        AND p.user_id = a.user_id
        AND p.status = 'avslutad'
    )
`;
const newestFirst = 'ORDER BY a.created_at DESC, a.id DESC';
// Samma ägarkontroll för hämtning, redigering och radering.
const ownerFilter = 'a.user_id = (SELECT id FROM users WHERE auth0_id = ?)';

export class AdRepository {
  private readonly db: Connection;

  constructor(db: Connection) {
    this.db = db;
  }

  async listPublic(): Promise<Ad[]> {
    const [rows] = await this.db.query<AdRow[]>(`${publicAds} ${newestFirst}`);
    return rows;
  }

  async findPublic(id: number): Promise<Ad | undefined> {
    const [rows] = await this.db.execute<AdRow[]>(`${publicAds} AND a.id = ?`, [id]);
    return rows[0];
  }

  async listOwn(auth0Id: string): Promise<Ad[]> {
    const [rows] = await this.db.execute<AdRow[]>(`
      ${selectAds}
      WHERE ${ownerFilter}
      ${newestFirst}
    `, [auth0Id]);
    return rows;
  }

  async create(auth0Id: string, ad: CreateAdBody): Promise<number | null> {
    // Utan en matchande användare skapar INSERT ... SELECT ingen annons.
    const [result] = await this.db.execute<ResultSetHeader>(`
      INSERT INTO ads (user_id, title, description, price, category, image_url, status)
      SELECT id, ?, ?, ?, ?, ?, 'utkast'
      FROM users
      WHERE auth0_id = ?
    `, [ad.title, ad.description, ad.price, ad.category, ad.image_url ?? null, auth0Id]);
    return result.affectedRows === 1 ? result.insertId : null;
  }

  async updateOwn(id: number, auth0Id: string, changes: UpdateAdBody): Promise<boolean> {
    // Kolumnnamn hämtas bara från den fasta listan. Alla värden skickas separat.
    const fields = (['title', 'description', 'price', 'category', 'image_url'] as const)
      .filter(field => changes[field] !== undefined);
    const assignments = fields.map(field => `${field} = ?`).join(', ');
    const values = fields.map(field => changes[field] ?? null);

    const [result] = await this.db.execute<ResultSetHeader>(`
      UPDATE ads AS a
      SET ${assignments}
      WHERE a.id = ? AND ${ownerFilter}
    `, [...values, id, auth0Id]);
    return result.affectedRows === 1;
  }

  deactivateOwn(id: number, auth0Id: string): Promise<boolean> {
    return this.changeActiveOwnStatus(id, auth0Id, 'inaktiv');
  }

  markAsSoldOwn(id: number, auth0Id: string): Promise<boolean> {
    return this.changeActiveOwnStatus(id, auth0Id, 'såld');
  }

  private async changeActiveOwnStatus(
    id: number,
    auth0Id: string,
    status: 'inaktiv' | 'såld'
  ): Promise<boolean> {
    const [result] = await this.db.execute<ResultSetHeader>(`
      UPDATE ads AS a
      SET status = ?
      WHERE a.id = ? AND ${ownerFilter} AND a.status = 'aktiv'
    `, [status, id, auth0Id]);
    return result.affectedRows === 1;
  }

  async deleteOwn(id: number, auth0Id: string): Promise<boolean> {
    const [result] = await this.db.execute<ResultSetHeader>(`
      DELETE a FROM ads AS a
      WHERE a.id = ? AND ${ownerFilter}
    `, [id, auth0Id]);
    return result.affectedRows === 1;
  }
}
