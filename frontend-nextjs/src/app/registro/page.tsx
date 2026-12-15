
'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function RegistroPage() {
  const router = useRouter();

  const [mostrarPassword, setMostrarPassword] = useState(false);
  const [mostrarConfirmacion, setMostrarConfirmacion] = useState(false);
  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [confirmarPassword, setConfirmarPassword] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [tipoMensaje, setTipoMensaje] = useState<'error' | 'exito' | ''>('');
  const [cargando, setCargando] = useState(false);

  const manejarRegistro = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setMensaje('');
    setTipoMensaje('');

    if (password !== confirmarPassword) {
      setMensaje('Las contraseñas no coinciden.');
      setTipoMensaje('error');
      return;
    }

    if (password.length < 6) {
      setMensaje('La contraseña debe tener al menos 6 caracteres.');
      setTipoMensaje('error');
      return;
    }

    try {
      setCargando(true);

      const respuesta = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/auth/registro`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            nombre,
            correo,
            password
          })
        }
      );

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(datos.mensaje || 'No se pudo crear la cuenta.');
      }

      setMensaje('¡Tu cuenta se creó correctamente! Redirigiendo al inicio de sesión...');
      setTipoMensaje('exito');

      window.setTimeout(() => {
        router.push('/');
      }, 1800);

    } catch (error) {
      setMensaje(
        error instanceof Error
          ? error.message
          : 'No se pudo conectar con el servidor.'
      );
      setTipoMensaje('error');
    } finally {
      setCargando(false);
    }
  };

  return (
    <main className="auth-container">
      <div className="auth-card">
        <div className="auth-icon">✿</div>

        <h1>¡Únete a TaskFlow!</h1>
        <p className="auth-subtitle">
          Crea tu cuenta y empieza a organizar tus días.
        </p>

        <form className="auth-form" onSubmit={manejarRegistro}>
          <div className="form-group">
            <label htmlFor="nombre">Nombre completo</label>
            <input
              id="nombre"
              type="text"
              placeholder="Escribe tu nombre"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="correo">Correo electrónico</label>
            <input
              id="correo"
              type="email"
              placeholder="Tu correo electrónico"
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Contraseña</label>
            <div className="password-field">
              <input
                id="password"
                type={mostrarPassword ? 'text' : 'password'}
                placeholder="Crea una contraseña"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
              />
              <button
                type="button"
                className="show-password"
                onClick={() => setMostrarPassword(!mostrarPassword)}
              >
                {mostrarPassword ? 'Ocultar' : 'Mostrar'}
              </button>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="confirmarPassword">Confirmar contraseña</label>
            <div className="password-field">
              <input
                id="confirmarPassword"
                type={mostrarConfirmacion ? 'text' : 'password'}
                placeholder="Repite tu contraseña"
                value={confirmarPassword}
                onChange={(e) => setConfirmarPassword(e.target.value)}
                required
                minLength={6}
              />
              <button
                type="button"
                className="show-password"
                onClick={() =>
                  setMostrarConfirmacion(!mostrarConfirmacion)
                }
              >
                {mostrarConfirmacion ? 'Ocultar' : 'Mostrar'}
              </button>
            </div>
          </div>

          {mensaje && (
            <p
              role="alert"
              style={{
                color: tipoMensaje === 'error' ? '#d64545' : '#258653',
                textAlign: 'center',
                fontSize: '14px'
              }}
            >
              {mensaje}
            </p>
          )}

          <button
            type="submit"
            className="auth-button"
            disabled={cargando}
          >
            {cargando ? 'CREANDO CUENTA...' : 'CREAR MI CUENTA'}
          </button>
        </form>

        <p className="auth-footer">
          ¿Ya tienes una cuenta?{' '}
          <Link href="/">Inicia sesión</Link>
        </p>
      </div>

      <p className="bottom-text">
        © 2026 TaskFlow. Pequeños pasos, grandes logros. ✨
      </p>
    </main>
  );
}
