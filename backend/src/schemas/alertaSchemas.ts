import { z } from 'zod';
export const createRegraAlertaSchema = z.object({
  nome: z.string().min(3),
  descricao: z.string().optional(),
  min_temp: z.number().optional(),
  max_temp: z.number().optional(),
  chuva_prob_min: z.number().min(0).max(100).optional(),
  vento_max: z.number().optional(),
  id_fazenda: z.string().uuid().optional(),
  id_ponto: z.string().uuid().optional(),
});
export const updateRegraAlertaSchema = createRegraAlertaSchema.partial().extend({
  ativo: z.boolean().optional(),
});