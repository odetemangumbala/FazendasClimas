import { z } from 'zod';
export const updateUserSchema = z.object({
  nome: z.string().min(2).optional(),
  telefone: z.string().optional(),
  senha: z.string().min(6).optional(),
});