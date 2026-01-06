// ============================================================================
// SERVER ENTRY POINT
// Express Application Setup
// ============================================================================

import express, { Express, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

// ============================================================================
// APP SETUP
// ============================================================================

const app: Express = express();
const PORT = process.env.PORT || 3001;

// ============================================================================
// MIDDLEWARE
// ============================================================================

// Security headers
app.use(helmet());

// CORS configuration
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Accept-Language'],
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: {
    success: false,
    error: {
      code: 'RATE_LIMIT_EXCEEDED',
      message: 'Too many requests, please try again later',
    },
  },
});
app.use('/api/', limiter);

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Request logging (development)
if (process.env.NODE_ENV === 'development') {
  app.use((req: Request, _res: Response, next: NextFunction) => {
    console.log(`${new Date().toISOString()} | ${req.method} ${req.path}`);
    next();
  });
}

// ============================================================================
// HEALTH CHECK
// ============================================================================

app.get('/health', (_req: Request, res: Response) => {
  res.json({
    success: true,
    data: {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      version: process.env.npm_package_version || '1.0.0',
      environment: process.env.NODE_ENV || 'development',
    },
  });
});

// ============================================================================
// API ROUTES
// ============================================================================

import authRoutes from './routes/auth.routes';
import auditRoutes from './routes/audit.routes';

app.use('/api/auth', authRoutes);
app.use('/api/audit-logs', auditRoutes);

// Placeholder routes for demonstration (leave requests, balances)
app.get('/api/leave-requests', (_req: Request, res: Response) => {
  res.json({
    success: true,
    data: [],
    meta: { page: 1, limit: 10, total: 0, totalPages: 0 },
  });
});

app.post('/api/leave-requests', (req: Request, res: Response) => {
  res.status(201).json({
    success: true,
    data: { id: 'demo-id', ...req.body, status: 'DRAFT', createdAt: new Date() },
  });
});

app.get('/api/balances', (_req: Request, res: Response) => {
  // Demo balance data
  res.json({
    success: true,
    data: [
      { leaveType: 'ANNUAL', entitled: 15, used: 5, pending: 2, available: 8, carriedOver: 0 },
      { leaveType: 'SICK', entitled: 15, used: 2, pending: 0, available: 13, carriedOver: 0 },
      { leaveType: 'MATERNITY', entitled: 84, used: 0, pending: 0, available: 84, carriedOver: 0 },
    ],
  });
});

// ============================================================================
// ERROR HANDLING
// ============================================================================

// 404 handler
app.use((_req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    error: {
      code: 'NOT_FOUND',
      message: 'The requested resource was not found',
    },
  });
});

// Global error handler
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error('Unhandled error:', err);
  
  res.status(500).json({
    success: false,
    error: {
      code: 'INTERNAL_ERROR',
      message: process.env.NODE_ENV === 'production' 
        ? 'An unexpected error occurred' 
        : err.message,
    },
  });
});

// ============================================================================
// SERVER START
// ============================================================================

app.listen(PORT, () => {
  console.log(`
╔═══════════════════════════════════════════════════════════╗
║                                                           ║
║   🇭🇹  Leave Management Server - Haiti                    ║
║                                                           ║
║   Server running on: http://localhost:${PORT}              ║
║   Environment: ${process.env.NODE_ENV || 'development'}                           ║
║   Haitian Labor Code Compliant                            ║
║                                                           ║
╚═══════════════════════════════════════════════════════════╝
  `);
});

export default app;
