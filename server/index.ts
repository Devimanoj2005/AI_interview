import dotenv from 'dotenv';
dotenv.config({ path: '.env.server' });
import express from 'express';
import cors from 'cors';
import { connectDB } from './db';

import authRoutes       from './routes/auth';
import interviewRoutes  from './routes/interviews';
import feedbackRoutes   from './routes/feedback';
import userRoutes       from './routes/user';
import aiInterviewRoute from './routes/aiInterview';

try {
  dotenv.config({ path: '.env.server' });
  const app  = express();
  const PORT = process.env.SERVER_PORT || 3001;

  // ─── Middleware ───────────────────────────────────────────────────────────────
  app.use(cors({
    origin: [
      process.env.FRONTEND_URL || 'http://localhost:5173',
      'http://localhost:8080',
      'http://127.0.0.1:8080',
      'http://localhost:8081',
      'http://localhost:8082',
      'http://localhost:3000',
    ],
    credentials: true,
  }));
  app.use(express.json());

  // ─── Routes ──────────────────────────────────────────────────────────────────
  app.use('/api/auth',          authRoutes);
  app.use('/api/interviews',    interviewRoutes);
  app.use('/api/feedback',      feedbackRoutes);
  app.use('/api/user',          userRoutes);
  app.use('/api/ai-interview',  aiInterviewRoute);

  app.get('/health', (_req, res) => res.json({ ok: true, db: 'check /api/auth/register', time: new Date().toISOString() }));

  // ─── Start — bind port first, connect DB in background ───────────────────────
  app.listen(PORT, () => {
    console.log(`🚀  Server running on http://localhost:${PORT}`);
    // Connect to MongoDB after server is already listening (non-blocking)
    connectDB();
  });
} catch (err) {
  console.error('FATAL SERVER ERROR:', err);
  process.exit(1);
}
