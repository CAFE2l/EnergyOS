import dotenv from 'dotenv';
dotenv.config();
import express from 'express';
import cors from 'cors';
import { AppError } from './lib/errors.js';
// Initialize Firebase before importing routes (which depend on it)
import './config/firebase.js';
import authRoutes from './routes/auth.routes.js';
import taskRoutes from './routes/task.routes.js';
import dashboardRoutes from './routes/dashboard.routes.js';
import historyRoutes from './routes/history.routes.js';
import analyticsRoutes from './routes/analytics.routes.js';
import debriefRoutes from './routes/debrief.routes.js';
import avatarRoutes from './routes/avatar.routes.js';
import syncRoutes from './routes/sync.routes.js';
import leaderboardRoutes from './routes/leaderboard.routes.js';
import userRoutes from './routes/user.routes.js';
const app = express();
const PORT = process.env.PORT || 3001;
const allowedOrigins = (process.env.CORS_ORIGIN || 'http://localhost:5173')
    .split(',')
    .map(o => o.trim());
app.use(cors({
    origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true);
        }
        else {
            callback(new Error('Not allowed by CORS'));
        }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'PUT', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
}));
app.use(express.json());
// Request logging
app.use((req, _res, next) => {
    if (req.path !== '/api/health') {
        console.log(`${req.method} ${req.path}`);
    }
    next();
});
app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/history', historyRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/daily-debrief', debriefRoutes);
app.use('/api/avatar', avatarRoutes);
app.use('/api/sync', syncRoutes);
app.use('/api/leaderboard', leaderboardRoutes);
app.use('/api/user', userRoutes);
app.get('/api/health', (_req, res) => {
    res.json({ success: true, message: 'EnergyOS API is running' });
});
// API consumers always receive JSON, including for a missing endpoint.
app.use('/api', (req, res) => {
    res.status(404).json({ success: false, message: `Route ${req.method} ${req.path} not found` });
});
app.use((err, _req, res, _next) => {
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
});
async function start() {
    try {
        // Test Prisma connection
        const { default: prisma } = await import('./lib/prisma.js');
        await prisma.$connect();
        console.log('✓ Prisma connected');
        console.log('✓ Routes loaded');
        app.listen(PORT, () => {
            console.log(`✓ Express started on port ${PORT}`);
            console.log(`✓ CORS allowing: ${allowedOrigins.join(', ')}`);
            console.log('');
            console.log('Ready to accept connections.');
        });
    }
    catch (error) {
        console.error('✗ Server startup failed:', error);
        process.exit(1);
    }
}
start();
export default app;
//# sourceMappingURL=index.js.map