declare module '../controllers/vegetation.controller' {
  import { Request, Response } from 'express';
  
  export function calculateNDVI(req: Request, res: Response): Promise<void>;
  export function generateNDVIMap(req: Request, res: Response): Promise<void>;
  export function calculateNDWI(req: Request, res: Response): Promise<void>;
  export function calculateLST(req: Request, res: Response): Promise<void>;
}
