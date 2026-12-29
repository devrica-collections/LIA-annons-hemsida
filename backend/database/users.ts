import type { Pool, ResultSetHeader, RowDataPacket } from 'mysql2/promise';
import { ApiError } from '../errors/ApiError.ts';

export class UserRepository {
  private readonly db: Pool;

  constructor(db: Pool) {
    this.db = db;
  }

  async findId(auth0Id: string): Promise<number | undefined> {
    const [rows] = await this.db.execute<(RowDataPacket & { id: number })[]>(
      'SELECT id FROM users WHERE auth0_id = ?', [auth0Id]
    );
    return rows[0]?.id;
  }

  async create(auth0Id: string, email: string): Promise<number> {
    try {
      // E-postadressen ska inte bli ett offentligt visningsnamn.
      const [result] = await this.db.execute<ResultSetHeader>(
        'INSERT INTO users (auth0_id, name, email) VALUES (?, ?, ?)',
        [auth0Id, 'Användare', email]
      );
      return result.insertId;
    } catch (error) {
      if ((error as { code?: string }).code !== 'ER_DUP_ENTRY') throw error;

      // Två samtidiga inloggningar kan försöka skapa samma konto.
      const id = await this.findId(auth0Id);
      if (id !== undefined) return id;
      // Koppla aldrig om ett befintligt konto med enbart mejladressen.
      throw new ApiError(409, 'E-postadressen är redan kopplad till ett annat konto.');
    }
  }
}
