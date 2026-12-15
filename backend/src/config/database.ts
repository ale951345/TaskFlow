
import mongoose from 'mongoose';

export const conectarBaseDatos = async (): Promise<void> => {
  try {
    const URI = process.env.MONGODB_URI;

    if (!URI) {
      throw new Error('No se encontró la variable MONGODB_URI.');
    }

    await mongoose.connect(URI);

    console.log('MongoDB conectado correctamente a TaskFlow.');
  } catch (error) {
    console.error('Error al conectar con MongoDB:', error);
    throw error;
  }
};
