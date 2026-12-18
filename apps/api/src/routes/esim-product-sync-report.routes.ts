import { Router } from 'express';

import { esimProductSyncReportController } from '@/controllers';

const esimProductSyncReportRouter = Router();

esimProductSyncReportRouter.get('/', esimProductSyncReportController.list);
esimProductSyncReportRouter.get('/:id', esimProductSyncReportController.getById);

export { esimProductSyncReportRouter };
