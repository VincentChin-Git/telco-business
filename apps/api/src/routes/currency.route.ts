import { Router } from 'express';

import { currencyController } from '@/controllers/currency.controller';

const currencyRouter = Router();

currencyRouter.get('/', currencyController.list);
currencyRouter.post('/', currencyController.create);
currencyRouter.put('/', currencyController.update);

export { currencyRouter };
