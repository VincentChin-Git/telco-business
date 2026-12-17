import { Router } from 'express';

import { currencyRouter } from './currency.route';

const router = Router();

router.use('/api/currencies', currencyRouter);

export default router;
