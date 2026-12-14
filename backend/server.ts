import express from 'express';
import { UnauthorizedError } from 'express-oauth2-jwt-bearer';
import { logout, requireAuth } from './middleware/auth.ts';
import adsRouter from './routes/ads.ts';
const app = express();
const port = 3000;

app.use('/api/ads', adsRouter);

app.get('/api/auth/me', requireAuth, (req, res) => {
  res.json({ auth0_id: req.auth!.payload.sub });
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
  if (error instanceof UnauthorizedError) {
    res.set(error.headers).status(error.status).json({ error: 'Giltig access token krävs.' });
    return;
  }
  if (error.type === 'entity.parse.failed' || error.type === 'entity.too.large') {
    res.status(error.status).json({ error: 'Ogiltig eller för stor JSON.' });
    return;
  }
  console.error(error);
  res.status(500).json({ error: 'Ett serverfel uppstod.' });
};
app.use(handleError);

app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});
