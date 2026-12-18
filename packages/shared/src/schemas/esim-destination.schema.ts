import z from 'zod';

export const esimProductDestinationResponseSchema = z.object({
  id: z.string(),
  code: z.string(),
  name: z.string(),
});

export type EsimProductDestinationResponse = z.infer<typeof esimProductDestinationResponseSchema>;
