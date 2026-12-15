
'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const router = useRouter();

  const [mostrarPassword, setMostrarPassword] = useState(false);
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [recordarme, setRecordarme] = useState(false);
  const [mensaje, setMensaje] = useState('');
  const [cargando, setCargando] = useState(false);

  const manejarInicioSesion = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();
    setMensaje('');

    try {
      setCargando(true);

      const respuesta = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/auth/login`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            correo,
            password
          })
        }
      );

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(
          datos.mensaje || 'No se pudo iniciar sesión.'
        );
      }

      // Guardar la sesión según la opción elegida
      const almacenamiento = recordarme
        ? localStorage
        : sessionStorage;

      almacenamiento.setItem('token', datos.token);
      almacenamiento.setItem(
        'usuario',
        JSON.stringify(datos.usuario)
      );

      // Limpiar una sesión anterior del otro almacenamiento
      const otroAlmacenamiento = recordarme
        ? sessionStorage
        : localStorage;

      otroAlmacenamiento.removeItem('token');
      otroAlmacenamiento.removeItem('usuario');

      router.push('/dashboard');

    } catch (error) {
      setMensaje(
        error instanceof Error
          ? error.message
          : 'No se pudo conectar con el servidor.'
      );
    } finally {
      setCargando(false);
    }
  };

  return (
    <main className="auth-container">
      <div className="auth-card">
        <div className="auth-icon">✦</div>

        <h1>Bienvenido de nuevo</h1>
        <p className="auth-subtitle">
          Inicia sesión para continuar en TaskFlow.
        </p>

        <form
          className="auth-form"
          onSubmit={manejarInicioSesion}
        >
          <div className="form-group">
            <label htmlFor="correo">Correo electrónico</label>
            <input
              id="correo"
              type="email"
              placeholder="Ingresa tu correo electrónico"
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
                placeholder="Ingresa tu contraseña"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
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

          <div className="form-options">
            <label className="remember-option">
              <input
                type="checkbox"
                checked={recordarme}
                onChange={(e) => setRecordarme(e.target.checked)}
              />
              Recuérdame
            </label>
          </div>

          {mensaje && (
            <p
              role="alert"
              style={{
                color: '#d64545',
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
            {cargando ? 'INICIANDO SESIÓN...' : 'INICIAR SESIÓN'}
          </button>
        </form>

        <p className="auth-footer">
          ¿No tienes una cuenta?{' '}
          <Link href="/registro">Crear una cuenta</Link>
        </p>
      </div>

      <p className="bottom-text">
        © 2026 TaskFlow. Organiza tu día, alcanza tus objetivos.
      </p>
    </main>
  );
}
