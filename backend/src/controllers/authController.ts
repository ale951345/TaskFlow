
import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import Usuario from '../models/Usuario';

export const registrarUsuario = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { nombre, correo, password } = req.body;

    if (!nombre || !correo || !password) {
      res.status(400).json({
        mensaje: 'Todos los campos son obligatorios.'
      });
      return;
    }

    if (password.length < 6) {
      res.status(400).json({
        mensaje: 'La contraseña debe tener al menos 6 caracteres.'
      });
      return;
    }

    const correoNormalizado = correo.trim().toLowerCase();

    const usuarioExistente = await Usuario.findOne({
      correo: correoNormalizado
    });

    if (usuarioExistente) {
      res.status(409).json({
        mensaje: 'Este correo electrónico ya está registrado.'
      });
      return;
    }

    const passwordCifrada = await bcrypt.hash(password, 10);

    const nuevoUsuario = await Usuario.create({
      nombre: nombre.trim(),
      correo: correoNormalizado,
      password: passwordCifrada
    });

    res.status(201).json({
      mensaje: 'Cuenta creada correctamente.',
      usuario: {
        id: nuevoUsuario._id.toString(),
        nombre: nuevoUsuario.nombre,
        correo: nuevoUsuario.correo
      }
    });
  } catch (error) {
    console.error('Error en el registro:', error);

    res.status(500).json({
      mensaje: 'No se pudo registrar el usuario.'
    });
  }
};

export const iniciarSesion = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { correo, password } = req.body;

    if (!correo || !password) {
      res.status(400).json({
        mensaje: 'Ingresa tu correo electrónico y contraseña.'
      });
      return;
    }

    const usuario = await Usuario.findOne({
      correo: correo.trim().toLowerCase()
    });

    if (!usuario) {
      res.status(401).json({
        mensaje: 'Correo electrónico o contraseña incorrectos.'
      });
      return;
    }

    const passwordValida = await bcrypt.compare(
      password,
      usuario.password
    );

    if (!passwordValida) {
      res.status(401).json({
        mensaje: 'Correo electrónico o contraseña incorrectos.'
      });
      return;
    }

    const JWT_SECRET = process.env.JWT_SECRET;

    if (!JWT_SECRET) {
      res.status(500).json({
        mensaje: 'Error de configuración del servidor.'
      });
      return;
    }

    const token = jwt.sign(
      { id: usuario._id.toString() },
      JWT_SECRET,
      { expiresIn: '1d' }
    );

    res.status(200).json({
      mensaje: 'Inicio de sesión correcto.',
      token,
      usuario: {
        id: usuario._id.toString(),
        nombre: usuario.nombre,
        correo: usuario.correo
      }
    });
  } catch (error) {
    console.error('Error al iniciar sesión:', error);

    res.status(500).json({
      mensaje: 'No se pudo iniciar sesión.'
    });
  }
};
