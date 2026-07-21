import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import cors from 'cors';
import { AppError } from './lib/errors.js';

import authRoutes from './routes/auth.routes.js';
import taskRoutes from './routes/task.routes.js';
import dashboardRoutes from './routes/dashboard.routes.js';
import historyRoutes from './routes/history.routes.js';
import analyticsRoutes from './routes/analytics.routes.js';
import debriefRoutes from './routes/debrief.routes.js';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(
  cors({
    origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
    credentials: true,
  })
);

app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/history', historyRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/daily-debrief', debriefRoutes);

app.get('/api/health', (_req, res) => {
  res.json({ success: true, message: 'EnergyOS API is running' });
});

app.use(
  (
    err: Error,
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction
  ) => {
    if (err instanceof AppError) {
      res.status(err.statusCode).json({
        success: false,
        message: err.message,
      });
      return;
    }

    console.error('Unhandled error:', err);

    res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
);

app.listen(PORT, () => {
  console.log(`EnergyOS server running on port ${PORT}`);
});

export default app;
