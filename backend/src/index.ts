import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { router } from './routes/index.js';
import { errorHandler } from './middleware/errorHandler.js';
import { initializeDatabase, closeDatabase } from './database/connection.js';
import { runMigrations } from './database/migrate.js';
import { config } from './config/env.js';

const app = express();
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: 'Too many requests from this IP, please try again later.',
});

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/api/', limiter);

// Routes
app.use(router);

// Error handling
app.use(errorHandler);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Route not found',
  });
});

async function startServer() {
  try {
    // Initialize database
    await initializeDatabase();
    
    // Run migrations
    await runMigrations();
    
    // Start server
    app.listen(config.app.port, () => {
      console.log(`✓ Server running on http://localhost:${config.app.port}`);
      console.log(`✓ Environment: ${config.app.env}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('\nShutting down gracefully...');
  await closeDatabase();
  process.exit(0);
});

startServer();

export default app;
