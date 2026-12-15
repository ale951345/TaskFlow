
import mongoose, { Schema, Model } from 'mongoose';

export interface IUsuario {
  nombre: string;
  correo: string;
  password: string;
}

const usuarioSchema = new Schema<IUsuario>(
  {
    nombre: {
      type: String,
      required: [true, 'El nombre es obligatorio.'],
      trim: true
    },
    correo: {
      type: String,
      required: [true, 'El correo electrónico es obligatorio.'],
      unique: true,
      lowercase: true,
      trim: true
    },
    password: {
      type: String,
      required: [true, 'La contraseña es obligatoria.']
    }
  },
  {
    timestamps: true
  }
);

const Usuario: Model<IUsuario> =
  mongoose.models.Usuario ||
  mongoose.model<IUsuario>('Usuario', usuarioSchema);

export default Usuario;
