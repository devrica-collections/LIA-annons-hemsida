export type AdStatus = 'aktiv' | 'inaktiv' | 'såld';

export interface Ad {
  id: number;
  user_id: number;
  title: string;
  description: string;
  // Decimal string in JSON, for example "249.90".
  price: string;
  category: string;
  image_url: string | null;
  status: AdStatus;
  created_at: string;
  updated_at: string;
}

export type CreateAdBody = Pick<Ad, 'title' | 'description' | 'price' | 'category'> & {
  image_url?: string | null;
};

export type UpdateAdBody = Partial<CreateAdBody>;
