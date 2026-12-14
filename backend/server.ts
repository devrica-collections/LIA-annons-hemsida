import express from 'express';
import adsRouter from './routes/ads.ts';
const app = express();
const port = 3000;

app.use('/api/ads', adsRouter);

app.get('/', (_req, res) => {
  res.send('Hello, World!');
});

app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});
