
import { Router } from 'express';
import {
  registrarUsuario,
  iniciarSesion
} from '../controllers/authController';

const router = Router();

// Registrar un usuario
router.post('/registro', registrarUsuario);

// Iniciar sesión
router.post('/login', iniciarSesion);

export default router;
