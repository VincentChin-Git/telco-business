import { createEmptyProductSyncResult } from './product-sync-report.service';
import { EsimProductSyncService, esimProductSyncService } from './product-sync.service.js';
import { createProductSyncReport } from './product-sync-report.service.js';

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

export class EsimProductSyncRunService {
  constructor(readonly isSeed: boolean = false) {}

  async execute() {
    const startedAt = new Date();
    const result = createEmptyProductSyncResult();

    try {
      const syncResult = !this.isSeed
        ? await esimProductSyncService.syncProducts(result)
        : await new EsimProductSyncService(this.isSeed).syncProducts(result);

      const hasPartialFailures =
        syncResult.cardsSyncedFail.length > 0 || syncResult.unmappedCountryCodes.length > 0;

      const status = hasPartialFailures ? 'PARTIAL_SUCCESS' : 'SUCCESS';

      const report = await createProductSyncReport({
        result: syncResult,
        startedAt,
        status,
      });

      return {
        result: syncResult,
        report,
      };
    } catch (error) {
      try {
        await createProductSyncReport({
          result,
          startedAt,
          status: 'FAILED',
          errorMessage: getErrorMessage(error),
        });
      } catch (reportError) {
        console.error('[eSIM Product Sync] Failed to save failure report:', reportError);
      }

      throw error;
    }
  }
}

export const esimProductSyncRunService = new EsimProductSyncRunService();
