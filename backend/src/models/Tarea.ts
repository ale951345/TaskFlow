
import mongoose, { Schema, Model, Types } from 'mongoose';

export interface ITarea {
  titulo: string;
  descripcion: string;
  estado: 'pendiente' | 'completada';
  usuario: Types.ObjectId;
}

const tareaSchema = new Schema<ITarea>(
  {
    titulo: {
      type: String,
      required: [true, 'El título es obligatorio.'],
      trim: true
    },
    descripcion: {
      type: String,
      trim: true,
      default: ''
    },
    estado: {
      type: String,
      enum: ['pendiente', 'completada'],
      default: 'pendiente'
    },
    usuario: {
      type: Schema.Types.ObjectId,
      ref: 'Usuario',
      required: true
    }
  },
  {
    timestamps: true
  }
);

const Tarea: Model<ITarea> =
  mongoose.models.Tarea ||
  mongoose.model<ITarea>('Tarea', tareaSchema);

export default Tarea;
