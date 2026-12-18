import { EsimProductSyncRunService } from '@/integrations/esim-provider';

import { esimList } from './product.list';

export async function seedProducts(): Promise<void> {
  const service = new EsimProductSyncRunService(true);
  const { result } = await service.execute();

  result.changedProducts.forEach((product) => {
    console.log(product.productName + JSON.stringify(product.changes) + '\n');
  });
  console.log(`[Seed] Successfully inserted ${esimList.list.length} product(s).`);
}
