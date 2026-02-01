import express from 'express';
import cors from 'cors';
import { initDb } from './db/index.js';
import authRouter from './routes/auth.js';
import topicsRouter from './routes/topics.js';
import postsRouter from './routes/posts.js';
import commentsRouter from './routes/comments.js';

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Initialize database
initDb();

// Routes
app.use('/api/auth', authRouter);
app.use('/api/topics', topicsRouter);
app.use('/api/posts', postsRouter);
app.use('/api/comments', commentsRouter);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

// Error handler
app.use((err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
