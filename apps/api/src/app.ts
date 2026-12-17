import express from 'express';
import cors from 'cors';

import router from './routes';
import { corsOptions } from '@/config';

const app = express();

// CORS must be registered before routes.
app.use(cors(corsOptions));

app.use(express.json());
app.use(router);

export { app };
