import type { RequestHandler } from 'express';
import {
  getEsimProductSyncReportParamsSchema,
  listEsimProductSyncReportsQuerySchema,
} from '@telco/shared';

import { esimProductSyncReportService } from '@/services';
import { validateRequest } from './helpers';

export class EsimProductSyncReportController {
  list: RequestHandler = async (req, res, next) => {
    try {
      const payload = validateRequest(listEsimProductSyncReportsQuerySchema, req.query, res);

      if (!payload) return;

      const response = await esimProductSyncReportService.listReports(payload);

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  };

  getById: RequestHandler = async (req, res, next) => {
    try {
      const payload = validateRequest(getEsimProductSyncReportParamsSchema, req.params, res);

      if (!payload) return;

      const response = await esimProductSyncReportService.getById(payload);

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  };
}

export const esimProductSyncReportController = new EsimProductSyncReportController();
