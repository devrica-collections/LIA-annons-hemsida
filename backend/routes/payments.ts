import { Router, type RequestHandler } from 'express';

const paymentsRouter = Router();

const notImplemented: RequestHandler = (_req, res) => {
  res.status(501).json({ error: 'Stripe-betalningar är inte implementerade ännu.' });
};

// Vid Stripe-integrationen behöver checkout Auth0 och webhooken en signerad rå body.
paymentsRouter.post('/payments/checkout', notImplemented);
paymentsRouter.post('/webhooks/stripe', notImplemented);

export default paymentsRouter;
