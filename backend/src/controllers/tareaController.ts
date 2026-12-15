
import { Request, Response } from 'express';
import mongoose from 'mongoose';
import Tarea from '../models/Tarea';

export const obtenerTareas = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const tareas = await Tarea.find({
      usuario: req.usuarioId
    }).sort({ createdAt: -1 });

    res.status(200).json(tareas);
  } catch (error) {
    console.error('Error al obtener las tareas:', error);
    res.status(500).json({
      mensaje: 'No se pudieron obtener las tareas.'
    });
  }
};

export const crearTarea = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { titulo, descripcion } = req.body;

    if (!titulo || !titulo.trim()) {
      res.status(400).json({
        mensaje: 'El título de la tarea es obligatorio.'
      });
      return;
    }

    const nuevaTarea = await Tarea.create({
      titulo: titulo.trim(),
      descripcion: descripcion?.trim() || '',
      usuario: req.usuarioId
    });

    res.status(201).json({
      mensaje: 'Tarea creada correctamente.',
      tarea: nuevaTarea
    });
  } catch (error) {
    console.error('Error al crear la tarea:', error);
    res.status(500).json({
      mensaje: 'No se pudo crear la tarea.'
    });
  }
};

export const actualizarTarea = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const id = String(req.params.id);
    const { titulo, descripcion, estado } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({
        mensaje: 'El identificador de la tarea no es válido.'
      });
      return;
    }

    const actualizacion: {
      titulo?: string;
      descripcion?: string;
      estado?: 'pendiente' | 'completada';
    } = {};

    if (titulo !== undefined) {
      if (typeof titulo !== 'string' || !titulo.trim()) {
        res.status(400).json({
          mensaje: 'El título no puede estar vacío.'
        });
        return;
      }
      actualizacion.titulo = titulo.trim();
    }

    if (descripcion !== undefined) {
      actualizacion.descripcion = descripcion.trim();
    }

    if (estado !== undefined) {
      if (!['pendiente', 'completada'].includes(estado)) {
        res.status(400).json({
          mensaje: 'El estado de la tarea no es válido.'
        });
        return;
      }
      actualizacion.estado = estado;
    }

    const tareaActualizada = await Tarea.findOneAndUpdate(
      {
        _id: id,
        usuario: req.usuarioId
      },
      actualizacion,
      {
        new: true,
        runValidators: true
      }
    );

    if (!tareaActualizada) {
      res.status(404).json({
        mensaje: 'No se encontró la tarea.'
      });
      return;
    }

    res.status(200).json({
      mensaje: 'Tarea actualizada correctamente.',
      tarea: tareaActualizada
    });
  } catch (error) {
    console.error('Error al actualizar la tarea:', error);
    res.status(500).json({
      mensaje: 'No se pudo actualizar la tarea.'
    });
  }
};

export const eliminarTarea = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const id = String(req.params.id);

    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({
        mensaje: 'El identificador de la tarea no es válido.'
      });
      return;
    }

    const tareaEliminada = await Tarea.findOneAndDelete({
      _id: id,
      usuario: req.usuarioId
    });

    if (!tareaEliminada) {
      res.status(404).json({
        mensaje: 'No se encontró la tarea.'
      });
      return;
    }

    res.status(200).json({
      mensaje: 'Tarea eliminada correctamente.'
    });
  } catch (error) {
    console.error('Error al eliminar la tarea:', error);
    res.status(500).json({
      mensaje: 'No se pudo eliminar la tarea.'
    });
  }
};
