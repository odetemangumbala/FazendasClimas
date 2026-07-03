import { z } from 'zod';
export const createFarmSchema = z.object({
  nome_fazenda: z.string().min(3),
  localizacao: z.string().optional(),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  tamanho_area: z.number().optional(),
  tipo_cultura: z.string().optional(),
  descricao: z.string().optional(),
});
export const updateFarmSchema = createFarmSchema.partial();