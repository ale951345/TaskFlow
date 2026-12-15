
import { Request, Response, NextFunction } from 'express';
import jwt, { JwtPayload } from 'jsonwebtoken';

declare global {
  namespace Express {
    interface Request {
      usuarioId?: string;
    }
  }
}

interface DatosToken extends JwtPayload {
  id: string;
}

export const verificarToken = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const encabezado = req.headers.authorization;

  if (!encabezado || !encabezado.startsWith('Bearer ')) {
    res.status(401).json({
      mensaje: 'No estás autorizado. Inicia sesión.'
    });
    return;
  }

  const token = encabezado.split(' ')[1];
  const JWT_SECRET = process.env.JWT_SECRET;

  if (!JWT_SECRET) {
    res.status(500).json({
      mensaje: 'Error de configuración del servidor.'
    });
    return;
  }

  try {
    const datos = jwt.verify(token, JWT_SECRET) as DatosToken;

    if (!datos.id) {
      res.status(401).json({
        mensaje: 'El token no es válido.'
      });
      return;
    }

    req.usuarioId = datos.id;
    next();
  } catch {
    res.status(401).json({
      mensaje: 'La sesión ha expirado o el token no es válido.'
    });
  }
};
