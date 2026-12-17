import type { Response } from 'express';
import type { z } from 'zod';

export function validateRequest<TSchema extends z.ZodType>(
  schema: TSchema,
  payload: unknown,
  res: Response,
): z.infer<TSchema> | undefined {
  const validation = schema.safeParse(payload);

  if (!validation.success) {
    res.status(400).json({
      error: {
        message: 'Invalid request.',
        issues: validation.error.issues,
      },
    });

    return undefined;
  }

  return validation.data;
}
