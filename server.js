
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';

import connectDB from './config/db.js';

import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import ticketRoutes from './routes/ticketRoutes.js';

import { errorHandler } from './middleware/errorMiddleware.js';

import swaggerUi from 'swagger-ui-express';
import swaggerSpec from './config/swagger.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'client/dist')));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/tickets', ticketRoutes);

// Swagger Documentation
app.use(
  '/api/docs',
  swaggerUi.serve,
  swaggerUi.setup(swaggerSpec)
);

// OpenAPI JSON Specification
app.get('/api/docs.json', (req, res) => {
  res.json(swaggerSpec);
});

// Health Check Endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    team: 'Status 200',
    message: 'Ticketing API running'
  });
});

// 404 for unknown API routes only
app.use('/api', (req, res) => {
  res.status(404).json({
    message: 'Route not found'
  });
});

// React Router Fallback
app.use((req, res) => {
  res.sendFile(path.join(__dirname, 'client/dist/index.html'));
});

// Centralized error handling
app.use(errorHandler);

// Start server after database connection
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log(
      `Server running on http://localhost:${PORT}`
    );
  });
};

startServer();
