import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function TechDashboard() {
  const navigate = useNavigate();
  const [tallerActivo, setTallerActivo] = useState(null);
  const [filtro, setFiltro] = useState('Todos');

  const [ordenes, setOrdenes] = useState([
    { id: 'ORD-101', cliente: 'Carlos Mendoza', equipo: 'Control PS5 DualSense', falla: 'Drift en Joystick Izquierdo', estado: 'Pendiente', presupuesto: 350 },
    { id: 'ORD-102', cliente: 'Ana Martínez', equipo: 'iPhone 13', falla: 'Batería degradada (15% salud)', estado: 'En Reparación', presupuesto: 720 },
    { id: 'ORD-103', cliente: 'Roberto Silva', equipo: 'Sony WH-1000XM4', falla: 'Audio desbalanceado por cerumen', estado: 'Listo para Entrega', presupuesto: 250 }
  ]);

  useEffect(() => {
    try {
      const sesion = sessionStorage.getItem('fixmind_session_user');
      if (sesion) {
        setTallerActivo(JSON.parse(sesion));
      }
    } catch {
      setTallerActivo(null);
    }
  }, []);

  const avanzarEstado = (id) => {
    setOrdenes((prev) =>
      prev.map((ord) => {
        if (ord.id !== id) return ord;
        const nuevo =
          ord.estado === 'Pendiente'
            ? 'En Reparación'
            : ord.estado === 'En Reparación'
            ? 'Listo para Entrega'
            : 'Entregado';
        return { ...ord, estado: nuevo };
      })
    );
  };

  const cerrarSesion = () => {
    sessionStorage.removeItem('fixmind_token');
    sessionStorage.removeItem('fixmind_session_user');
    localStorage.removeItem('fixmind_user');
    navigate('/');
  };

  const ordenesFiltradas =
    filtro === 'Todos' ? ordenes : ordenes.filter((o) => o.estado === filtro);

  const colorEstado = (estado) => {
    if (estado === 'Pendiente') return 'bg-amber-50 text-amber-700 border-amber-200';
    if (estado === 'En Reparación') return 'bg-blue-50 text-blue-700 border-blue-200';
    if (estado === 'Listo para Entrega') return 'bg-teal-50 text-teal-700 border-teal-200';
    return 'bg-emerald-50 text-emerald-700 border-emerald-200';
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-800">
      {/* ================= BARRA SUPERIOR RESPONSIVA ================= */}
      <header className="bg-white/95 backdrop-blur-md border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-2">
          {/* Logo y etiqueta en escritorio */}
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="flex items-center gap-2 text-lg sm:text-xl font-black text-slate-900 cursor-pointer shrink-0"
            >
              <div className="w-8 h-8 rounded-full bg-slate-900 flex items-center justify-center shrink-0">
                <svg width="18" height="18" viewBox="0 0 40 40" fill="none">
                  <rect x="13" y="13" width="14" height="14" rx="3.5" fill="#2dd4bf" />
                  <circle cx="20" cy="20" r="3" fill="#0f172a" />
                  <line x1="20" y1="4" x2="20" y2="13" stroke="#2dd4bf" strokeWidth="2.5" strokeLinecap="round" />
                  <line x1="20" y1="27" x2="20" y2="36" stroke="#2dd4bf" strokeWidth="2.5" strokeLinecap="round" />
                  <line x1="4" y1="20" x2="13" y2="20" stroke="#06b6d4" strokeWidth="2.5" strokeLinecap="round" />
                  <line x1="27" y1="20" x2="36" y2="20" stroke="#3b82f6" strokeWidth="2.5" strokeLinecap="round" />
                </svg>
              </div>
              <span className="whitespace-nowrap">FixMind</span>
            </button>

            <span className="hidden sm:inline-block text-xs font-semibold text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded-full whitespace-nowrap">
              Mesa Técnica
            </span>
          </div>

          {/* Nombre del taller (solo PC) + Botones compactos */}
          <div className="flex items-center gap-2 shrink-0">
            <span className="hidden md:inline-flex items-center gap-1.5 text-xs font-bold text-teal-800 bg-teal-50 border border-teal-200 px-3 py-1 rounded-full whitespace-nowrap max-w-[200px] truncate">
              <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
              {tallerActivo ? tallerActivo.nombre : 'Taller Verificado'}
            </span>

            <button
              type="button"
              onClick={() => navigate('/')}
              className="text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
            >
              Catálogo
            </button>

            <button
              type="button"
              onClick={cerrarSesion}
              className="text-xs font-bold text-rose-600 bg-rose-50 hover:bg-rose-100 border border-rose-200 px-3 py-1.5 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
            >
              Salir
            </button>
          </div>
        </div>

        {/* Sub-barra limpia exclusiva para celular */}
        <div className="md:hidden border-t border-slate-100 bg-slate-50 px-4 py-2 flex items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-slate-500 whitespace-nowrap">Mesa Técnica</span>
          <span className="inline-flex items-center gap-1.5 font-bold text-teal-800 bg-teal-50 border border-teal-200 px-2.5 py-0.5 rounded-full truncate">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
            <span className="truncate">{tallerActivo ? tallerActivo.nombre : 'Taller Verificado'}</span>
          </span>
        </div>
      </header>

      {/* ================= CONTENIDO PRINCIPAL ================= */}
      <main className="max-w-7xl mx-auto px-4 py-6 sm:py-8 w-full flex-grow">
        {/* Título y Filtros apilados en celular, en fila en escritorio */}
        <div className="flex flex-col lg:flex-row lg:justify-between lg:items-center gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">Mesa de Trabajo Técnica</h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Gestión de diagnósticos y órdenes de reparación asignadas.
            </p>
          </div>

          <div className="flex gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible">
            {['Todos', 'Pendiente', 'En Reparación', 'Listo para Entrega'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setFiltro(st)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  filtro === st
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'bg-white border border-slate-300 text-slate-600 hover:bg-slate-100'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        {/* Lista de Órdenes */}
        <div className="space-y-3">
          {ordenesFiltradas.length === 0 ? (
            <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center">
              <p className="text-sm font-bold text-slate-700">No hay órdenes en "{filtro}".</p>
            </div>
          ) : (
            ordenesFiltradas.map((ord) => {
              const esEntregado = ord.estado === 'Entregado';
              return (
                <div
                  key={ord.id}
                  className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:justify-between md:items-center gap-4"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between md:justify-start gap-2 mb-1.5 flex-wrap">
                      <span className="text-xs font-mono font-bold text-teal-700 bg-teal-50 border border-teal-200 px-2 py-0.5 rounded-md">
                        {ord.id}
                      </span>
                      <span
                        className={`md:hidden text-[11px] font-bold px-2.5 py-0.5 rounded-full border whitespace-nowrap ${colorEstado(ord.estado)}`}
                      >
                        {ord.estado}
                      </span>
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-baseline gap-0.5 sm:gap-2 mb-1">
                      <h4 className="font-bold text-base text-slate-900">{ord.equipo}</h4>
                      <span className="text-xs text-slate-400">({ord.cliente})</span>
                    </div>

                    <p className="text-xs sm:text-sm text-slate-500 mb-2.5">{ord.falla}</p>

                    <span className="inline-block text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-100 px-2.5 py-1 rounded-lg">
                      Presupuesto: ${ord.presupuesto} MXN
                    </span>
                  </div>

                  <div className="flex items-center justify-between md:justify-end gap-3 pt-3 border-t border-slate-100 md:pt-0 md:border-t-0 shrink-0">
                    <span
                      className={`hidden md:inline-block text-xs font-bold px-3 py-1 rounded-full border whitespace-nowrap ${colorEstado(ord.estado)}`}
                    >
                      {ord.estado}
                    </span>

                    <button
                      type="button"
                      disabled={esEntregado}
                      onClick={() => avanzarEstado(ord.id)}
                      className={`w-full md:w-auto font-bold text-xs px-4 py-2.5 rounded-xl transition-colors whitespace-nowrap ${
                        esEntregado
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 cursor-default'
                          : 'bg-teal-600 hover:bg-teal-700 text-white shadow-sm cursor-pointer'
                      }`}
                    >
                      {esEntregado ? 'Entregado ✓' : 'Avanzar Estado →'}
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </main>
    </div>
  );
}