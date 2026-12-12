import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';

import { env } from './config/env.js';
import { corsOptions } from './config/cors.js';
import { globalLimiter } from './middleware/rateLimit.js';
import { sanitizeBody } from './middleware/sanitizeBody.js';
import { notFound } from './middleware/notFound.js';
import { errorHandler } from './middleware/errorHandler.js';
import apiRouter from './routes/index.js';

const app = express();

// Render runs behind a proxy; this makes req.ip the real client IP for rate limiting.
app.set('trust proxy', 1);

// 1. Security headers and CORS come first, so every response gets them.
app.use(helmet());
app.use(cors(corsOptions));

// 2. Logging, so even rate-limited requests show up in the logs.
app.use(morgan(env.isProduction ? 'combined' : 'dev'));

// 3. Rate limiting before any parsing work.
app.use('/api', globalLimiter);

// 4. Body and cookie parsing with size limits.
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: false, limit: '10kb' }));
app.use(cookieParser());

// 5. Strip NoSQL operators from the parsed body.
app.use(sanitizeBody);

// 6. Routes.
app.use('/api', apiRouter);

// 7. 404 and error handling must be last.
app.use(notFound);
app.use(errorHandler);

export default app;