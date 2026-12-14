export type PaymentStatus = 'pågående' | 'avslutad' | 'misslyckad';

export interface Payment {
  id: number;
  user_id: number;
  ad_id: number;
  stripe_session_id: string;
  amount: string;
  currency: string;
  status: PaymentStatus;
  created_at: string;
}

export type CreateCheckoutBody = Pick<Payment, 'ad_id'>;
