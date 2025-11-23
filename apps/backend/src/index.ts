import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { config } from './config';
import { logger } from './utils/logger';
import { errorHandler } from './middleware/error-handler';
import healthRouter from './routes/health';
import aiRouter from './routes/ai';

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/api/health', healthRouter);
app.use('/api/ai', aiRouter);

app.use(errorHandler);

const server = app.listen(config.port, config.host, () => {
  logger.info(`Backend server running on http://${config.host}:${config.port}`);
  logger.info(`Environment: ${config.env}`);
});

process.on('SIGTERM', () => {
  logger.info('SIGTERM signal received: closing HTTP server');
  server.close(() => {
    logger.info('HTTP server closed');
  });
});

export default app;
