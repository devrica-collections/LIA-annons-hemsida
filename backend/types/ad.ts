export type AdStatus =
  | 'utkast'
  | 'väntar_betalning'
  | 'aktiv'
  | 'inaktiv'
  | 'såld';

export interface Ad {
  id: number;
  user_id: number;
  title: string;
  description: string;
  price: string; // decimals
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
