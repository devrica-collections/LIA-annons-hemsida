export type PaymentStatus = 'pågående' | 'avslutad' | 'misslyckad';

export interface Payment {
  id: number;
  user_id: number;
  ad_id: number | null;
  original_ad_id: number;
  stripe_session_id: string;
  amount: string;
  currency: string;
  status: PaymentStatus;
  created_at: string;
}

// En ny betalning kräver fortfarande en befintlig annons.
export interface CreateCheckoutBody {
  ad_id: number;
}
