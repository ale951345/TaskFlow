
'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

interface Tarea {
  _id: string;
  titulo: string;
  descripcion: string;
  estado: 'pendiente' | 'completada';
}

interface Usuario {
  nombre: string;
  correo: string;
}

type Modal =
  | { tipo: 'crear' }
  | { tipo: 'editar'; tarea: Tarea }
  | { tipo: 'eliminar'; tarea: Tarea }
  | null;

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export default function DashboardPage() {
  const router = useRouter();

  const [tareas, setTareas] = useState<Tarea[]>([]);
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [modal, setModal] = useState<Modal>(null);

  const [titulo, setTitulo] = useState('');
  const [descripcion, setDescripcion] = useState('');

  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');
  
useEffect(() => {
  if (!mensaje) return;

  const temporizador = window.setTimeout(() => {
    setMensaje('');
  }, 3000);

  return () => window.clearTimeout(temporizador);
}, [mensaje]);

  const obtenerToken = () => {
    return (
      localStorage.getItem('token') ||
      sessionStorage.getItem('token')
    );
  };

  const cerrarSesion = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('usuario');
    router.push('/');
  };

  const cargarTareas = useCallback(async () => {
    const token = obtenerToken();

    if (!token) {
      router.push('/');
      return;
    }

    try {
      setCargando(true);
      setError('');

      const respuesta = await fetch(`${API_URL}/tareas`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const datos = await respuesta.json();

      if (respuesta.status === 401) {
        cerrarSesion();
        return;
      }

      if (!respuesta.ok) {
        throw new Error(datos.mensaje || 'No se pudieron cargar las tareas.');
      }

      setTareas(Array.isArray(datos) ? datos : []);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'No se pudo conectar con el servidor.'
      );
    } finally {
      setCargando(false);
    }
  }, [router]);

  useEffect(() => {
    const usuarioGuardado =
      localStorage.getItem('usuario') ||
      sessionStorage.getItem('usuario');

    if (usuarioGuardado) {
      try {
        setUsuario(JSON.parse(usuarioGuardado));
      } catch {
        cerrarSesion();
        return;
      }
    }

    cargarTareas();
  }, [cargarTareas]);

  const abrirCrear = () => {
    setTitulo('');
    setDescripcion('');
    setMensaje('');
    setError('');
    setModal({ tipo: 'crear' });
  };

  const abrirEditar = (tarea: Tarea) => {
    setTitulo(tarea.titulo);
    setDescripcion(tarea.descripcion || '');
    setMensaje('');
    setError('');
    setModal({ tipo: 'editar', tarea });
  };

  const cerrarModal = () => {
    if (guardando) return;

    setModal(null);
    setTitulo('');
    setDescripcion('');
    setError('');
  };

  const guardarTarea = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const token = obtenerToken();

    if (!token || !modal || modal.tipo === 'eliminar') return;

    try {
      setGuardando(true);
      setError('');

      const esEdicion = modal.tipo === 'editar';

      const respuesta = await fetch(
        esEdicion
          ? `${API_URL}/tareas/${modal.tarea._id}`
          : `${API_URL}/tareas`,
        {
          method: esEdicion ? 'PUT' : 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            titulo: titulo.trim(),
            descripcion: descripcion.trim(),
          }),
        }
      );

      const datos = await respuesta.json();

      if (respuesta.status === 401) {
        cerrarSesion();
        return;
      }

      if (!respuesta.ok) {
        throw new Error(datos.mensaje || 'No se pudo guardar la tarea.');
      }

      setModal(null);
      setTitulo('');
      setDescripcion('');
      setMensaje(
        esEdicion
          ? '¡Tu tarea se actualizó correctamente!'
          : '¡Tu nueva tarea se agregó correctamente!'
      );

      await cargarTareas();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'Ocurrió un error al guardar la tarea.'
      );
    } finally {
      setGuardando(false);
    }
  };

  const cambiarEstado = async (tarea: Tarea) => {
    const token = obtenerToken();

    if (!token) {
      cerrarSesion();
      return;
    }

    try {
      setError('');

      const respuesta = await fetch(`${API_URL}/tareas/${tarea._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          estado:
            tarea.estado === 'completada'
              ? 'pendiente'
              : 'completada',
        }),
      });

      const datos = await respuesta.json();

      if (respuesta.status === 401) {
        cerrarSesion();
        return;
      }

      if (!respuesta.ok) {
        throw new Error(datos.mensaje || 'No se pudo actualizar el estado.');
      }

      await cargarTareas();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'No se pudo actualizar la tarea.'
      );
    }
  };

  const eliminarTarea = async () => {
    const token = obtenerToken();

    if (!token || !modal || modal.tipo !== 'eliminar') return;

    try {
      setGuardando(true);
      setError('');

      const respuesta = await fetch(
        `${API_URL}/tareas/${modal.tarea._id}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const datos = await respuesta.json();

      if (respuesta.status === 401) {
        cerrarSesion();
        return;
      }

      if (!respuesta.ok) {
        throw new Error(datos.mensaje || 'No se pudo eliminar la tarea.');
      }

      setModal(null);
      setMensaje('La tarea se eliminó correctamente.');
      await cargarTareas();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'Ocurrió un error al eliminar la tarea.'
      );
    } finally {
      setGuardando(false);
    }
  };

  const pendientes = tareas.filter(
    (tarea) => tarea.estado === 'pendiente'
  ).length;

  const completadas = tareas.filter(
    (tarea) => tarea.estado === 'completada'
  ).length;

  return (
    <main className="dashboard-container">
      <header className="dashboard-header">
        <div>
          <h1>
            ¡Hola{usuario?.nombre ? `, ${usuario.nombre}` : ''}! ✨
          </h1>
          <p>Organiza tus actividades y haz que cada día cuente.</p>
        </div>

        <button className="logout-button" onClick={cerrarSesion}>
          Cerrar sesión
        </button>
      </header>

      <section className="dashboard-welcome">
        <div>
          <span className="welcome-label">TU ESPACIO PERSONAL</span>
          <h2>Un paso a la vez, ¡tú puedes! 💜</h2>
          <p>
            Mantén tus pendientes organizados y celebra cada logro.
          </p>
        </div>
        <span className="welcome-decoration">✿</span>
      </section>

      <section className="stats-grid">
        <article className="stat-card">
          <span className="stat-icon">📝</span>
          <p>Total de tareas</p>
          <strong>{tareas.length}</strong>
        </article>

        <article className="stat-card pending">
          <span className="stat-icon">⏳</span>
          <p>Pendientes</p>
          <strong>{pendientes}</strong>
        </article>

        <article className="stat-card completed">
          <span className="stat-icon">🌷</span>
          <p>Completadas</p>
          <strong>{completadas}</strong>
        </article>
      </section>

      <section className="tasks-section">
        <div className="tasks-heading">
          <div>
            <h2>Mis tareas</h2>
            <p>Todo lo que tienes por hacer, en un solo lugar.</p>
          </div>

          <button className="new-task-button" onClick={abrirCrear}>
            + Nueva tarea
          </button>
        </div>

        {mensaje && (
          <p className="tf-success-message" role="status">
            ✨ {mensaje}
          </p>
        )}

        {error && !modal && (
          <p className="tf-error-message" role="alert">
            {error}
          </p>
        )}

        {cargando ? (
          <div className="empty-tasks">
            <span>🌸</span>
            <h3>Cargando tus tareas...</h3>
          </div>
        ) : tareas.length === 0 ? (
          <div className="empty-tasks">
            <span>🌸</span>
            <h3>Aún no tienes tareas</h3>
            <p>
              ¡Este es el momento perfecto para agregar tu primera tarea!
            </p>
          </div>
        ) : (
          <div className="tf-task-list">
            {tareas.map((tarea) => (
              <article className="tf-task-card" key={tarea._id}>
                <div className="tf-task-main">
                  <button
                    type="button"
                    className={`tf-task-check ${
                      tarea.estado === 'completada' ? 'is-completed' : ''
                    }`}
                    onClick={() => cambiarEstado(tarea)}
                    aria-label={
                      tarea.estado === 'completada'
                        ? 'Marcar como pendiente'
                        : 'Marcar como completada'
                    }
                    title={
                      tarea.estado === 'completada'
                        ? 'Marcar como pendiente'
                        : 'Marcar como completada'
                    }
                  >
                    {tarea.estado === 'completada' ? '✓' : ''}
                  </button>

                  <div className="tf-task-content">
                    <h3
                      className={
                        tarea.estado === 'completada'
                          ? 'tf-task-title is-completed'
                          : 'tf-task-title'
                      }
                    >
                      {tarea.titulo}
                    </h3>

                    {tarea.descripcion && (
                      <p>{tarea.descripcion}</p>
                    )}

                    <span
                      className={`tf-task-status ${
                        tarea.estado === 'completada'
                          ? 'is-completed'
                          : ''
                      }`}
                    >
                      {tarea.estado === 'completada'
                        ? 'Completada'
                        : 'Pendiente'}
                    </span>
                  </div>
                </div>

                <div className="tf-task-actions">
                  <button
                    type="button"
                    className="tf-edit-button"
                    onClick={() => abrirEditar(tarea)}
                  >
                    ✎ Editar
                  </button>

                  <button
                    type="button"
                    className="tf-delete-button"
                    onClick={() => {
                      setError('');
                      setModal({ tipo: 'eliminar', tarea });
                    }}
                  >
                    ♡ Eliminar
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <footer className="dashboard-footer">
        Hecho con cariño para organizar tus días. ✨
      </footer>

      {modal && (
        <div
          className="tf-modal-overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) cerrarModal();
          }}
        >
          <section
            className="tf-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="tf-modal-title"
          >
            <button
              type="button"
              className="tf-modal-close"
              onClick={cerrarModal}
              disabled={guardando}
              aria-label="Cerrar ventana"
            >
              ×
            </button>

            {modal.tipo === 'eliminar' ? (
              <>
                <div className="tf-modal-icon tf-delete-icon">♡</div>
                <h2 id="tf-modal-title">¿Eliminar esta tarea?</h2>
                <p className="tf-modal-description">
                  Estás a punto de eliminar{' '}
                  <strong>“{modal.tarea.titulo}”</strong>. Esta acción no se
                  puede deshacer.
                </p>

                {error && (
                  <p className="tf-error-message" role="alert">
                    {error}
                  </p>
                )}

                <div className="tf-modal-actions">
                  <button
                    type="button"
                    className="tf-cancel-button"
                    onClick={cerrarModal}
                    disabled={guardando}
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    className="tf-confirm-delete-button"
                    onClick={eliminarTarea}
                    disabled={guardando}
                  >
                    {guardando ? 'Eliminando...' : 'Sí, eliminar'}
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="tf-modal-icon">✿</div>
                <h2 id="tf-modal-title">
                  {modal.tipo === 'crear'
                    ? 'Una nueva tarea'
                    : 'Editar tarea'}
                </h2>
                <p className="tf-modal-description">
                  {modal.tipo === 'crear'
                    ? 'Anota eso que quieres lograr. ¡Tú puedes!'
                    : 'Haz los cambios que necesites en tu tarea.'}
                </p>

                <form className="tf-modal-form" onSubmit={guardarTarea}>
                  <label htmlFor="tf-titulo">Título de la tarea</label>
                  <input
                    id="tf-titulo"
                    type="text"
                    placeholder="Ej. Terminar mi proyecto"
                    value={titulo}
                    onChange={(e) => setTitulo(e.target.value)}
                    maxLength={100}
                    required
                    autoFocus
                  />

                  <label htmlFor="tf-descripcion">
                    Descripción <span>(opcional)</span>
                  </label>
                  <textarea
                    id="tf-descripcion"
                    placeholder="Agrega algunos detalles..."
                    value={descripcion}
                    onChange={(e) => setDescripcion(e.target.value)}
                    rows={4}
                    maxLength={500}
                  />

                  {error && (
                    <p className="tf-error-message" role="alert">
                      {error}
                    </p>
                  )}

                  <div className="tf-modal-actions">
                    <button
                      type="button"
                      className="tf-cancel-button"
                      onClick={cerrarModal}
                      disabled={guardando}
                    >
                      Cancelar
                    </button>

                    <button
                      type="submit"
                      className="tf-save-button"
                      disabled={guardando}
                    >
                      {guardando
                        ? 'Guardando...'
                        : modal.tipo === 'crear'
                          ? 'Crear tarea ✨'
                          : 'Guardar cambios'}
                    </button>
                  </div>
                </form>
              </>
            )}
          </section>
        </div>
      )}
    </main>
  );
}
