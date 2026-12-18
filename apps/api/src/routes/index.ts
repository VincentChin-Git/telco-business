import { Router } from 'express';

import { currencyRouter } from './currency.route';
import { esimProductRouter } from './esim-product.routes';

const router = Router();

router.use('/api/currencies', currencyRouter);
router.use('/api/esim-products', esimProductRouter);

export default router;
