import { Router } from 'express';

import { esimProductController } from '@/controllers';

const esimProductRouter = Router();

esimProductRouter.get('/', esimProductController.list);
esimProductRouter.get('/:id', esimProductController.getById);
esimProductRouter.put('/:id', esimProductController.update);

export { esimProductRouter };
