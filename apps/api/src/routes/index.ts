import { Router } from 'express';

import { currencyRouter } from './currency.route';
import { esimProductRouter } from './esim-product.routes';
import { esimProductSyncReportRouter } from './esim-product-sync-report.routes';

const router = Router();

router.use('/api/currencies', currencyRouter);
router.use('/api/esim-products', esimProductRouter);
router.use('/api/esim-product-sync-reports', esimProductSyncReportRouter);

export default router;
