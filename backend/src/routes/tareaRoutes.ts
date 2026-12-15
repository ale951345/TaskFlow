
import { Router } from 'express';
import { verificarToken } from '../middlewares/verificarToken';
import {
  obtenerTareas,
  crearTarea,
  actualizarTarea,
  eliminarTarea
} from '../controllers/tareaController';

const router = Router();

// Todas las rutas requieren autenticación
router.use(verificarToken);

// Obtener todas las tareas del usuario
router.get('/', obtenerTareas);

// Crear una tarea
router.post('/', crearTarea);

// Actualizar una tarea
router.put('/:id', actualizarTarea);

// Eliminar una tarea
router.delete('/:id', eliminarTarea);

export default router;
