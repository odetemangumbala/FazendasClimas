import { z } from 'zod';
export const createPontoSchema = z.object({
  nome_ponto: z.string().min(2),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  altitude: z.number().optional(),
  descricao: z.string().optional(),
  id_fazenda: z.string().uuid(),
});
export const updatePontoSchema = createPontoSchema.partial();