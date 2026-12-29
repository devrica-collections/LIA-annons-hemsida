import express from 'express';
import { UnauthorizedError } from 'express-oauth2-jwt-bearer';
import { login } from './controllers/login.ts';
import { pool } from './database/connection.ts';
import { UserRepository } from './database/users.ts';
import { ApiError } from './errors/ApiError.ts';
import { getAuth0Id, logout, requireAuth } from './middleware/auth.ts';
import adsRouter from './routes/ads.ts';
import paymentsRouter from './routes/payments.ts';

const app = express();
const port = 3000;

app.use('/api', adsRouter);
app.use('/api', paymentsRouter);

app.post('/api/auth/session', requireAuth, login(new UserRepository(pool)));

app.get('/api/auth/me', requireAuth, (req, res) => {
  res.json({ auth0_id: getAuth0Id(req) });
});

app.get('/api/auth/logout', logout);
app.get('/api/auth/logged-out', (_req, res) => {
  res.json({ message: 'Utloggad från Auth0.' });
});

app.get('/', (_req, res) => {
  res.send('Hello, World!');
});

const handleError: express.ErrorRequestHandler = (error, _req, res, next) => {
  if (res.headersSent) return next(error);
  if (error instanceof ApiError) {
    res.status(error.status).json({ error: error.message });
    return;
  }
  if (error instanceof UnauthorizedError) {
    res.set(error.headers).status(error.status).json({ error: 'Giltig access token krävs.' });
    return;
  }
  if (error.type === 'entity.parse.failed' || error.type === 'entity.too.large') {
    res.status(error.status).json({ error: 'Ogiltig eller för stor JSON.' });
    return;
  }
  // Databasfel kan innehålla SQL, e-postadresser och Auth0-ID:n.
  console.error(error.name, error.code);
  res.status(500).json({ error: 'Ett serverfel uppstod.' });
};
app.use(handleError);

app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});
