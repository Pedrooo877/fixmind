import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:8000').replace(/\/+$/, '');

// Mismo catálogo base de Home.jsx para mantener sincronía total
const CATALOGO_BASE = [
  {
    id: 'FIX-101',
    titulo: 'Drift en Joystick Analógico',
    categoria: 'controles',
    badge: 'Mando / Control',
    desc: 'Desviación involuntaria del cursor o personaje ocasionada por desgaste o suciedad en las pistas resistivas del potenciómetro.',
    dificultad: 'Media',
    tiempoRep: '45 mins',
    voltaje: '3.3V',
    herramientas: 'Soldador, Estaño, Malla desoldadora, Destornillador Torx T8/T6',
    colorIcon: 'bg-teal-100 text-teal-700',
    pdfNombre: 'Guia_Reparacion_Drift_Joystick.pdf',
    pdfUrl: '',
    videoUrl: 'https://www.youtube.com/results?search_query=reparar+drift+joystick+xbox'
  },
  {
    id: 'FIX-102',
    titulo: 'Control No Enciende / Sin Corriente',
    categoria: 'controles',
    badge: 'Mando / Control',
    desc: 'Falla total de alimentación originada por sulfatación en las terminales de batería o diodo de protección en corto.',
    dificultad: 'Baja',
    tiempoRep: '20 mins',
    voltaje: '3.0V - 5.0V',
    herramientas: 'Multímetro, Alcohol Isopropílico, Cepillo antiestático',
    colorIcon: 'bg-amber-100 text-amber-700',
    pdfNombre: 'Diagnostico_Alimentacion_Controles.pdf',
    pdfUrl: '',
    videoUrl: 'https://www.youtube.com/results?search_query=control+no+enciende+reparacion'
  },
  {
    id: 'FIX-201',
    titulo: 'Pantalla Rota / Display Sin Imagen',
    categoria: 'celulares',
    badge: 'Smartphone',
    desc: 'Panel AMOLED/OLED fracturado con líneas verticales o pantalla en negro tras impacto mecánico. Requiere reemplazo del módulo completo.',
    dificultad: 'Alta',
    tiempoRep: '60 mins',
    voltaje: '3.7V - 4.2V',
    herramientas: 'Plancha térmica / Pistola de calor, Ventosa, Pegamento B7000/T7000, Púas plásticas',
    colorIcon: 'bg-blue-100 text-blue-700',
    pdfNombre: 'Manual_Reemplazo_Display_OLED.pdf',
    pdfUrl: '',
    videoUrl: 'https://www.youtube.com/results?search_query=cambio+de+pantalla+celular'
  },
  {
    id: 'FIX-202',
    titulo: 'Puerto de Carga Tipo-C Dañado',
    categoria: 'celulares',
    badge: 'Smartphone',
    desc: 'Pines de carga doblados, sucios o desoldados de la placa secundaria; no reconoce transferencia de datos ni carga rápida.',
    dificultad: 'Media',
    tiempoRep: '35 mins',
    voltaje: '5V / 9V / 12V',
    herramientas: 'Microscopio / Lupa, Estación de soldar, Flux, Alcohol isopropílico',
    colorIcon: 'bg-yellow-100 text-yellow-700',
    pdfNombre: 'Subplaca_Puerto_Carga_USB_C.pdf',
    pdfUrl: '',
    videoUrl: 'https://www.youtube.com/results?search_query=reparar+centro+de+carga+tipo+c'
  },
  {
    id: 'FIX-301',
    titulo: 'Pérdida de Audio en Auricular Izquierdo',
    categoria: 'audifonos',
    badge: 'Audio / Diadema',
    desc: 'Cable cortado internamente por fatiga en la entrada jack 3.5mm o desoldadura en el driver dinámico de la bocina.',
    dificultad: 'Baja',
    tiempoRep: '25 mins',
    voltaje: '1.2V - 2.5V',
    herramientas: 'Cautín, Termofit, Tijeras de precisión, Multímetro (continuidad)',
    colorIcon: 'bg-purple-100 text-purple-700',
    pdfNombre: 'Continuidad_Drivers_Auriculares.pdf',
    pdfUrl: '',
    videoUrl: 'https://www.youtube.com/results?search_query=reparar+audifonos+un+lado+no+se+escucha'
  },
  {
    id: 'FIX-302',
    titulo: 'Batería Degradada en Audífonos Bluetooth',
    categoria: 'audifonos',
    badge: 'Audio / TWS',
    desc: 'Descarga acelerada en menos de 15 minutos debido al agotamiento de ciclos de la microbatería de botón de litio.',
    dificultad: 'Alta',
    tiempoRep: '50 mins',
    voltaje: '3.7V',
    herramientas: 'Punta fina de soldador, Pinzas curvas ESD, Microbatería de reemplazo',
    colorIcon: 'bg-rose-100 text-rose-700',
    pdfNombre: 'Reemplazo_Microbaterias_TWS.pdf',
    pdfUrl: '',
    videoUrl: 'https://www.youtube.com/results?search_query=cambiar+bateria+audifonos+bluetooth'
  }
];

const colorPorItem = (item) => {
  const id = String(item.id || '');
  const cat = (item.categoria || '').toLowerCase();
  if (id.includes('102')) return 'bg-amber-100 text-amber-700';
  if (cat === 'controles') return 'bg-teal-100 text-teal-700';
  if (id.includes('202')) return 'bg-yellow-100 text-yellow-700';
  if (cat === 'celulares') return 'bg-blue-100 text-blue-700';
  if (id.includes('302')) return 'bg-rose-100 text-rose-700';
  if (cat === 'audifonos') return 'bg-purple-100 text-purple-700';
  return 'bg-teal-100 text-teal-700';
};

// ================= MISMOS ICONOS SVG NATIVOS DE HOME.JSX =================
const renderIconoSVG = (item) => {
  const id = String(item.id || '');
  const cat = (item.categoria || '').toLowerCase();

  if (id.includes('101') || (cat === 'controles' && !id.includes('102'))) {
    return (
      <svg className="w-6 h-6 text-teal-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 11h4m-2-2v4M15 11h.01M18 9h.01M4.5 15.5l1.5-6A3 3 0 019 7h6a3 3 0 013 2.5l1.5 6A2.5 2.5 0 0117 18a2.5 2.5 0 01-2.4-1.8L14 14H10l-.6 2.2A2.5 2.5 0 017 18a2.5 2.5 0 01-2.5-2.5z" />
      </svg>
    );
  }
  if (id.includes('102')) {
    return (
      <svg className="w-6 h-6 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <rect x="2" y="7" width="16" height="10" rx="2" strokeWidth="2" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M22 11v2M6 11h4" />
      </svg>
    );
  }
  if (id.includes('201') || (cat === 'celulares' && !id.includes('202'))) {
    return (
      <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <rect x="5" y="2" width="14" height="20" rx="3" strokeWidth="2" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5h2M12 18h.01" />
      </svg>
    );
  }
  if (id.includes('202')) {
    return (
      <svg className="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
      </svg>
    );
  }
  if (id.includes('301') || (cat === 'audifonos' && !id.includes('302'))) {
    return (
      <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 14v3a4 4 0 004 4h1a2 2 0 002-2v-3a2 2 0 00-2-2H4a1 1 0 00-1 1zm18 0v3a4 4 0 01-4 4h-1a2 2 0 01-2-2v-3a2 2 0 012-2h3a1 1 0 011 1zM3 14V9a9 9 0 0118 0v5" />
      </svg>
    );
  }
  return (
    <svg className="w-6 h-6 text-rose-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2z" />
    </svg>
  );
};

const normalizarRegistro = (row) => {
  const cat = (row.categoria || 'controles').toLowerCase();
  const item = {
    id: String(row.id),
    titulo: row.titulo || '',
    categoria: cat,
    badge:
      row.badge ||
      (cat === 'celulares' ? 'Smartphone' : cat === 'audifonos' ? 'Audio / Diadema' : 'Mando / Control'),
    desc: row.descripcion ?? row.desc ?? '',
    dificultad: row.dificultad || 'Media',
    tiempoRep: row.tiempo_rep ?? row.tiempoRep ?? '30 mins',
    voltaje: row.voltaje || '3.3V',
    herramientas: row.herramientas || '',
    pdfNombre: row.pdf_nombre ?? row.pdfNombre ?? '',
    pdfUrl: row.pdf_url ?? row.pdfUrl ?? '',
    videoUrl: row.video_url ?? row.videoUrl ?? ''
  };
  return { ...item, colorIcon: colorPorItem(item) };
};

const FORM_VACIO = {
  id: '',
  titulo: '',
  categoria: 'controles',
  badge: 'Mando / Control',
  desc: '',
  dificultad: 'Media',
  tiempoRep: '30 mins',
  voltaje: '3.3V',
  herramientas: '',
  pdfNombre: '',
  pdfUrl: '',
  videoUrl: ''
};

export default function AdminDashboard() {
  const navigate = useNavigate();

  const [adminActivo, setAdminActivo] = useState(null);
  const [token, setToken] = useState('');
  const [seccion, setSeccion] = useState('catalogo');
  const [menuMovilAbierto, setMenuMovilAbierto] = useState(false);

  // Catálogo
  const [fallas, setFallas] = useState(CATALOGO_BASE);
  const [busquedaFalla, setBusquedaFalla] = useState('');
  const [filtroCat, setFiltroCat] = useState('all');
  const [cargandoFallas, setCargandoFallas] = useState(true);

  // Modal Crear / Editar Falla
  const [modalFallaAbierto, setModalFallaAbierto] = useState(false);
  const [modoEdicion, setModoEdicion] = useState(false);
  const [formFalla, setFormFalla] = useState(FORM_VACIO);
  const [guardandoFalla, setGuardandoFalla] = useState(false);
  const [subiendoPdf, setSubiendoPdf] = useState(false);

  // Red de Talleres y Usuarios
  const [usuarios, setUsuarios] = useState([]);
  const [cargandoUsuarios, setCargandoUsuarios] = useState(true);
  const [busquedaUsuario, setBusquedaUsuario] = useState('');
  const [filtroRol, setFiltroRol] = useState('tech');

  // Toast
  const [toast, setToast] = useState(null);
  const mostrarToast = (mensaje, tipo = 'ok') => {
    setToast({ mensaje, tipo });
    setTimeout(() => {
      setToast((actual) => (actual?.mensaje === mensaje ? null : actual));
    }, 3800);
  };

  // ================= CARGA DE SESIÓN Y DATOS =================
  useEffect(() => {
    const tk = sessionStorage.getItem('fixmind_token') || '';
    const sesionStr = sessionStorage.getItem('fixmind_session_user');
    setToken(tk);

    if (sesionStr) {
      try {
        setAdminActivo(JSON.parse(sesionStr));
      } catch {
        setAdminActivo(null);
      }
    }

    cargarCatalogo();
    cargarUsuarios();
  }, []);

  const cargarCatalogo = async () => {
    setCargandoFallas(true);
    try {
      const res = await axios.get(`${API_URL}/api/diagnosticos`, { timeout: 25000 });
      const listaApi = Array.isArray(res.data) ? res.data : [];

      // Si Supabase ya tiene filas reales (con descripcion/pdf_url/creado_en), las mezclamos sobre el catálogo base
      const mapa = new Map();
      CATALOGO_BASE.forEach((base) => mapa.set(base.id, base));

      const tieneDatosReales = listaApi.some((r) => r.creado_en || r.pdf_url || r.herramientas);
      if (tieneDatosReales) {
        listaApi.forEach((row) => {
          const norm = normalizarRegistro(row);
          mapa.set(norm.id, norm);
        });
      }

      setFallas(Array.from(mapa.values()));
    } catch {
      setFallas(CATALOGO_BASE);
    } finally {
      setCargandoFallas(false);
    }
  };

  const cargarUsuarios = async () => {
    setCargandoUsuarios(true);
    try {
      const res = await axios.get(`${API_URL}/usuarios`, { timeout: 25000 });
      setUsuarios(res.data?.datos || []);
    } catch {
      setUsuarios([]);
    } finally {
      setCargandoUsuarios(false);
    }
  };

  const headersAdmin = () => ({
    Authorization: `Bearer ${token || sessionStorage.getItem('fixmind_token') || ''}`
  });

  // ================= ACCIONES DEL CATÁLOGO (CREAR, EDITAR, SUBIR PDF, ELIMINAR) =================
  const abrirNuevoRegistro = () => {
    setModoEdicion(false);
    setFormFalla({
      ...FORM_VACIO,
      id: `FIX-${Math.floor(400 + Math.random() * 500)}`
    });
    setModalFallaAbierto(true);
  };

  const abrirEditarFalla = (item) => {
    setModoEdicion(true);
    setFormFalla({
      id: item.id,
      titulo: item.titulo || '',
      categoria: item.categoria || 'controles',
      badge: item.badge || 'Equipo',
      desc: item.desc || '',
      dificultad: item.dificultad || 'Media',
      tiempoRep: item.tiempoRep || '30 mins',
      voltaje: item.voltaje || '3.3V',
      herramientas: item.herramientas || '',
      pdfNombre: item.pdfNombre || '',
      pdfUrl: item.pdfUrl || '',
      videoUrl: item.videoUrl || ''
    });
    setModalFallaAbierto(true);
  };

  const manejarSubidaPdf = (e) => {
    const archivo = e.target.files?.[0];
    if (!archivo) return;

    if (archivo.type !== 'application/pdf' && !archivo.name.toLowerCase().endsWith('.pdf')) {
      mostrarToast('Solo se permiten archivos en formato PDF.', 'error');
      return;
    }

    if (archivo.size > 10 * 1024 * 1024) {
      mostrarToast('El PDF supera el límite de 10 MB.', 'error');
      return;
    }

    setSubiendoPdf(true);
    const lector = new FileReader();
    lector.onload = async () => {
      try {
        const res = await axios.post(
          `${API_URL}/admin/subir-pdf`,
          {
            nombreArchivo: archivo.name,
            contenidoBase64: lector.result
          },
          { headers: headersAdmin(), timeout: 45000 }
        );

        setFormFalla((prev) => ({
          ...prev,
          pdfNombre: res.data.pdf_nombre || archivo.name,
          pdfUrl: res.data.pdf_url || ''
        }));
        mostrarToast('PDF subido correctamente a Supabase Storage.');
      } catch (err) {
        const msg = err.response?.data?.message || 'Error al subir PDF. Verifica tu sesión de administrador.';
        mostrarToast(msg, 'error');
      } finally {
        setSubiendoPdf(false);
        e.target.value = '';
      }
    };
    lector.onerror = () => {
      setSubiendoPdf(false);
      mostrarToast('No se pudo leer el archivo seleccionado.', 'error');
    };
    lector.readAsDataURL(archivo);
  };

  const guardarFalla = async (e) => {
    e.preventDefault();
    if (!formFalla.titulo.trim()) {
      mostrarToast('Escribe el título de la falla.', 'error');
      return;
    }

    setGuardandoFalla(true);
    try {
      let guardado;
      if (modoEdicion) {
        const res = await axios.put(
          `${API_URL}/admin/diagnosticos/${encodeURIComponent(formFalla.id)}`,
          formFalla,
          { headers: headersAdmin(), timeout: 30000 }
        );
        guardado = normalizarRegistro(res.data.diagnostico || formFalla);
        setFallas((prev) => prev.map((f) => (f.id === guardado.id ? guardado : f)));
        mostrarToast(`"${guardado.titulo}" actualizado en Supabase.`);
      } else {
        const res = await axios.post(
          `${API_URL}/admin/diagnosticos`,
          formFalla,
          { headers: headersAdmin(), timeout: 30000 }
        );
        guardado = normalizarRegistro(res.data.diagnostico || formFalla);
        setFallas((prev) => [guardado, ...prev.filter((f) => f.id !== guardado.id)]);
        mostrarToast(`"${guardado.titulo}" agregado al catálogo.`);
      }
      setModalFallaAbierto(false);
    } catch (err) {
      const msg = err.response?.data?.message || 'No se pudo guardar. Verifica que tu sesión sea de administrador.';
      mostrarToast(msg, 'error');
    } finally {
      setGuardandoFalla(false);
    }
  };

  const eliminarFalla = async (item) => {
    if (!window.confirm(`¿Eliminar "${item.titulo}" (${item.id}) del catálogo?`)) return;

    try {
      await axios.delete(`${API_URL}/admin/diagnosticos/${encodeURIComponent(item.id)}`, {
        headers: headersAdmin(),
        timeout: 25000
      });
      setFallas((prev) => prev.filter((f) => f.id !== item.id));
      mostrarToast(`Registro ${item.id} eliminado.`);
    } catch (err) {
      const msg = err.response?.data?.message || 'No se pudo eliminar el registro.';
      mostrarToast(msg, 'error');
    }
  };

  // ================= ACCIONES DE TALLERES Y USUARIOS =================
  const cambiarRolUsuario = async (idUsuario, nuevoRol) => {
    try {
      await axios.put(
        `${API_URL}/admin/usuarios/${encodeURIComponent(idUsuario)}/rol`,
        { rol: nuevoRol },
        { headers: headersAdmin(), timeout: 25000 }
      );
      setUsuarios((prev) =>
        prev.map((u) => (u.id_usuario === idUsuario ? { ...u, rol: nuevoRol } : u))
      );
      mostrarToast(`Rol de ${idUsuario} actualizado a ${nuevoRol}.`);
    } catch (err) {
      const msg = err.response?.data?.message || 'Error al actualizar el rol.';
      mostrarToast(msg, 'error');
    }
  };

  const eliminarUsuario = async (u) => {
    if (!window.confirm(`¿Eliminar la cuenta "${u.nombre}" (${u.email})? Esta acción no se puede deshacer.`)) return;

    try {
      await axios.delete(`${API_URL}/admin/usuarios/${encodeURIComponent(u.id_usuario)}`, {
        headers: headersAdmin(),
        timeout: 25000
      });
      setUsuarios((prev) => prev.filter((item) => item.id_usuario !== u.id_usuario));
      mostrarToast(`Cuenta ${u.nombre} eliminada.`);
    } catch (err) {
      const msg = err.response?.data?.message || 'No se pudo eliminar la cuenta.';
      mostrarToast(msg, 'error');
    }
  };

  const cerrarSesion = () => {
    sessionStorage.removeItem('fixmind_token');
    sessionStorage.removeItem('fixmind_session_user');
    localStorage.removeItem('fixmind_user');
    navigate('/');
  };

  // ================= FILTROS =================
  const fallasFiltradas = fallas.filter((f) => {
    const coincideCat = filtroCat === 'all' || f.categoria === filtroCat;
    const q = busquedaFalla.toLowerCase();
    const coincideTexto =
      f.titulo.toLowerCase().includes(q) ||
      f.desc.toLowerCase().includes(q) ||
      f.id.toLowerCase().includes(q);
    return coincideCat && coincideTexto;
  });

  const usuariosFiltrados = usuarios.filter((u) => {
    const rolU = (u.rol || 'cliente').toLowerCase();
    const coincideRol = filtroRol === 'all' || rolU === filtroRol;
    const q = busquedaUsuario.toLowerCase();
    const coincideTexto =
      (u.nombre || '').toLowerCase().includes(q) ||
      (u.email || '').toLowerCase().includes(q) ||
      (u.id_usuario || '').toLowerCase().includes(q);
    return coincideRol && coincideTexto;
  });

  const totalTalleres = usuarios.filter((u) => (u.rol || '').toLowerCase() === 'tech').length;
  const totalClientes = usuarios.filter((u) => (u.rol || 'cliente').toLowerCase() === 'cliente').length;
  const totalAdmins = usuarios.filter((u) => (u.rol || '').toLowerCase() === 'admin').length;
  const totalPdfsReales = fallas.filter((f) => Boolean(f.pdfUrl)).length;

  const esAdminValido = (adminActivo?.rol || '').toLowerCase() === 'admin' && Boolean(token);

  // ================= CONTENIDO DEL SIDEBAR (REUTILIZADO EN PC Y MÓVIL) =================
  const renderSidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo FixMind Admin */}
      <div className="px-5 py-5 border-b border-slate-800/90 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => navigate('/')}
          className="flex items-center gap-2.5 cursor-pointer group text-left"
        >
          <div className="w-9 h-9 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center shadow-md shadow-teal-500/20 group-hover:scale-105 transition-transform">
            <svg width="20" height="20" viewBox="0 0 40 40" fill="none">
              <defs>
                <linearGradient id="adminLogoGrad" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#2dd4bf" />
                  <stop offset="0.5" stopColor="#06b6d4" />
                  <stop offset="1" stopColor="#3b82f6" />
                </linearGradient>
              </defs>
              <rect x="13" y="13" width="14" height="14" rx="3.5" fill="url(#adminLogoGrad)" />
              <circle cx="20" cy="20" r="3" fill="#0f172a" />
              <line x1="20" y1="4" x2="20" y2="13" stroke="#2dd4bf" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="20" y1="27" x2="20" y2="36" stroke="#2dd4bf" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="4" y1="20" x2="13" y2="20" stroke="#06b6d4" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="27" y1="20" x2="36" y2="20" stroke="#3b82f6" strokeWidth="2.5" strokeLinecap="round" />
            </svg>
          </div>
          <div>
            <span className="text-base font-black text-white tracking-tight block leading-none">
              FixMind <span className="text-teal-400">Admin</span>
            </span>
            <span className="text-[10px] text-slate-400 font-semibold">Panel CMS</span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setMenuMovilAbierto(false)}
          className="lg:hidden w-8 h-8 rounded-xl bg-slate-800 text-slate-300 hover:text-white flex items-center justify-center cursor-pointer"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      {/* Navegación */}
      <div className="flex-1 px-3 py-5 space-y-1.5 overflow-y-auto">
        <p className="px-3 pb-2 text-[10px] font-bold uppercase tracking-widest text-slate-500">
          Gestión de Plataforma
        </p>

        <button
          type="button"
          onClick={() => { setSeccion('catalogo'); setMenuMovilAbierto(false); }}
          className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
            seccion === 'catalogo'
              ? 'bg-teal-500/15 text-teal-300 border border-teal-500/30'
              : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
          }`}
        >
          <span className="flex items-center gap-2.5">
            <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            Catálogo de Fallas
          </span>
          <span className="text-[10px] font-mono bg-slate-800 text-teal-300 px-2 py-0.5 rounded-full">
            {fallas.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => { setSeccion('talleres'); setMenuMovilAbierto(false); }}
          className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
            seccion === 'talleres'
              ? 'bg-teal-500/15 text-teal-300 border border-teal-500/30'
              : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
          }`}
        >
          <span className="flex items-center gap-2.5">
            <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            Red de Talleres
          </span>
          <span className="text-[10px] font-mono bg-slate-800 text-teal-300 px-2 py-0.5 rounded-full">
            {totalTalleres}
          </span>
        </button>

        <button
          type="button"
          onClick={() => { setSeccion('estadisticas'); setMenuMovilAbierto(false); }}
          className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
            seccion === 'estadisticas'
              ? 'bg-teal-500/15 text-teal-300 border border-teal-500/30'
              : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
          }`}
        >
          <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
          Estadísticas
        </button>

        <div className="pt-4 mt-4 border-t border-slate-800/80">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-bold text-slate-400 hover:bg-slate-800/80 hover:text-white transition-colors cursor-pointer"
          >
            <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Volver al Sitio Principal
          </button>
        </div>
      </div>

      {/* Perfil Admin + Cerrar Sesión */}
      <div className="p-4 border-t border-slate-800/90 space-y-3 bg-slate-950/60">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-teal-500 to-emerald-400 text-slate-950 font-black text-sm flex items-center justify-center shrink-0">
            {(adminActivo?.nombre || 'AD').slice(0, 2).toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-bold text-white truncate">
              {adminActivo?.nombre || 'Administrador'}
            </p>
            <p className="text-[11px] text-slate-400 truncate">
              {adminActivo?.email || 'Sin sesión de admin'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={cerrarSesion}
          className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-rose-600/90 text-slate-200 hover:text-white text-xs font-bold transition-colors flex items-center justify-center gap-2 cursor-pointer"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
          Cerrar Sesión
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen w-full bg-slate-50 text-slate-800 font-sans flex">
      {/* Toast flotante */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-[70] max-w-sm bg-slate-900 text-white px-4 py-3 rounded-2xl shadow-2xl border border-slate-700 flex items-center gap-3">
          <span
            className={`w-2.5 h-2.5 rounded-full shrink-0 ${
              toast.tipo === 'error' ? 'bg-rose-500' : 'bg-emerald-400'
            }`}
          />
          <p className="text-xs font-semibold">{toast.mensaje}</p>
        </div>
      )}

      {/* Sidebar Desktop */}
      <aside className="hidden lg:block w-64 shrink-0 bg-slate-950 border-r border-slate-800 sticky top-0 h-screen">
        {renderSidebarContent()}
      </aside>

      {/* Drawer Móvil */}
      {menuMovilAbierto && (
        <div
          onClick={() => setMenuMovilAbierto(false)}
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm lg:hidden flex"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-72 max-w-[85vw] h-full bg-slate-950 border-r border-slate-800 shadow-2xl"
          >
            {renderSidebarContent()}
          </div>
        </div>
      )}

      {/* ================= ÁREA PRINCIPAL ================= */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Barra Superior */}
        <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-xl border-b border-slate-200/80 px-4 sm:px-8 py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMenuMovilAbierto(true)}
              className="lg:hidden w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center shrink-0 cursor-pointer"
              aria-label="Abrir menú"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <div className="min-w-0">
              <h1 className="text-base sm:text-xl font-black text-slate-900 tracking-tight truncate">
                {seccion === 'catalogo'
                  ? 'Administrador de Contenido CMS'
                  : seccion === 'talleres'
                  ? 'Red de Talleres y Usuarios'
                  : 'Estadísticas de Plataforma'}
              </h1>
              <p className="text-[11px] text-slate-500 hidden sm:block">
                {seccion === 'catalogo'
                  ? 'Edita fallas técnicas, sube manuales PDF y administra videos de diagnóstico.'
                  : seccion === 'talleres'
                  ? 'Gestiona talleres certificados, roles y cuentas registradas en Supabase.'
                  : 'Resumen en tiempo real de guías, manuales y cuentas activas.'}
              </p>
            </div>
          </div>

          {seccion === 'catalogo' && (
            <button
              type="button"
              onClick={abrirNuevoRegistro}
              className="shrink-0 bg-slate-900 hover:bg-teal-600 text-white px-3.5 sm:px-4 py-2.5 rounded-xl text-xs font-bold transition-colors shadow-sm flex items-center gap-1.5 cursor-pointer"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
              </svg>
              <span>Nuevo Registro</span>
            </button>
          )}
        </header>

        {/* Aviso si entró directo por URL sin sesión de admin */}
        {!esAdminValido && (
          <div className="mx-4 sm:mx-8 mt-5 p-3.5 rounded-2xl bg-amber-50 border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-amber-800">
            <span>
              <strong>Modo solo lectura:</strong> Inicia sesión en la página principal con una cuenta con rol{' '}
              <code className="font-mono bg-amber-100 px-1.5 py-0.5 rounded">admin</code> para guardar cambios y subir PDFs.
            </span>
            <button
              type="button"
              onClick={() => navigate('/')}
              className="shrink-0 px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-bold cursor-pointer"
            >
              Ir a Iniciar Sesión
            </button>
          </div>
        )}

        {/* ================= CONTENIDO DE CADA SECCIÓN ================= */}
        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto space-y-6">
          {/* ---------- SECCIÓN 1: CATÁLOGO DE FALLAS ---------- */}
          {seccion === 'catalogo' && (
            <>
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="relative flex-1 max-w-md">
                  <svg className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                  <input
                    type="text"
                    value={busquedaFalla}
                    onChange={(e) => setBusquedaFalla(e.target.value)}
                    placeholder="Buscar por ID, título o problema..."
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-slate-200 text-xs font-medium outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>

                <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
                  {['all', 'controles', 'celulares', 'audifonos'].map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setFiltroCat(cat)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-bold capitalize border whitespace-nowrap transition-colors cursor-pointer ${
                        filtroCat === cat
                          ? 'bg-teal-50 border-teal-500 text-teal-700'
                          : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      {cat === 'all' ? 'Todos' : cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Lista responsiva (tarjetas en móvil, tabla limpia en PC) */}
              <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden">
                <div className="hidden md:grid grid-cols-12 gap-4 px-6 py-3.5 bg-slate-50 border-b border-slate-200/80 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <div className="col-span-5">Dispositivo / Problema</div>
                  <div className="col-span-2">Categoría</div>
                  <div className="col-span-3">Recursos Adicionales</div>
                  <div className="col-span-2 text-right">Acciones</div>
                </div>

                {cargandoFallas ? (
                  <div className="p-10 text-center text-xs font-semibold text-slate-400">
                    Cargando catálogo técnico...
                  </div>
                ) : fallasFiltradas.length === 0 ? (
                  <div className="p-10 text-center text-xs font-semibold text-slate-400">
                    No se encontraron fallas con ese criterio.
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {fallasFiltradas.map((item) => (
                      <div
                        key={item.id}
                        className="p-4 sm:px-6 sm:py-4 grid grid-cols-1 md:grid-cols-12 gap-4 items-center hover:bg-slate-50/70 transition-colors"
                      >
                        {/* Icono + Info */}
                        <div className="md:col-span-5 flex items-start gap-3.5 min-w-0">
                          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-sm ${item.colorIcon}`}>
                            {renderIconoSVG(item)}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-mono text-[10px] font-bold text-teal-700 bg-teal-50 border border-teal-200 px-1.5 py-0.5 rounded">
                                {item.id}
                              </span>
                              <h3 className="text-sm font-extrabold text-slate-900 truncate">
                                {item.titulo}
                              </h3>
                            </div>
                            <p className="text-xs text-slate-500 line-clamp-2 mt-0.5">
                              {item.desc}
                            </p>
                          </div>
                        </div>

                        {/* Categoría */}
                        <div className="md:col-span-2 flex items-center gap-2">
                          <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold bg-slate-100 text-slate-700 capitalize">
                            {item.badge || item.categoria}
                          </span>
                        </div>

                        {/* Recursos: PDF + Video */}
                        <div className="md:col-span-3 flex items-center gap-2 flex-wrap">
                          {item.pdfUrl ? (
                            <a
                              href={item.pdfUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold transition-colors"
                              title={item.pdfNombre || 'Ver PDF'}
                            >
                              <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                              </svg>
                              PDF Activo
                            </a>
                          ) : (
                            <button
                              type="button"
                              onClick={() => abrirEditarFalla(item)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-50/60 hover:bg-rose-100 text-rose-500 border border-dashed border-rose-300 text-xs font-semibold transition-colors cursor-pointer"
                              title="Subir PDF para esta falla"
                            >
                              <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                              </svg>
                              Subir PDF
                            </button>
                          )}

                          {item.videoUrl ? (
                            <a
                              href={item.videoUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-red-50 text-slate-700 hover:text-red-600 border border-slate-200 text-xs font-bold transition-colors"
                              title="Abrir video"
                            >
                              <svg className="w-4 h-4 text-red-600 shrink-0" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                              </svg>
                              Video
                            </a>
                          ) : (
                            <button
                              type="button"
                              onClick={() => abrirEditarFalla(item)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-500 border border-dashed border-slate-300 text-xs font-semibold cursor-pointer"
                            >
                              + Link Video
                            </button>
                          )}
                        </div>

                        {/* Acciones: Editar y Eliminar */}
                        <div className="md:col-span-2 flex items-center md:justify-end gap-2 pt-2 border-t border-slate-100 md:pt-0 md:border-t-0">
                          <button
                            type="button"
                            onClick={() => abrirEditarFalla(item)}
                            className="flex-1 md:flex-none inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-700 border border-teal-200 text-xs font-bold transition-colors cursor-pointer"
                            title="Editar ficha, PDF y links"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                            <span className="md:hidden">Editar</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => eliminarFalla(item)}
                            className="flex-1 md:flex-none inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 text-xs font-bold transition-colors cursor-pointer"
                            title="Eliminar registro"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                            <span className="md:hidden">Eliminar</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}

          {/* ---------- SECCIÓN 2: RED DE TALLERES Y USUARIOS ---------- */}
          {seccion === 'talleres' && (
            <>
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="relative flex-1 max-w-md">
                  <svg className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                  <input
                    type="text"
                    value={busquedaUsuario}
                    onChange={(e) => setBusquedaUsuario(e.target.value)}
                    placeholder="Buscar por nombre, correo o ID / RFC..."
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-slate-200 text-xs font-medium outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>

                <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
                  {[
                    { key: 'tech', label: `Talleres (${totalTalleres})` },
                    { key: 'cliente', label: `Clientes (${totalClientes})` },
                    { key: 'admin', label: `Admins (${totalAdmins})` },
                    { key: 'all', label: `Todos (${usuarios.length})` }
                  ].map((tab) => (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setFiltroRol(tab.key)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-bold border whitespace-nowrap transition-colors cursor-pointer ${
                        filtroRol === tab.key
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                {cargandoUsuarios ? (
                  <div className="bg-white rounded-3xl border border-slate-200 p-10 text-center text-xs font-semibold text-slate-400">
                    Consultando cuentas registradas en Supabase...
                  </div>
                ) : usuariosFiltrados.length === 0 ? (
                  <div className="bg-white rounded-3xl border border-slate-200 p-10 text-center text-xs font-semibold text-slate-400">
                    No hay cuentas en esta categoría.
                  </div>
                ) : (
                  usuariosFiltrados.map((u) => {
                    const rolActual = (u.rol || 'cliente').toLowerCase();
                    const esMismoAdmin = u.id_usuario === adminActivo?.id_usuario;
                    return (
                      <div
                        key={u.id_usuario}
                        className="bg-white rounded-3xl border border-slate-200/90 p-5 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                      >
                        <div className="flex items-start gap-3.5 min-w-0 flex-1">
                          <div
                            className={`w-11 h-11 rounded-2xl flex items-center justify-center font-black text-sm shrink-0 ${
                              rolActual === 'tech'
                                ? 'bg-teal-100 text-teal-700'
                                : rolActual === 'admin'
                                ? 'bg-slate-900 text-teal-400'
                                : 'bg-blue-100 text-blue-700'
                            }`}
                          >
                            {(u.nombre || 'U').charAt(0).toUpperCase()}
                          </div>

                          <div className="min-w-0 flex-1 space-y-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="text-sm font-extrabold text-slate-900">{u.nombre}</h3>
                              <span className="font-mono text-[10px] font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
                                {u.id_usuario}
                              </span>
                              <span
                                className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                                  rolActual === 'tech'
                                    ? 'bg-teal-50 text-teal-700 border-teal-200'
                                    : rolActual === 'admin'
                                    ? 'bg-slate-900 text-white border-slate-900'
                                    : 'bg-blue-50 text-blue-700 border-blue-200'
                                }`}
                              >
                                {rolActual === 'tech' ? 'Taller Certificado' : rolActual === 'admin' ? 'Administrador' : 'Cliente'}
                              </span>
                            </div>

                            <p className="text-xs text-slate-500">{u.email}</p>

                            {rolActual === 'tech' && (
                              <div className="pt-1.5 space-y-1 text-[11px] text-slate-600">
                                {Array.isArray(u.especialidades) && u.especialidades.length > 0 && (
                                  <div className="flex items-center gap-1.5 flex-wrap">
                                    {u.especialidades.map((esp) => (
                                      <span key={esp} className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-semibold">
                                        {esp}
                                      </span>
                                    ))}
                                  </div>
                                )}
                                {u.herramientas && <p><strong>Herramientas:</strong> {u.herramientas}</p>}
                                {u.experiencia && <p><strong>Experiencia:</strong> {u.experiencia}</p>}
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-2 pt-3 border-t border-slate-100 lg:pt-0 lg:border-t-0 shrink-0">
                          <select
                            value={rolActual}
                            disabled={esMismoAdmin}
                            onChange={(e) => cambiarRolUsuario(u.id_usuario, e.target.value)}
                            className="border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold bg-slate-50 outline-none focus:ring-2 focus:ring-teal-500 disabled:opacity-50 cursor-pointer"
                          >
                            <option value="cliente">Cliente</option>
                            <option value="tech">Taller</option>
                            <option value="admin">Admin</option>
                          </select>

                          <button
                            type="button"
                            disabled={esMismoAdmin}
                            onClick={() => eliminarUsuario(u)}
                            className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 disabled:opacity-40 text-rose-600 border border-rose-200 transition-colors cursor-pointer"
                            title={esMismoAdmin ? 'No puedes eliminar tu cuenta activa' : 'Eliminar cuenta'}
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </>
          )}

          {/* ---------- SECCIÓN 3: ESTADÍSTICAS EN VIVO ---------- */}
          {seccion === 'estadisticas' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Fallas en Catálogo</span>
                <p className="text-3xl font-black text-slate-900 mt-2">{fallas.length}</p>
                <p className="text-xs text-teal-600 font-semibold mt-1">Guías técnicas activas</p>
              </div>
              <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">PDFs Subidos</span>
                <p className="text-3xl font-black text-rose-600 mt-2">{totalPdfsReales}</p>
                <p className="text-xs text-slate-500 font-semibold mt-1">Alojados en Supabase Storage</p>
              </div>
              <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Talleres Certificados</span>
                <p className="text-3xl font-black text-teal-700 mt-2">{totalTalleres}</p>
                <p className="text-xs text-slate-500 font-semibold mt-1">Cuentas con rol técnico</p>
              </div>
              <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Clientes Registrados</span>
                <p className="text-3xl font-black text-blue-700 mt-2">{totalClientes}</p>
                <p className="text-xs text-slate-500 font-semibold mt-1">Usuarios activos en Supabase</p>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* ================= MODAL CREAR / EDITAR FALLA + SUBIR PDF + LINK VIDEO ================= */}
      {modalFallaAbierto && (
        <div
          onClick={() => setModalFallaAbierto(false)}
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-md flex items-center justify-center p-3 sm:p-5"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl max-h-[90vh] bg-white rounded-3xl border border-slate-200 shadow-2xl flex flex-col overflow-hidden"
          >
            <div className="shrink-0 flex items-center justify-between gap-4 px-6 py-4 border-b border-slate-100">
              <div>
                <h3 className="text-lg font-black text-slate-900">
                  {modoEdicion ? `Editar Ficha (${formFalla.id})` : 'Nuevo Registro en Catálogo'}
                </h3>
                <p className="text-xs text-slate-500">
                  Guarda información técnica, enlace de video y archivo PDF real en Supabase.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalFallaAbierto(false)}
                className="w-9 h-9 rounded-full bg-slate-100 hover:bg-rose-100 text-slate-500 hover:text-rose-600 flex items-center justify-center cursor-pointer"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <form onSubmit={guardarFalla} className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-1">ID de Falla</label>
                  <input
                    type="text"
                    required
                    disabled={modoEdicion}
                    value={formFalla.id}
                    onChange={(e) => setFormFalla({ ...formFalla, id: e.target.value })}
                    placeholder="FIX-401"
                    className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-xs font-mono bg-slate-50 disabled:opacity-60 outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-1">Título del Problema</label>
                  <input
                    type="text"
                    required
                    value={formFalla.titulo}
                    onChange={(e) => setFormFalla({ ...formFalla, titulo: e.target.value })}
                    placeholder="Ej. Drift en Joystick Analógico"
                    className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-xs bg-slate-50 outline-none focus:ring-2 focus:ring-teal-500 focus:bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-1">Categoría (define el icono)</label>
                  <select
                    value={formFalla.categoria}
                    onChange={(e) => {
                      const val = e.target.value;
                      const badgeAuto =
                        val === 'celulares' ? 'Smartphone' : val === 'audifonos' ? 'Audio / Diadema' : 'Mando / Control';
                      setFormFalla({ ...formFalla, categoria: val, badge: badgeAuto });
                    }}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-xs bg-slate-50 outline-none focus:ring-2 focus:ring-teal-500"
                  >
                    <option value="controles">Controles</option>
                    <option value="celulares">Celulares</option>
                    <option value="audifonos">Audífonos</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-1">Etiqueta visible</label>
                  <input
                    type="text"
                    value={formFalla.badge}
                    onChange={(e) => setFormFalla({ ...formFalla, badge: e.target.value })}
                    placeholder="Mando / Control"
                    className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-xs bg-slate-50 outline-none focus:ring-2 focus:ring-teal-500 focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-1">Descripción Técnica</label>
                <textarea
                  rows={3}
                  value={formFalla.desc}
                  onChange={(e) => setFormFalla({ ...formFalla, desc: e.target.value })}
                  placeholder="Describe la causa y síntomas de la falla..."
                  className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-xs bg-slate-50 outline-none focus:ring-2 focus:ring-teal-500 focus:bg-white resize-none"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-1">Dificultad</label>
                  <select
                    value={formFalla.dificultad}
                    onChange={(e) => setFormFalla({ ...formFalla, dificultad: e.target.value })}
                    className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-xs bg-slate-50 outline-none focus:ring-2 focus:ring-teal-500"
                  >
                    <option value="Baja">Baja</option>
                    <option value="Media">Media</option>
                    <option value="Alta">Alta</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-1">Tiempo Est.</label>
                  <input
                    type="text"
                    value={formFalla.tiempoRep}
                    onChange={(e) => setFormFalla({ ...formFalla, tiempoRep: e.target.value })}
                    placeholder="45 mins"
                    className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-xs bg-slate-50 outline-none focus:ring-2 focus:ring-teal-500 focus:bg-white"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-1">Voltaje Ref.</label>
                  <input
                    type="text"
                    value={formFalla.voltaje}
                    onChange={(e) => setFormFalla({ ...formFalla, voltaje: e.target.value })}
                    placeholder="3.3V"
                    className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-xs bg-slate-50 outline-none focus:ring-2 focus:ring-teal-500 focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-1">Herramientas Recomendadas</label>
                <input
                  type="text"
                  value={formFalla.herramientas}
                  onChange={(e) => setFormFalla({ ...formFalla, herramientas: e.target.value })}
                  placeholder="Cautín, multímetro, flux, destornillador..."
                  className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-xs bg-slate-50 outline-none focus:ring-2 focus:ring-teal-500 focus:bg-white"
                />
              </div>

              {/* Bloque de Recursos: Subida de PDF + Link de Video */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-700">
                  Recursos: Manual PDF y Video Tutorial
                </p>

                <label className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-xl border-2 border-dashed border-rose-300 bg-white hover:bg-rose-50/40 cursor-pointer transition-colors">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <svg className="w-6 h-6 text-rose-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                    </svg>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-800 truncate">
                        {subiendoPdf
                          ? 'Subiendo PDF a Supabase Storage...'
                          : formFalla.pdfNombre || 'Haz clic para subir archivo PDF (máx. 10 MB)'}
                      </p>
                      <p className="text-[10px] text-slate-400">
                        {formFalla.pdfUrl ? 'PDF cargado y listo con enlace público' : 'Se guardará en el bucket "manuales"'}
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 px-3 py-1.5 rounded-lg bg-rose-600 text-white text-[11px] font-bold text-center">
                    {subiendoPdf ? 'Subiendo...' : 'Seleccionar PDF'}
                  </span>
                  <input
                    type="file"
                    accept="application/pdf,.pdf"
                    disabled={subiendoPdf}
                    onChange={manejarSubidaPdf}
                    className="hidden"
                  />
                </label>

                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-1">
                    Enlace directo del PDF (se llena solo al subir o pega una URL)
                  </label>
                  <input
                    type="url"
                    value={formFalla.pdfUrl}
                    onChange={(e) => setFormFalla({ ...formFalla, pdfUrl: e.target.value })}
                    placeholder="https://...supabase.co/storage/v1/object/public/manuales/..."
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs bg-white outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-1">
                    Link de Video (YouTube)
                  </label>
                  <input
                    type="url"
                    value={formFalla.videoUrl}
                    onChange={(e) => setFormFalla({ ...formFalla, videoUrl: e.target.value })}
                    placeholder="https://www.youtube.com/watch?v=..."
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs bg-white outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setModalFallaAbierto(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={guardandoFalla || subiendoPdf}
                  className="px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 disabled:bg-teal-400 text-white text-xs font-bold shadow-md cursor-pointer"
                >
                  {guardandoFalla ? 'Guardando...' : modoEdicion ? 'Guardar Cambios' : 'Crear Registro'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}