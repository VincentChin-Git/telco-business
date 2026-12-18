import type { RequestHandler } from 'express';
import {
  getEsimProductParamsSchema,
  listEsimProductsQuerySchema,
  updateEsimProductRequestParamsSchema,
  updateEsimProductRequestSchema,
} from '@telco/shared';

import { EsimProductNotFoundError, esimProductService } from '@/services';
import { validateRequest } from './helpers';

export class EsimProductController {
  list: RequestHandler = async (req, res, next) => {
    try {
      const payload = validateRequest(listEsimProductsQuerySchema, req.query, res);

      if (!payload) return;

      const response = await esimProductService.listProducts(payload);

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  };

  getById: RequestHandler = async (req, res, next) => {
    try {
      const payload = validateRequest(getEsimProductParamsSchema, req.params, res);

      if (!payload) return;

      const response = await esimProductService.getById(payload);

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  };

  update: RequestHandler = async (req, res, next) => {
    try {
      const idPayload = validateRequest(updateEsimProductRequestParamsSchema, req.params, res);
      const payload = validateRequest(updateEsimProductRequestSchema, req.body, res);

      if (!payload || !idPayload) return;

      const response = await esimProductService.updateProduct(idPayload.id, payload);

      res.status(200).json(response);
    } catch (error) {
      if (error instanceof EsimProductNotFoundError) {
        res.status(404).json({
          error: {
            message: error.message,
          },
        });
        return;
      }

      next(error);
    }
  };
}

export const esimProductController = new EsimProductController();
