import type { RequestHandler } from 'express';
import {
  createCurrencyRequestSchema,
  listCurrencyQuerySchema,
  updateCurrencyRequestSchema,
} from '@telco/shared';

import { CurrencyAlreadyExistsError, CurrencyNotFoundError, currencyService } from '@/services';
import { validateRequest } from './helpers';

export class CurrencyController {
  create: RequestHandler = async (req, res, next) => {
    try {
      const payload = validateRequest(createCurrencyRequestSchema, req.body, res);
      if (!payload) return;

      const response = await currencyService.createCurrency(payload);
      res.status(201).json(response);
    } catch (error) {
      if (error instanceof CurrencyAlreadyExistsError) {
        res.status(409).json({
          error: {
            message: error.message,
          },
        });
        return;
      }

      next(error);
    }
  };

  list: RequestHandler = async (req, res, next) => {
    try {
      const payload = validateRequest(listCurrencyQuerySchema, req.query, res);
      if (!payload) return;

      const response = await currencyService.listCurrencies(payload);
      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  };

  update: RequestHandler = async (req, res, next) => {
    const validation = updateCurrencyRequestSchema.safeParse(req.body);

    if (!validation.success) {
      res.status(400).json({
        error: {
          message: 'Invalid request body.',
          issues: validation.error.issues,
        },
      });
      return;
    }

    try {
      const payload = validateRequest(updateCurrencyRequestSchema, req.body, res);
      if (!payload) return;

      const response = await currencyService.updateExchangeRate(validation.data);
      res.status(200).json(response);
    } catch (error) {
      if (error instanceof CurrencyNotFoundError) {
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

export const currencyController = new CurrencyController();
