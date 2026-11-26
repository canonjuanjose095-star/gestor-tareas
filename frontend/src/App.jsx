import { useEffect, useState } from 'react';

export default function App() {
  const [tareas, setTareas] = useState([]);
  const [titulo, setTitulo] = useState('');
  const [estado, setEstado] = useState('Cargando tareas...');
  const [guardando, setGuardando] = useState(false);
  const cargando = estado === 'Cargando tareas...';

  useEffect(() => {
    fetch('/api/tareas')
      .then((respuesta) => {
        if (!respuesta.ok) throw new Error('No se pudo cargar la lista.');
        return respuesta.json();
      })
      .then((datos) => { setTareas(datos); setEstado(''); })
      .catch(() => setEstado('No se pudo cargar la lista.'));
  }, []);

  async function agregar(evento) {
    evento.preventDefault();
    const limpio = titulo.trim();
    if (!limpio || guardando || cargando) return;
    setGuardando(true);
    setEstado('');
    try {
      const respuesta = await fetch('/api/tareas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ titulo: limpio }),
      });
      if (!respuesta.ok) {
        const error = await respuesta.json().catch(() => ({}));
        throw new Error(error.detail || 'No se pudo guardar la tarea.');
      }
      const nueva = await respuesta.json();
      setTareas((actuales) => [...actuales, nueva]);
      setTitulo('');
      setEstado('Tarea agregada correctamente.');
    } catch (error) {
      setEstado(error.message || 'No se pudo guardar la tarea.');
    } finally {
      setGuardando(false);
    }
  }

  return (
    <main className="page-shell">
      <header className="topbar"><span className="brand-mark">✓</span><span>GESTOR PERSONAL</span><span className="topbar-dot" /></header>
      <section className="hero">
        <p className="eyebrow">UN PASO A LA VEZ</p>
        <h1>Haz espacio<br />para lo importante.</h1>
        <p className="intro">Anota lo que tienes pendiente. Tu lista estará aquí cuando vuelvas.</p>
      </section>
      <section className="task-card" aria-labelledby="task-heading">
        <div className="card-heading">
          <div><p className="eyebrow">TU LISTA</p><h2 id="task-heading">Mis tareas</h2></div>
          <span className="count-pill">{tareas.length} {tareas.length === 1 ? 'tarea' : 'tareas'}</span>
        </div>
        <form className="task-form" onSubmit={agregar}>
          <label className="sr-only" htmlFor="titulo">Nueva tarea</label>
          <input id="titulo" value={titulo} required maxLength={80} placeholder="¿Qué necesitas hacer?" disabled={guardando || cargando} onChange={(e) => setTitulo(e.target.value)} />
          <button disabled={cargando || guardando || !titulo.trim()}><span>+</span> Agregar</button>
        </form>
        {estado && <p className={`status ${estado.includes('No se pudo') || estado.includes('Escribe') ? 'status-error' : ''}`} role="status">{estado}</p>}
        {tareas.length > 0 ? <ul className="task-list">{tareas.map((tarea) => <li key={tarea.id}><span className="task-check">✓</span><span>{tarea.titulo}</span></li>)}</ul> : !cargando && !estado.includes('No se pudo') && <div className="empty-state"><span className="empty-icon">✳</span><p>Tu lista está despejada.</p><span>Agrega una tarea para empezar.</span></div>}
      </section>
      <footer>Guardado en tu base de datos local <span>·</span> siempre a mano</footer>
    </main>
  );
}
