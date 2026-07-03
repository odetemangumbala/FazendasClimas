import { Request, Response, NextFunction } from 'express';
import { UserService } from '../services/userService.js';

const userService = new UserService();

export class UserController {
  async list(req: Request, res: Response, next: NextFunction) {
    try {
      const users = await userService.findAll();
      res.json(users);
    } catch (error) { next(error); }
  }

  async toggleStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const id = req.params.id as string;
      const updated = await userService.toggleStatus(id);
      res.json(updated);
    } catch (error) { next(error); }
  }
}