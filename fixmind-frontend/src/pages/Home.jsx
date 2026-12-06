import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:8000').replace(/\/+$/, '');

// Catálogo técnico garantizado en memoria
const CATALOGO_RESPALDO = [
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

// ================= ICONOS SVG VECTORIALES NATIVOS =================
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
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 2L3 14h9l-1 8 10-12h-9l-1-8z" />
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

// ================= COMPONENTE DE TARJETA INDEPENDIENTE CON SCROLL LIBRE =================
function TarjetaModal({ abierto, alCerrar, titulo, subtitulo, badge, ancho = 'max-w-lg', brillo = null, children }) {
  if (!abierto) return null;

  return (
    <div
      onClick={alCerrar}
      className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 animate-fade-in"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={brillo ? { boxShadow: brillo, willChange: 'box-shadow' } : undefined}
        className={`relative w-full ${ancho} max-h-[90vh] bg-white rounded-3xl border border-slate-200/90 shadow-2xl flex flex-col overflow-hidden transition-[box-shadow] duration-200`}
      >
        <div className="shrink-0 flex items-start justify-between gap-4 px-6 pt-5 pb-4 border-b border-slate-100 bg-white">
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight">{titulo}</h3>
              {badge && (
                <span className="text-[11px] font-bold text-teal-800 bg-teal-100 px-2.5 py-0.5 rounded-full border border-teal-200">
                  {badge}
                </span>
              )}
            </div>
            {subtitulo && <p className="text-xs text-slate-500 mt-1">{subtitulo}</p>}
          </div>
          <button
            type="button"
            onClick={alCerrar}
            aria-label="Cerrar tarjeta"
            className="shrink-0 w-9 h-9 rounded-full bg-slate-100 hover:bg-rose-100 text-slate-500 hover:text-rose-600 flex items-center justify-center transition-colors duration-150 cursor-pointer"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain px-6 py-5">
          {children}
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  const navigate = useNavigate();
  const [categoria, setCategoria] = useState('all');
  const [busqueda, setBusqueda] = useState('');

  // ================= EFECTO MAGNÉTICO Y LUZ LÍQUIDA CON RAF =================
  const [mouseOffset, setMouseOffset] = useState({ x: 0, y: 0, rotX: 0, rotY: 0 });
  const [luzPos, setLuzPos] = useState({ x: 0, y: 0 });
  const [enHover, setEnHover] = useState(false);
  const rafRef = useRef(null);
  const pendingPointerRef = useRef(null);

  const manejarMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centroX = rect.width / 2;
    const centroY = rect.height / 2;
    const normalX = (x - centroX) / centroX;
    const normalY = (y - centroY) / centroY;

    pendingPointerRef.current = {
      offset: {
        x: normalX * 10,
        y: normalY * 5,
        rotX: -normalY * 4,
        rotY: normalX * 5
      },
      luz: { x, y }
    };

    if (!rafRef.current) {
      rafRef.current = requestAnimationFrame(() => {
        if (pendingPointerRef.current) {
          setMouseOffset(pendingPointerRef.current.offset);
          setLuzPos(pendingPointerRef.current.luz);
        }
        rafRef.current = null;
      });
    }
  };

  const reiniciarMouse = () => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    pendingPointerRef.current = null;
    setEnHover(false);
    setMouseOffset({ x: 0, y: 0, rotX: 0, rotY: 0 });
  };

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  // ================= CONTROL UNIFICADO DE TARJETAS Y BURBUJA =================
  const [modalActivo, setModalActivo] = useState(null);
  const [toast, setToast] = useState(null);

  const mostrarToast = (mensaje, tipo = 'ok') => {
    setToast({ mensaje, tipo });
    setTimeout(() => {
      setToast((actual) => (actual?.mensaje === mensaje ? null : actual));
    }, 3500);
  };

  const registrarEventoGA = (nombreEvento, params = {}) => {
    if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
      window.gtag('event', nombreEvento, params);
    }
  };

  const abrirModal = (nombre) => {
    setAuthError('');
    setModalActivo(nombre);
  };

  const cerrarModales = () => {
    setAuthError('');
    setModalActivo(null);
  };

  // ================= ESTADOS DE SESIÓN Y DATOS =================
  const [usuarioActivo, setUsuarioActivo] = useState(null);
  const esTaller = usuarioActivo?.rol === 'tech';
  const [accionPendiente, setAccionPendiente] = useState(null);
  const [problemas, setProblemas] = useState(CATALOGO_RESPALDO);
  const [miColeccion, setMiColeccion] = useState([]);

  const [fichaActiva, setFichaActiva] = useState(null);
  const [problemaSeleccionado, setProblemaSeleccionado] = useState('');
  const [manualActivo, setManualActivo] = useState(null);
  const [citaForm, setCitaForm] = useState({
    taller: 'FixMind Centro Oficial (4.9★ - Av. Insurgentes Sur 1024)',
    fecha: '',
    hora: ''
  });

  // ================= ESTADOS DE AUTENTICACIÓN =================
  const [tipoCuenta, setTipoCuenta] = useState('usuario');
  const [authError, setAuthError] = useState('');
  const [cargandoAuth, setCargandoAuth] = useState(false);

  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [regUsuarioForm, setRegUsuarioForm] = useState({ nombre: '', email: '', password: '' });
  const [regTallerForm, setRegTallerForm] = useState({
    rfc: '',
    nombreTaller: '',
    email: '',
    password: '',
    especialidades: ['Controles'],
    herramientas: '',
    experiencia: '',
    nombreFoto: ''
  });

  // Helper de colección aislada por usuario
  const cargarColeccionDeUsuario = (idUsuario) => {
    if (!idUsuario) {
      setMiColeccion([]);
      return;
    }
    try {
      const guardada = localStorage.getItem(`fixmind_coleccion_${idUsuario}`);
      setMiColeccion(guardada ? JSON.parse(guardada) : []);
    } catch {
      setMiColeccion([]);
    }
  };

  // ================= SINCRONIZAR CATÁLOGO CON SUPABASE (CAMBIOS DEL ADMIN EN VIVO) =================
  useEffect(() => {
    axios
      .get(`${API_URL}/api/diagnosticos`, { timeout: 60000 })
      .then((res) => {
        const listaApi = Array.isArray(res.data) ? res.data : [];
        const tieneDatosReales = listaApi.some((r) => r.creado_en || r.pdf_url || r.herramientas);
        if (!tieneDatosReales) return;

        const mapa = new Map();
        CATALOGO_RESPALDO.forEach((b) => mapa.set(b.id, b));

        listaApi.forEach((row) => {
          const idStr = String(row.id);
          const base = mapa.get(idStr) || {};
          const cat = (row.categoria || base.categoria || 'controles').toLowerCase();
          const combinado = {
            ...base,
            id: idStr,
            titulo: row.titulo || base.titulo || '',
            categoria: cat,
            badge:
              row.badge ||
              base.badge ||
              (cat === 'celulares' ? 'Smartphone' : cat === 'audifonos' ? 'Audio / Diadema' : 'Mando / Control'),
            desc: row.descripcion ?? base.desc ?? '',
            dificultad: row.dificultad || base.dificultad || 'Media',
            tiempoRep: row.tiempo_rep || base.tiempoRep || '30 mins',
            voltaje: row.voltaje || base.voltaje || '3.3V',
            herramientas: row.herramientas || base.herramientas || '',
            pdfNombre: row.pdf_nombre || base.pdfNombre || '',
            pdfUrl: row.pdf_url || '',
            videoUrl: row.video_url || base.videoUrl || ''
          };
          combinado.colorIcon = base.colorIcon || colorPorItem(combinado);
          mapa.set(idStr, combinado);
        });

        setProblemas(Array.from(mapa.values()));
      })
      .catch(() => {});
  }, []);

  // ================= CARGA INICIAL (SESIÓN AISLADA POR PESTAÑA EN sessionStorage) =================
  useEffect(() => {
    localStorage.removeItem('fixmind_user');
    localStorage.removeItem('fixmind_clientes_db');
    localStorage.removeItem('fixmind_talleres_db');

    const token = sessionStorage.getItem('fixmind_token');
    const sesionLocal = sessionStorage.getItem('fixmind_session_user');

    if (token && sesionLocal) {
      try {
        const parsed = JSON.parse(sesionLocal);
        setUsuarioActivo(parsed);
        cargarColeccionDeUsuario(parsed.id_usuario);

        axios
          .get(`${API_URL}/auth/me`, {
            headers: { Authorization: `Bearer ${token}` }
          })
          .then((res) => {
            if (res.data?.usuario) {
              setUsuarioActivo(res.data.usuario);
              sessionStorage.setItem('fixmind_session_user', JSON.stringify(res.data.usuario));
              cargarColeccionDeUsuario(res.data.usuario.id_usuario);
            }
          })
          .catch((err) => {
            if (err.response?.status === 401) {
              sessionStorage.removeItem('fixmind_token');
              sessionStorage.removeItem('fixmind_session_user');
              setUsuarioActivo(null);
              setMiColeccion([]);
            }
          });
      } catch {
        sessionStorage.removeItem('fixmind_token');
        sessionStorage.removeItem('fixmind_session_user');
      }
    }
  }, []);

  // Tecla Escape para cualquier tarjeta o burbuja
  useEffect(() => {
    if (!modalActivo) {
      document.body.style.overflow = '';
      return;
    }
    if (modalActivo !== 'perfil') {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    const manejarTecla = (e) => {
      if (e.key === 'Escape') cerrarModales();
    };
    window.addEventListener('keydown', manejarTecla);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', manejarTecla);
    };
  }, [modalActivo]);

  // ================= ACCIONES DE COLECCIÓN Y CITAS =================
  const guardarEnColeccion = (item, usuarioForzado = null) => {
    const u = usuarioForzado || usuarioActivo;
    if (!u) return;
    const key = `fixmind_coleccion_${u.id_usuario}`;
    const actual = JSON.parse(localStorage.getItem(key) || '[]');
    if (actual.some((c) => c.id === item.id)) {
      mostrarToast('Este elemento ya está guardado en Tu Colección.', 'info');
      return;
    }
    const nuevaColeccion = [...actual, item];
    setMiColeccion(nuevaColeccion);
    localStorage.setItem(key, JSON.stringify(nuevaColeccion));
    mostrarToast(`"${item.titulo}" se guardó en tu colección.`);
  };

  const eliminarDeColeccion = (id) => {
    if (!usuarioActivo) return;
    const nuevaColeccion = miColeccion.filter((c) => c.id !== id);
    setMiColeccion(nuevaColeccion);
    localStorage.setItem(`fixmind_coleccion_${usuarioActivo.id_usuario}`, JSON.stringify(nuevaColeccion));
    mostrarToast('Elemento eliminado de tu colección.', 'info');
  };

  const intentarGuardarColeccion = (item) => {
    if (!usuarioActivo) {
      setAccionPendiente({ tipo: 'guardar_coleccion', payload: item });
      abrirModal('login');
    } else {
      guardarEnColeccion(item);
    }
  };

  const intentarAgendar = (titulo) => {
    if (esTaller) return;
    if (!usuarioActivo) {
      setAccionPendiente({ tipo: 'agendar', payload: titulo });
      abrirModal('login');
    } else {
      setProblemaSeleccionado(titulo);
      abrirModal('agendar');
    }
  };

  // ================= AUTH HANDLERS (CONECTADOS A SUPABASE VIA RENDER) =================
  const handleToggleEspecialidad = (esp) => {
    const actuales = regTallerForm.especialidades;
    if (actuales.includes(esp)) {
      setRegTallerForm({ ...regTallerForm, especialidades: actuales.filter((e) => e !== esp) });
    } else {
      setRegTallerForm({ ...regTallerForm, especialidades: [...actuales, esp] });
    }
  };

  const finalizarSesion = (usuarioInfo, token) => {
    sessionStorage.setItem('fixmind_token', token);
    sessionStorage.setItem('fixmind_session_user', JSON.stringify(usuarioInfo));
    setUsuarioActivo(usuarioInfo);
    cargarColeccionDeUsuario(usuarioInfo.id_usuario);
    setAuthError('');

    if (accionPendiente?.tipo === 'agendar') {
      const payload = accionPendiente.payload;
      setAccionPendiente(null);
      if (usuarioInfo.rol === 'tech') {
        setModalActivo(null);
        mostrarToast(`Bienvenido, ${usuarioInfo.nombre}. Gestiona tus citas desde la Mesa Técnica.`, 'info');
        return;
      }
      setProblemaSeleccionado(payload);
      setModalActivo('agendar');
      return;
    }
    if (accionPendiente?.tipo === 'guardar_coleccion') {
      guardarEnColeccion(accionPendiente.payload, usuarioInfo);
      setAccionPendiente(null);
      setModalActivo(null);
      return;
    }

    setModalActivo(null);
    mostrarToast(`Bienvenido, ${usuarioInfo.nombre}.`);
  };

  const confirmarCierreSesion = () => {
    sessionStorage.removeItem('fixmind_token');
    sessionStorage.removeItem('fixmind_session_user');
    setUsuarioActivo(null);
    setMiColeccion([]);
    setModalActivo(null);
    mostrarToast('Has cerrado sesión correctamente.', 'info');
  };

  const extraerErrorServidor = (err) => {
    if (err.response?.data?.message) return err.response.data.message;
    if (err.code === 'ECONNABORTED') return 'El servidor en Render tardó demasiado en despertar. Intenta de nuevo en unos segundos.';
    return 'No se pudo conectar con el servidor. Verifica que tu backend en Render esté encendido.';
  };

  const procesarLogin = async (e) => {
    e.preventDefault();
    setAuthError('');
    setCargandoAuth(true);

    try {
      const res = await axios.post(
        `${API_URL}/auth/login`,
        {
          email: loginForm.email.trim().toLowerCase(),
          password: loginForm.password,
          rol: tipoCuenta === 'taller' ? 'tech' : 'cliente'
        },
        { timeout: 35000 }
      );

      setLoginForm({ email: '', password: '' });
      finalizarSesion(res.data.usuario, res.data.token);
    } catch (err) {
      setAuthError(extraerErrorServidor(err));
    } finally {
      setCargandoAuth(false);
    }
  };

  const procesarRegistroUsuario = async (e) => {
    e.preventDefault();
    setAuthError('');
    setCargandoAuth(true);

    try {
      const res = await axios.post(
        `${API_URL}/auth/registro`,
        {
          nombre: regUsuarioForm.nombre.trim(),
          email: regUsuarioForm.email.trim().toLowerCase(),
          password: regUsuarioForm.password,
          rol: 'cliente'
        },
        { timeout: 35000 }
      );

      setRegUsuarioForm({ nombre: '', email: '', password: '' });
      finalizarSesion(res.data.usuario, res.data.token);
    } catch (err) {
      setAuthError(extraerErrorServidor(err));
    } finally {
      setCargandoAuth(false);
    }
  };

  const procesarRegistroTaller = async (e) => {
    e.preventDefault();
    setAuthError('');
    setCargandoAuth(true);

    try {
      const res = await axios.post(
        `${API_URL}/auth/registro`,
        {
          id_usuario: regTallerForm.rfc.trim(),
          nombre: regTallerForm.nombreTaller.trim(),
          email: regTallerForm.email.trim().toLowerCase(),
          password: regTallerForm.password,
          rol: 'tech',
          especialidades: regTallerForm.especialidades,
          herramientas: regTallerForm.herramientas,
          experiencia: regTallerForm.experiencia
        },
        { timeout: 35000 }
      );

      setRegTallerForm({
        rfc: '',
        nombreTaller: '',
        email: '',
        password: '',
        especialidades: ['Controles'],
        herramientas: '',
        experiencia: '',
        nombreFoto: ''
      });
      mostrarToast('Taller registrado y guardado en Supabase.');
      finalizarSesion(res.data.usuario, res.data.token);
    } catch (err) {
      setAuthError(extraerErrorServidor(err));
    } finally {
      setCargandoAuth(false);
    }
  };

  const procesarCita = (e) => {
    e.preventDefault();
    setModalActivo(null);
    setCitaForm({ ...citaForm, fecha: '', hora: '' });
    mostrarToast(`Cita agendada para "${problemaSeleccionado}".`);
  };

  // ================= FILTRO DE CATÁLOGO =================
  const problemasFiltrados = problemas.filter((p) => {
    const catItem = (p.categoria || '').toLowerCase();
    const coincideCat = categoria === 'all' || catItem === categoria.toLowerCase();
    const texto = (busqueda || '').toLowerCase();
    return (
      coincideCat &&
      (p.titulo.toLowerCase().includes(texto) ||
        p.desc.toLowerCase().includes(texto) ||
        String(p.id).toLowerCase().includes(texto))
    );
  });

  // ================= PROGRESO EN TIEMPO REAL =================
  const progresoLogin = (() => {
    let p = 0;
    if (loginForm.email.trim().length > 3 && loginForm.email.includes('@')) p += 50;
    if (loginForm.password.trim().length >= 4) p += 50;
    return p;
  })();

  const progresoRegistro = (() => {
    if (tipoCuenta === 'usuario') {
      let p = 0;
      if (regUsuarioForm.nombre.trim().length >= 3) p += 33.3;
      if (regUsuarioForm.email.trim().length > 3 && regUsuarioForm.email.includes('@')) p += 33.3;
      if (regUsuarioForm.password.trim().length >= 4) p += 33.4;
      return Math.round(p);
    }
    let completados = 0;
    if (regTallerForm.rfc.trim().length >= 3) completados++;
    if (regTallerForm.nombreTaller.trim().length >= 2) completados++;
    if (regTallerForm.email.trim().length > 3 && regTallerForm.email.includes('@')) completados++;
    if (regTallerForm.password.trim().length >= 4) completados++;
    if (regTallerForm.herramientas.trim().length >= 3) completados++;
    if (regTallerForm.experiencia.trim().length >= 3) completados++;
    return Math.round((completados / 6) * 100);
  })();

  const manualActual = manualActivo
    ? problemas.find((p) => p.id === manualActivo.id) || manualActivo
    : null;

  return (
    <div className="w-full min-h-screen flex flex-col text-slate-800 bg-slate-50 font-sans selection:bg-teal-500 selection:text-white">

      {/* ================= NOTIFICACIÓN FLOTANTE (TOAST) ================= */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-[60] max-w-sm bg-slate-900 text-white px-4 py-3 rounded-2xl shadow-2xl border border-slate-700 flex items-center gap-3 animate-fade-in">
          <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${toast.tipo === 'ok' ? 'bg-emerald-400' : 'bg-teal-400'}`} />
          <p className="text-xs font-semibold">{toast.mensaje}</p>
        </div>
      )}

      {/* Capa invisible para cerrar la burbuja de perfil al hacer clic fuera */}
      {modalActivo === 'perfil' && usuarioActivo && (
        <div
          onClick={cerrarModales}
          className="fixed inset-0 z-30 bg-slate-950/15 transition-opacity duration-150"
        />
      )}

      {/* ================= BARRA FLOTANTE LIQUID GLASS + BURBUJA DE PERFIL ================= */}
      <div className="fixed top-4 inset-x-0 mx-auto w-[94%] max-w-6xl z-40">
        <div style={{ perspective: '1000px' }}>
          <header
            onMouseEnter={() => setEnHover(true)}
            onMouseMove={manejarMouseMove}
            onMouseLeave={reiniciarMouse}
            style={{
              transform: enHover
                ? `translate3d(${mouseOffset.x}px, ${mouseOffset.y}px, 0) rotateX(${mouseOffset.rotX}deg) rotateY(${mouseOffset.rotY}deg)`
                : 'translate3d(0, 0, 0) rotateX(0deg) rotateY(0deg)',
              transition: enHover ? 'none' : 'transform 0.3s cubic-bezier(0.2, 0.8, 0.2, 1)',
              transformStyle: 'preserve-3d',
              willChange: 'transform'
            }}
            className="relative w-full bg-white/80 backdrop-blur-2xl border border-white/90 shadow-[0_12px_36px_-6px_rgba(15,23,42,0.12)] rounded-full px-4 sm:px-6 py-2.5 flex items-center justify-between gap-2 cursor-default"
          >
            <div className="pointer-events-none absolute inset-0 rounded-full overflow-hidden">
              <div
                className="absolute inset-0 transition-opacity duration-200"
                style={{
                  opacity: enHover ? 1 : 0,
                  background: `radial-gradient(320px circle at ${luzPos.x}px ${luzPos.y}px, rgba(255, 255, 255, 0.75), transparent 70%)`
                }}
              />
            </div>

            {/* Logo FixMind */}
            <div className="relative z-10 flex items-center gap-2.5 cursor-pointer select-none group shrink-0" onClick={() => navigate('/')}>
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-slate-900 flex items-center justify-center shadow-md shadow-teal-500/20 group-hover:scale-105 transition-transform duration-200">
                <svg width="22" height="22" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <defs>
                    <linearGradient id="logoGrad" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
                      <stop stopColor="#2dd4bf" />
                      <stop offset="0.5" stopColor="#06b6d4" />
                      <stop offset="1" stopColor="#3b82f6" />
                    </linearGradient>
                  </defs>
                  <rect x="13" y="13" width="14" height="14" rx="3.5" fill="url(#logoGrad)" />
                  <circle cx="20" cy="20" r="3" fill="#0f172a" />
                  <line x1="20" y1="4" x2="20" y2="13" stroke="#2dd4bf" strokeWidth="2.5" strokeLinecap="round" />
                  <line x1="20" y1="27" x2="20" y2="36" stroke="#2dd4bf" strokeWidth="2.5" strokeLinecap="round" />
                  <line x1="4" y1="20" x2="13" y2="20" stroke="#06b6d4" strokeWidth="2.5" strokeLinecap="round" />
                  <line x1="27" y1="20" x2="36" y2="20" stroke="#3b82f6" strokeWidth="2.5" strokeLinecap="round" />
                  <circle cx="20" cy="4" r="2" fill="#2dd4bf" />
                  <circle cx="20" cy="36" r="2" fill="#2dd4bf" />
                  <circle cx="4" cy="20" r="2" fill="#06b6d4" />
                  <circle cx="36" cy="20" r="2" fill="#3b82f6" />
                </svg>
              </div>
              <span className="text-base sm:text-lg font-black tracking-tight text-slate-900 group-hover:text-teal-600 transition-colors duration-150">
                FixMind
              </span>
            </div>

            {/* Enlaces de Navegación */}
            <nav className="relative z-10 hidden md:flex items-center gap-6 text-xs font-bold text-slate-600">
              <button
                type="button"
                onClick={() => {
                  cerrarModales();
                  document.getElementById('diagnostico')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="hover:text-teal-600 transition-colors duration-150 cursor-pointer"
              >
                Diagnóstico
              </button>
              <button
                type="button"
                onClick={() => {
                  setManualActivo(null);
                  abrirModal('manuales');
                }}
                className="hover:text-teal-600 transition-colors duration-150 cursor-pointer"
              >
                Guías y Manuales
              </button>
              <button
                type="button"
                onClick={() => abrirModal('talleres')}
                className="hover:text-teal-600 transition-colors duration-150 cursor-pointer"
              >
                Talleres Certificados
              </button>
              {esTaller && (
                <button
                  type="button"
                  onClick={() => {
                    cerrarModales();
                    navigate('/tech/dashboard');
                  }}
                  className="text-teal-700 hover:text-teal-900 transition-colors duration-150 cursor-pointer"
                >
                  Mesa Técnica
                </button>
              )}
            </nav>

            {/* Acciones de Usuario */}
            <div className="relative z-10 flex items-center gap-2 shrink-0">
              {usuarioActivo ? (
                <>
                  <button
                    type="button"
                    onClick={() => abrirModal('coleccion')}
                    className="bg-teal-500/10 hover:bg-teal-500/20 text-teal-800 border border-teal-500/25 px-3 py-1.5 rounded-full text-xs font-bold transition-[background-color,transform] duration-150 flex items-center gap-1.5 shadow-sm active:scale-95 cursor-pointer"
                    title="Ver Mi Colección"
                  >
                    <svg className="w-3.5 h-3.5 text-teal-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
                    </svg>
                    <span className="hidden lg:inline">Colección</span>
                    <span className="bg-teal-600 text-white text-[10px] px-1.5 py-0.5 rounded-full font-mono leading-none">
                      {miColeccion.length}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => (modalActivo === 'perfil' ? cerrarModales() : abrirModal('perfil'))}
                    className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-xs font-bold transition-[background-color,border-color,transform] duration-150 shadow-sm active:scale-95 cursor-pointer select-none ${
                      modalActivo === 'perfil'
                        ? 'bg-teal-50 border-teal-400 text-teal-900 ring-2 ring-teal-500/20'
                        : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-800'
                    }`}
                    title="Ver Información de Perfil"
                  >
                    <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0 animate-pulse" />
                    <span className="max-w-[110px] truncate">{usuarioActivo.nombre}</span>
                    <svg
                      className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${
                        modalActivo === 'perfil' ? 'rotate-180 text-teal-600' : ''
                      }`}
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => abrirModal('login')}
                    className="bg-white hover:bg-slate-100 text-slate-800 border border-slate-200 px-3.5 sm:px-4 py-2 rounded-full text-xs font-bold transition-[background-color,transform] duration-150 shadow-sm active:scale-95 cursor-pointer"
                  >
                    Iniciar Sesión
                  </button>
                  <button
                    type="button"
                    onClick={() => abrirModal('registro')}
                    className="bg-slate-900 hover:bg-teal-600 text-white px-3.5 sm:px-4 py-2 rounded-full text-xs font-bold transition-[background-color,transform] duration-150 shadow-md active:scale-95 cursor-pointer"
                  >
                    Crear Cuenta
                  </button>
                </>
              )}
            </div>
          </header>
        </div>

        {/* ========================================================================
            BURBUJA FLOTANTE DE PERFIL (BAJO EL MENÚ CON ANIMACIÓN DE GOTA)
           ======================================================================== */}
        {modalActivo === 'perfil' && usuarioActivo && (
          <div className="absolute right-0 top-full mt-3.5 w-[calc(100vw-2rem)] sm:w-[375px] z-50 animate-gota" style={{ willChange: 'transform, opacity' }}>
            <div className="pointer-events-none absolute -top-2 right-12 w-4 h-4 bg-white/95 border-l border-t border-white rotate-45 rounded-tl-sm shadow-[-2px_-2px_6px_rgba(15,23,42,0.05)]" />

            <div className="relative bg-white/95 backdrop-blur-2xl rounded-[28px] border border-white/90 shadow-[0_24px_60px_-12px_rgba(15,23,42,0.28)] ring-1 ring-slate-900/5 max-h-[calc(100vh-110px)] flex flex-col overflow-hidden">
              <div className="shrink-0 flex items-start justify-between gap-3 px-5 pt-5 pb-3.5 border-b border-slate-100/90">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-base font-black text-slate-900 tracking-tight">Información de Perfil</h3>
                    <span className="text-[11px] font-bold text-teal-800 bg-teal-100 px-2.5 py-0.5 rounded-full border border-teal-200">
                      {usuarioActivo.rol === 'admin' ? 'Admin' : usuarioActivo.rol === 'tech' ? 'Taller' : 'Cliente'}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5">Detalles de tu cuenta activa en FixMind.</p>
                </div>
                <button
                  type="button"
                  onClick={cerrarModales}
                  aria-label="Cerrar burbuja de perfil"
                  className="shrink-0 w-8 h-8 rounded-full bg-rose-50 hover:bg-rose-100 text-rose-500 hover:text-rose-600 flex items-center justify-center transition-colors duration-150 cursor-pointer"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-4 space-y-4">
                <div className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-slate-50/90 border border-slate-200/80">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-teal-500 to-emerald-400 flex items-center justify-center text-white text-lg font-black shadow-md shrink-0">
                    {(usuarioActivo.nombre || 'U').charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-sm font-extrabold text-slate-900 truncate">{usuarioActivo.nombre}</h4>
                    <p className="text-xs text-slate-500 truncate">{usuarioActivo.email}</p>
                    <span className="inline-flex items-center gap-1.5 mt-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      Sesión Activa
                    </span>
                  </div>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="flex justify-between items-center bg-slate-50/90 px-3.5 py-2.5 rounded-xl border border-slate-100">
                    <span className="font-bold text-slate-400 uppercase tracking-wider text-[10px]">ID de Usuario</span>
                    <span className="font-mono font-bold text-slate-800">{usuarioActivo.id_usuario}</span>
                  </div>
                  <div className="flex justify-between items-center bg-slate-50/90 px-3.5 py-2.5 rounded-xl border border-slate-100">
                    <span className="font-bold text-slate-400 uppercase tracking-wider text-[10px]">Tipo de Cuenta</span>
                    <span className="font-extrabold text-teal-700 capitalize">
                      {usuarioActivo.rol === 'admin'
                        ? 'Administrador'
                        : usuarioActivo.rol === 'tech'
                        ? 'Taller Certificado'
                        : 'Cliente'}
                    </span>
                  </div>
                  <div className="flex justify-between items-center bg-slate-50/90 px-3.5 py-2.5 rounded-xl border border-slate-100">
                    <span className="font-bold text-slate-400 uppercase tracking-wider text-[10px]">Elementos en Colección</span>
                    <span className="font-bold text-slate-800">{miColeccion.length} guardados</span>
                  </div>
                </div>

                <div className="flex flex-col gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => abrirModal('coleccion')}
                    className="w-full py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold transition-colors duration-150 shadow-sm cursor-pointer"
                  >
                    Abrir Mi Colección ({miColeccion.length})
                  </button>

                  {usuarioActivo.rol !== 'cliente' && usuarioActivo.rol !== 'usuario' && (
                    <button
                      type="button"
                      onClick={() => {
                        cerrarModales();
                        navigate(usuarioActivo.rol === 'admin' ? '/admin' : '/tech/dashboard');
                      }}
                      className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors duration-150 cursor-pointer"
                    >
                      {esTaller ? 'Ir a Mesa Técnica' : 'Ir al Panel de Control'}
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => abrirModal('cerrar_sesion')}
                    className="w-full py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 text-xs font-bold transition-colors duration-150 cursor-pointer"
                  >
                    Cerrar Sesión
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ================= HERO & BUSCADOR ================= */}
      <section className="w-full bg-slate-900 text-white pt-32 pb-16 px-4 relative overflow-hidden flex flex-col items-center justify-center">
        <div className="max-w-4xl mx-auto text-center relative z-10 w-full">
          <span className="inline-block py-1 px-3.5 rounded-full bg-teal-500/20 text-teal-300 text-xs font-bold tracking-wider mb-4 border border-teal-500/30 backdrop-blur-md">
            BASE DE DATOS Y DIAGNÓSTICO
          </span>
          <h1 className="text-3xl md:text-5xl font-extrabold mb-4 leading-tight tracking-tight">
            Catálogo Inteligente de Reparaciones
          </h1>
          <p className="text-slate-300 text-sm md:text-base mb-8 max-w-2xl mx-auto font-normal">
            Consulta fallas técnicas por ID, nombre o categoría y almacénalas en tu colección.
          </p>
          <div className="relative max-w-xl mx-auto">
            <svg className="w-5 h-5 absolute left-4 top-3.5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              value={busqueda}
              onChange={(e) => {
                const val = e.target.value;
                setBusqueda(val);
                if (val.trim().length >= 2) {
                  registrarEventoGA('buscar_diagnostico', { termino: val.trim() });
                }
              }}
              className="block w-full pl-12 pr-4 py-3.5 rounded-2xl text-slate-900 bg-white/95 backdrop-blur-sm border-0 shadow-2xl focus:ring-4 focus:ring-teal-500 outline-none text-sm font-medium"
              placeholder="Buscar por ID (ej. FIX-101), Nombre o Componente..."
            />
          </div>

          <div className="flex md:hidden justify-center gap-2 mt-5 flex-wrap">
            <button
              type="button"
              onClick={() => {
                setManualActivo(null);
                abrirModal('manuales');
              }}
              className="px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-xs font-semibold text-teal-200 border border-white/15 transition-colors duration-150 cursor-pointer"
            >
              Guías y Manuales
            </button>
            <button
              type="button"
              onClick={() => abrirModal('talleres')}
              className="px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-xs font-semibold text-teal-200 border border-white/15 transition-colors duration-150 cursor-pointer"
            >
              Talleres Certificados
            </button>
            {esTaller && (
              <button
                type="button"
                onClick={() => {
                  cerrarModales();
                  navigate('/tech/dashboard');
                }}
                className="px-3.5 py-1.5 rounded-full bg-teal-500/25 hover:bg-teal-500/35 text-xs font-bold text-teal-100 border border-teal-400/40 transition-colors duration-150 cursor-pointer"
              >
                Mesa Técnica
              </button>
            )}
          </div>
        </div>
      </section>

      {/* ================= TARJETAS LIQUID GLASS CON OLAS INTERACTIVAS ================= */}
      <main id="diagnostico" className="w-full flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 relative">
        <style>{`
          @keyframes flujoOla {
            0% { transform: translate3d(0, 0, 0); }
            100% { transform: translate3d(-50%, 0, 0); }
          }
          .anim-olas {
            display: flex;
            width: 200%;
            animation: flujoOla 7s linear infinite;
            will-change: transform;
          }
        `}</style>

        <div className="flex justify-center gap-2 mb-8 flex-wrap">
          {['all', 'controles', 'celulares', 'audifonos'].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoria(cat)}
              className={`px-4 py-1.5 rounded-full border text-xs font-semibold capitalize transition-colors duration-150 cursor-pointer ${
                categoria === cat
                  ? 'border-teal-500 bg-teal-50 text-teal-700 shadow-sm'
                  : 'bg-white/80 border-slate-300 text-slate-600 hover:bg-white'
              }`}
            >
              {cat === 'all' ? 'Todos' : cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {problemasFiltrados.map((item) => (
            <div
              key={item.id}
              className="group relative bg-white/75 backdrop-blur-xl border border-white/90 rounded-3xl p-6 shadow-[0_10px_30px_rgba(15,23,42,0.05)] hover:shadow-[0_20px_45px_rgba(45,212,191,0.18)] hover:border-teal-400/60 hover:bg-white/95 transition-[background-color,border-color,box-shadow] duration-300 flex flex-col justify-between overflow-hidden"
            >
              <div
                className="pointer-events-none absolute -top-12 -left-12 w-40 h-40 bg-gradient-to-br from-white/90 via-white/30 to-transparent rounded-full blur-xl group-hover:scale-150 transition-transform duration-500"
                style={{ willChange: 'transform' }}
              />

              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 overflow-hidden opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-0">
                <div className="anim-olas text-teal-500/10 fill-current h-full">
                  <svg viewBox="0 0 600 120" preserveAspectRatio="none" className="w-1/2 h-full shrink-0">
                    <path d="M0,45 C150,95 300,10 450,55 C520,75 560,30 600,45 L600,120 L0,120 Z" />
                  </svg>
                  <svg viewBox="0 0 600 120" preserveAspectRatio="none" className="w-1/2 h-full shrink-0">
                    <path d="M0,45 C150,95 300,10 450,55 C520,75 560,30 600,45 L600,120 L0,120 Z" />
                  </svg>
                </div>
              </div>

              <div className="relative z-10">
                <div className="flex items-center justify-between mb-4">
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform duration-200 ${item.colorIcon || 'bg-teal-50'}`}>
                    {renderIconoSVG(item)}
                  </div>
                  <span className="font-mono text-xs font-bold text-teal-700 bg-teal-50/90 border border-teal-200/80 px-2.5 py-0.5 rounded-full shadow-sm">
                    ID: {item.id}
                  </span>
                </div>

                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  {item.badge || 'Equipo'}
                </span>
                <h3 className="text-lg font-black text-slate-900 mb-1.5 group-hover:text-teal-700 transition-colors duration-150">
                  {item.titulo}
                </h3>
                <p className="text-slate-500 text-xs line-clamp-2 leading-relaxed">
                  {item.desc}
                </p>

                <div className="max-h-0 opacity-0 group-hover:max-h-48 group-hover:opacity-100 overflow-hidden transition-[max-height,opacity] duration-300 ease-in-out mt-1">
                  <div className="pt-3 pb-1 border-t border-slate-100/80 space-y-2">
                    <div className="grid grid-cols-3 gap-1.5 text-center">
                      <div className="bg-slate-50/90 p-1.5 rounded-xl border border-slate-200/50">
                        <span className="text-[9px] uppercase font-bold text-slate-400 block">Dificultad</span>
                        <span className="text-[11px] font-extrabold text-teal-700">{item.dificultad}</span>
                      </div>
                      <div className="bg-slate-50/90 p-1.5 rounded-xl border border-slate-200/50">
                        <span className="text-[9px] uppercase font-bold text-slate-400 block">Tiempo</span>
                        <span className="text-[11px] font-extrabold text-slate-700">{item.tiempoRep}</span>
                      </div>
                      <div className="bg-slate-50/90 p-1.5 rounded-xl border border-slate-200/50">
                        <span className="text-[9px] uppercase font-bold text-slate-400 block">Voltaje</span>
                        <span className="text-[11px] font-extrabold text-amber-600">{item.voltaje}</span>
                      </div>
                    </div>
                    <div className="bg-slate-50/90 p-2 rounded-xl border border-slate-200/50 text-[11px] text-slate-600 flex items-center gap-1.5">
                      <svg className="w-3.5 h-3.5 text-teal-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                      </svg>
                      <span className="truncate">{item.herramientas}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex flex-col gap-2 relative z-10">
                <button
                  type="button"
                  onClick={() => {
                    setFichaActiva(item);
                    abrirModal('ficha');
                  }}
                  className="w-full bg-slate-900 hover:bg-slate-800 text-white py-2 rounded-xl text-xs font-bold transition-colors duration-150 flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
                >
                  <svg className="w-3.5 h-3.5 text-teal-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  Ver Ficha Técnica
                </button>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setManualActivo(item);
                      registrarEventoGA('ver_manual_pdf', { falla_id: item.id, titulo: item.titulo });
                      abrirModal('manuales');
                    }}
                    className="py-1.5 text-xs font-semibold bg-white/80 hover:bg-white border border-slate-200/80 rounded-xl text-slate-700 flex items-center justify-center gap-1 transition-colors duration-150 cursor-pointer"
                  >
                    <svg className="w-3.5 h-3.5 text-rose-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                    </svg>
                    PDF
                  </button>
                  <button
                    type="button"
                    onClick={() => window.open(item.videoUrl, '_blank')}
                    className="py-1.5 text-xs font-semibold bg-white/80 hover:bg-white border border-slate-200/80 rounded-xl text-slate-700 flex items-center justify-center gap-1 transition-colors duration-150 cursor-pointer"
                  >
                    <svg className="w-3.5 h-3.5 text-red-600" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                    </svg>
                    Video
                  </button>
                </div>
                {!esTaller && (
                  <button
                    type="button"
                    onClick={() => intentarAgendar(item.titulo)}
                    className="w-full bg-teal-600 hover:bg-teal-700 text-white py-2 rounded-xl text-xs font-bold transition-colors duration-150 shadow-sm cursor-pointer"
                  >
                    Agendar Reparación
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </main>

      {/* ========================================================================
          TARJETA INDEPENDIENTE 1: INICIAR SESIÓN
         ======================================================================== */}
      <TarjetaModal
        abierto={modalActivo === 'login'}
        alCerrar={cerrarModales}
        titulo="Iniciar Sesión"
        subtitulo="Accede a tu cuenta guardada para agendar citas y ver tu colección."
        badge={tipoCuenta === 'taller' ? 'Red de Talleres' : 'FixMind'}
        ancho="max-w-md"
        brillo={`0 25px 50px -12px rgba(15, 23, 42, 0.45), 0 0 ${progresoLogin * 0.35}px rgba(45, 212, 191, ${progresoLogin / 140})`}
      >
        <div className="mb-5">
          <div className="flex justify-between items-center mb-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              {progresoLogin === 100 ? 'Listo para entrar' : 'Completa tus datos'}
            </span>
            <span className="text-xs font-mono font-bold text-teal-600">{progresoLogin}%</span>
          </div>
          <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden p-0.5 border border-slate-200/60">
            <div
              className="h-full rounded-full bg-gradient-to-r from-teal-500 via-cyan-400 to-emerald-400 transition-[width] duration-200"
              style={{ width: `${progresoLogin}%` }}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-5">
          <button
            type="button"
            onClick={() => { setTipoCuenta('usuario'); setAuthError(''); }}
            className={`p-3 rounded-2xl border text-left transition-colors duration-150 flex items-center gap-2.5 cursor-pointer ${
              tipoCuenta === 'usuario'
                ? 'border-teal-500 bg-teal-50/70 ring-2 ring-teal-500/20'
                : 'border-slate-200 bg-white hover:bg-slate-50'
            }`}
          >
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${tipoCuenta === 'usuario' ? 'bg-teal-600 text-white' : 'bg-slate-100 text-slate-500'}`}>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </div>
            <div>
              <div className="text-xs font-bold text-slate-900">Soy Usuario</div>
              <div className="text-[10px] text-slate-500">Cliente</div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => { setTipoCuenta('taller'); setAuthError(''); }}
            className={`p-3 rounded-2xl border text-left transition-colors duration-150 flex items-center gap-2.5 cursor-pointer ${
              tipoCuenta === 'taller'
                ? 'border-teal-500 bg-teal-50/70 ring-2 ring-teal-500/20'
                : 'border-slate-200 bg-white hover:bg-slate-50'
            }`}
          >
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${tipoCuenta === 'taller' ? 'bg-teal-600 text-white' : 'bg-slate-100 text-slate-500'}`}>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
            <div>
              <div className="text-xs font-bold text-slate-900">Soy Taller</div>
              <div className="text-[10px] text-slate-500">Técnico</div>
            </div>
          </button>
        </div>

        {authError && (
          <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
            {authError}
          </div>
        )}

        <form onSubmit={procesarLogin} className="space-y-4">
          <div>
            <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1.5">Correo Electrónico</label>
            <input
              type="email"
              required
              disabled={cargandoAuth}
              placeholder="tu@correo.com"
              value={loginForm.email}
              onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
              className="w-full border border-slate-200 rounded-xl px-3.5 py-3 text-sm bg-slate-50/70 outline-none focus:ring-2 focus:ring-teal-500 focus:bg-white transition-colors duration-150 disabled:opacity-60"
            />
          </div>

          <div>
            <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1.5">Contraseña</label>
            <input
              type="password"
              required
              disabled={cargandoAuth}
              placeholder="Contraseña"
              value={loginForm.password}
              onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
              className="w-full border border-slate-200 rounded-xl px-3.5 py-3 text-sm bg-slate-50/70 outline-none focus:ring-2 focus:ring-teal-500 focus:bg-white transition-colors duration-150 disabled:opacity-60"
            />
          </div>

          <button
            type="submit"
            disabled={cargandoAuth}
            className="w-full bg-teal-600 hover:bg-teal-700 disabled:bg-teal-400 text-white py-3.5 rounded-xl font-bold text-sm shadow-md transition-colors duration-150 cursor-pointer"
          >
            {cargandoAuth ? 'Verificando credenciales...' : 'Entrar'}
          </button>

          <div className="text-center pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => abrirModal('registro')}
              className="text-xs text-teal-700 hover:text-teal-900 font-bold cursor-pointer"
            >
              ¿Aún no tienes cuenta? Crear Cuenta ahora
            </button>
          </div>
        </form>
      </TarjetaModal>

      {/* ========================================================================
          TARJETA INDEPENDIENTE 2: CREAR CUENTA (USUARIO O TALLER)
         ======================================================================== */}
      <TarjetaModal
        abierto={modalActivo === 'registro'}
        alCerrar={cerrarModales}
        titulo="Crear Cuenta"
        subtitulo={
          tipoCuenta === 'taller'
            ? 'Registra tu taller certificado para recibir solicitudes.'
            : 'Crea tu cuenta para guardar fallas en tu colección y agendar citas.'
        }
        badge={tipoCuenta === 'taller' ? 'Taller Técnico' : 'Usuario'}
        ancho="max-w-lg"
        brillo={`0 25px 50px -12px rgba(15, 23, 42, 0.45), 0 0 ${progresoRegistro * 0.35}px rgba(45, 212, 191, ${progresoRegistro / 140})`}
      >
        <div className="mb-5">
          <div className="flex justify-between items-center mb-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              {progresoRegistro === 100 ? 'Formulario completo' : 'Completando información'}
            </span>
            <span className="text-xs font-mono font-bold text-teal-600">{progresoRegistro}%</span>
          </div>
          <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden p-0.5 border border-slate-200/60">
            <div
              className="h-full rounded-full bg-gradient-to-r from-teal-500 via-cyan-400 to-emerald-400 transition-[width] duration-200"
              style={{ width: `${progresoRegistro}%` }}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-5">
          <button
            type="button"
            onClick={() => { setTipoCuenta('usuario'); setAuthError(''); }}
            className={`p-3 rounded-2xl border text-left transition-colors duration-150 flex items-center gap-2.5 cursor-pointer ${
              tipoCuenta === 'usuario'
                ? 'border-teal-500 bg-teal-50/70 ring-2 ring-teal-500/20'
                : 'border-slate-200 bg-white hover:bg-slate-50'
            }`}
          >
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${tipoCuenta === 'usuario' ? 'bg-teal-600 text-white' : 'bg-slate-100 text-slate-500'}`}>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </div>
            <div>
              <div className="text-xs font-bold text-slate-900">Soy Usuario</div>
              <div className="text-[10px] text-slate-500">Cliente / Colección</div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => { setTipoCuenta('taller'); setAuthError(''); }}
            className={`p-3 rounded-2xl border text-left transition-colors duration-150 flex items-center gap-2.5 cursor-pointer ${
              tipoCuenta === 'taller'
                ? 'border-teal-500 bg-teal-50/70 ring-2 ring-teal-500/20'
                : 'border-slate-200 bg-white hover:bg-slate-50'
            }`}
          >
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${tipoCuenta === 'taller' ? 'bg-teal-600 text-white' : 'bg-slate-100 text-slate-500'}`}>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
            <div>
              <div className="text-xs font-bold text-slate-900">Soy Taller</div>
              <div className="text-[10px] text-slate-500">Técnico Certificado</div>
            </div>
          </button>
        </div>

        {authError && (
          <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
            {authError}
          </div>
        )}

        {tipoCuenta === 'usuario' ? (
          <form onSubmit={procesarRegistroUsuario} className="space-y-4">
            <div>
              <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1.5">Nombre Completo</label>
              <input
                type="text"
                required
                disabled={cargandoAuth}
                placeholder="Tu Nombre Completo"
                value={regUsuarioForm.nombre}
                onChange={(e) => setRegUsuarioForm({ ...regUsuarioForm, nombre: e.target.value })}
                className="w-full border border-slate-200 rounded-xl px-3.5 py-3 text-sm bg-slate-50/70 outline-none focus:ring-2 focus:ring-teal-500 focus:bg-white transition-colors duration-150 disabled:opacity-60"
              />
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1.5">Correo Electrónico</label>
              <input
                type="email"
                required
                disabled={cargandoAuth}
                placeholder="tu@correo.com"
                value={regUsuarioForm.email}
                onChange={(e) => setRegUsuarioForm({ ...regUsuarioForm, email: e.target.value })}
                className="w-full border border-slate-200 rounded-xl px-3.5 py-3 text-sm bg-slate-50/70 outline-none focus:ring-2 focus:ring-teal-500 focus:bg-white transition-colors duration-150 disabled:opacity-60"
              />
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1.5">Contraseña</label>
              <input
                type="password"
                required
                minLength={4}
                disabled={cargandoAuth}
                placeholder="Mínimo 4 caracteres"
                value={regUsuarioForm.password}
                onChange={(e) => setRegUsuarioForm({ ...regUsuarioForm, password: e.target.value })}
                className="w-full border border-slate-200 rounded-xl px-3.5 py-3 text-sm bg-slate-50/70 outline-none focus:ring-2 focus:ring-teal-500 focus:bg-white transition-colors duration-150 disabled:opacity-60"
              />
            </div>

            <button
              type="submit"
              disabled={cargandoAuth}
              className="w-full bg-teal-600 hover:bg-teal-700 disabled:bg-teal-400 text-white py-3.5 rounded-xl font-bold text-sm shadow-md transition-colors duration-150 cursor-pointer"
            >
              {cargandoAuth ? 'Guardando cuenta...' : 'Registrarse como Usuario'}
            </button>
          </form>
        ) : (
          <form onSubmit={procesarRegistroTaller} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">ID Técnico / RFC</label>
                <input
                  type="text"
                  required
                  disabled={cargandoAuth}
                  placeholder="Ej: TEC-SUR-01"
                  value={regTallerForm.rfc}
                  onChange={(e) => setRegTallerForm({ ...regTallerForm, rfc: e.target.value })}
                  className="w-full border border-slate-200 rounded-xl p-2.5 text-xs bg-slate-50/70 outline-none focus:ring-2 focus:ring-teal-500 focus:bg-white disabled:opacity-60"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Nombre del Taller</label>
                <input
                  type="text"
                  required
                  disabled={cargandoAuth}
                  placeholder="Ej. ElectroFix Sur"
                  value={regTallerForm.nombreTaller}
                  onChange={(e) => setRegTallerForm({ ...regTallerForm, nombreTaller: e.target.value })}
                  className="w-full border border-slate-200 rounded-xl p-2.5 text-xs bg-slate-50/70 outline-none focus:ring-2 focus:ring-teal-500 focus:bg-white disabled:opacity-60"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Correo de Contacto</label>
                <input
                  type="email"
                  required
                  disabled={cargandoAuth}
                  placeholder="contacto@electrofix.com"
                  value={regTallerForm.email}
                  onChange={(e) => setRegTallerForm({ ...regTallerForm, email: e.target.value })}
                  className="w-full border border-slate-200 rounded-xl p-2.5 text-xs bg-slate-50/70 outline-none focus:ring-2 focus:ring-teal-500 focus:bg-white disabled:opacity-60"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Contraseña</label>
                <input
                  type="password"
                  required
                  minLength={4}
                  disabled={cargandoAuth}
                  placeholder="Mínimo 4 caracteres"
                  value={regTallerForm.password}
                  onChange={(e) => setRegTallerForm({ ...regTallerForm, password: e.target.value })}
                  className="w-full border border-slate-200 rounded-xl p-2.5 text-xs bg-slate-50/70 outline-none focus:ring-2 focus:ring-teal-500 focus:bg-white disabled:opacity-60"
                />
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-2">Especialidades</span>
              <div className="flex flex-wrap gap-3">
                {['Controles', 'Celulares', 'Audífonos', 'Consolas', 'Laptops'].map((esp) => (
                  <label key={esp} className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={regTallerForm.especialidades.includes(esp)}
                      onChange={() => handleToggleEspecialidad(esp)}
                      className="rounded text-teal-600 focus:ring-teal-500 w-4 h-4 cursor-pointer"
                    />
                    {esp}
                  </label>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Herramientas</label>
                <textarea
                  rows={2}
                  disabled={cargandoAuth}
                  placeholder="Cautín, estación de calor..."
                  value={regTallerForm.herramientas}
                  onChange={(e) => setRegTallerForm({ ...regTallerForm, herramientas: e.target.value })}
                  className="w-full border border-slate-200 rounded-xl p-2.5 text-xs bg-slate-50/70 outline-none focus:ring-2 focus:ring-teal-500 focus:bg-white resize-none disabled:opacity-60"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Experiencia</label>
                <textarea
                  rows={2}
                  disabled={cargandoAuth}
                  placeholder="Años de experiencia..."
                  value={regTallerForm.experiencia}
                  onChange={(e) => setRegTallerForm({ ...regTallerForm, experiencia: e.target.value })}
                  className="w-full border border-slate-200 rounded-xl p-2.5 text-xs bg-slate-50/70 outline-none focus:ring-2 focus:ring-teal-500 focus:bg-white resize-none disabled:opacity-60"
                />
              </div>
            </div>

            <label className="block border-2 border-dashed border-slate-200 hover:border-teal-400 rounded-2xl p-3 text-center bg-slate-50/50 cursor-pointer transition-colors duration-150">
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => setRegTallerForm({ ...regTallerForm, nombreFoto: e.target.files?.[0]?.name || '' })}
              />
              <p className="text-xs text-slate-600 font-medium">
                {regTallerForm.nombreFoto ? `Archivo seleccionado: ${regTallerForm.nombreFoto}` : 'Haz clic para adjuntar foto del local (opcional)'}
              </p>
              <p className="text-[10px] text-slate-400">PNG o JPG hasta 10MB</p>
            </label>

            <button
              type="submit"
              disabled={cargandoAuth}
              className="w-full bg-slate-900 hover:bg-slate-800 disabled:bg-slate-500 text-white py-3.5 rounded-xl font-bold text-xs uppercase tracking-wider transition-colors duration-150 shadow-md cursor-pointer"
            >
              {cargandoAuth ? 'Guardando taller...' : 'Enviar Solicitud de Registro'}
            </button>
          </form>
        )}

        <div className="text-center pt-4 mt-4 border-t border-slate-100">
          <button
            type="button"
            onClick={() => abrirModal('login')}
            className="text-xs text-teal-700 hover:text-teal-900 font-bold cursor-pointer"
          >
            ¿Ya tienes cuenta? Inicia sesión aquí
          </button>
        </div>
      </TarjetaModal>

      {/* ========================================================================
          TARJETA INDEPENDIENTE 3: CERRAR SESIÓN
         ======================================================================== */}
      <TarjetaModal
        abierto={modalActivo === 'cerrar_sesion' && Boolean(usuarioActivo)}
        alCerrar={cerrarModales}
        titulo="Cerrar Sesión"
        subtitulo="Confirma si deseas salir de tu cuenta en esta pestaña."
        ancho="max-w-sm"
      >
        <div className="text-center space-y-5">
          <div className="w-14 h-14 rounded-2xl bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center mx-auto">
            <svg className="w-7 h-7" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
          </div>
          <p className="text-sm text-slate-600">
            Estás conectado como <strong className="text-slate-900">{usuarioActivo?.nombre}</strong>. Podrás volver a entrar cuando quieras con tu correo y contraseña.
          </p>
          <div className="grid grid-cols-2 gap-3 pt-2">
            <button
              type="button"
              onClick={cerrarModales}
              className="py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors duration-150 cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={confirmarCierreSesion}
              className="py-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition-colors duration-150 shadow-md cursor-pointer"
            >
              Sí, cerrar sesión
            </button>
          </div>
        </div>
      </TarjetaModal>

      {/* ========================================================================
          TARJETA INDEPENDIENTE 4: FICHA TÉCNICA
         ======================================================================== */}
      <TarjetaModal
        abierto={modalActivo === 'ficha' && Boolean(fichaActiva)}
        alCerrar={cerrarModales}
        titulo={fichaActiva?.titulo || 'Ficha Técnica'}
        subtitulo={`Categoría: ${fichaActiva?.badge || 'Equipo'}`}
        badge={fichaActiva ? `ID: ${fichaActiva.id}` : ''}
        ancho="max-w-lg"
      >
        {fichaActiva && (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${fichaActiva.colorIcon}`}>
                {renderIconoSVG(fichaActiva)}
              </div>
              <p className="text-sm text-slate-700 leading-relaxed">{fichaActiva.desc}</p>
            </div>

            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Dificultad</span>
                <span className="text-xs font-extrabold text-slate-800">{fichaActiva.dificultad}</span>
              </div>
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Tiempo Est.</span>
                <span className="text-xs font-extrabold text-slate-800">{fichaActiva.tiempoRep}</span>
              </div>
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Voltaje Ref.</span>
                <span className="text-xs font-extrabold text-slate-800">{fichaActiva.voltaje}</span>
              </div>
            </div>

            <div>
              <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">Herramientas Recomendadas</h4>
              <p className="text-xs text-slate-700 bg-slate-50 p-3 rounded-xl border border-slate-100">
                {fichaActiva.herramientas}
              </p>
            </div>

            <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                onClick={() => intentarGuardarColeccion(fichaActiva)}
                className="flex-1 bg-teal-600 hover:bg-teal-700 text-white font-bold py-3 rounded-xl text-xs transition-colors duration-150 shadow-md cursor-pointer"
              >
                Guardar en Mi Colección
              </button>
              {!esTaller && (
                <button
                  type="button"
                  onClick={() => intentarAgendar(fichaActiva.titulo)}
                  className="flex-1 bg-slate-900 hover:bg-slate-800 text-white font-bold py-3 rounded-xl text-xs transition-colors duration-150 cursor-pointer"
                >
                  Agendar Reparación
                </button>
              )}
            </div>
          </div>
        )}
      </TarjetaModal>

      {/* ========================================================================
          TARJETA INDEPENDIENTE 5: MI COLECCIÓN
         ======================================================================== */}
      <TarjetaModal
        abierto={modalActivo === 'coleccion' && Boolean(usuarioActivo)}
        alCerrar={cerrarModales}
        titulo={`Mi Colección (${miColeccion.length})`}
        subtitulo={`Fichas y diagnósticos guardados de ${usuarioActivo?.nombre || ''}.`}
        ancho="max-w-xl"
      >
        <div className="space-y-3">
          {miColeccion.length === 0 ? (
            <div className="text-center py-10 text-slate-400">
              <p className="text-sm font-semibold text-slate-600">No hay dispositivos en tu colección.</p>
              <p className="text-xs text-slate-400 mt-1">Abre cualquier Ficha Técnica y presiona "Guardar en Mi Colección".</p>
            </div>
          ) : (
            miColeccion.map((elem) => (
              <div key={elem.id} className="p-4 border border-slate-200 rounded-2xl flex items-center justify-between gap-3 bg-slate-50/70 hover:bg-white transition-colors duration-150">
                <div className="flex items-center gap-3 min-w-0">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${elem.colorIcon || 'bg-slate-100'}`}>
                    {renderIconoSVG(elem)}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[10px] font-mono font-bold text-teal-700 bg-teal-50 px-1.5 py-0.5 rounded border border-teal-200">{elem.id}</span>
                      <h4 className="font-bold text-sm text-slate-900 truncate">{elem.titulo}</h4>
                    </div>
                    <p className="text-xs text-slate-500 truncate">{elem.desc}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => eliminarDeColeccion(elem.id)}
                  className="text-rose-500 hover:bg-rose-50 p-2 rounded-lg transition-colors duration-150 shrink-0 cursor-pointer"
                  title="Eliminar de mi colección"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
            ))
          )}
        </div>
      </TarjetaModal>

      {/* ========================================================================
          TARJETA INDEPENDIENTE 6: AGENDAR CITA
         ======================================================================== */}
      <TarjetaModal
        abierto={modalActivo === 'agendar' && !esTaller}
        alCerrar={cerrarModales}
        titulo="Agendar Cita de Reparación"
        subtitulo={`Avería seleccionada: ${problemaSeleccionado}`}
        ancho="max-w-md"
      >
        <form onSubmit={procesarCita} className="space-y-4">
          <div>
            <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1.5">Taller Certificado</label>
            <select
              value={citaForm.taller}
              onChange={(e) => setCitaForm({ ...citaForm, taller: e.target.value })}
              className="w-full border border-slate-200 rounded-xl p-3 text-xs bg-slate-50 outline-none focus:ring-2 focus:ring-teal-500"
            >
              <option>FixMind Centro Oficial (4.9★ - Av. Insurgentes Sur 1024)</option>
              <option>ElectroFix Sur (4.8★ - Taller Certificado)</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1.5">Fecha</label>
              <input
                type="date"
                required
                value={citaForm.fecha}
                onChange={(e) => setCitaForm({ ...citaForm, fecha: e.target.value })}
                className="w-full border border-slate-200 rounded-xl p-3 text-xs bg-slate-50 outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
            <div>
              <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1.5">Hora</label>
              <input
                type="time"
                required
                value={citaForm.hora}
                onChange={(e) => setCitaForm({ ...citaForm, hora: e.target.value })}
                className="w-full border border-slate-200 rounded-xl p-3 text-xs bg-slate-50 outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
          </div>
          <button
            type="submit"
            className="w-full bg-teal-600 hover:bg-teal-700 text-white py-3 rounded-xl text-xs font-bold transition-colors duration-150 shadow-md cursor-pointer"
          >
            Confirmar Cita
          </button>
        </form>
      </TarjetaModal>

      {/* ========================================================================
          TARJETA INDEPENDIENTE 7: GUÍAS Y MANUALES
         ======================================================================== */}
      <TarjetaModal
        abierto={modalActivo === 'manuales'}
        alCerrar={cerrarModales}
        titulo={manualActual ? 'Manual Técnico Oficial' : 'Biblioteca de Guías PDF'}
        subtitulo={manualActual ? manualActual.titulo : 'Selecciona el manual correspondiente a tu falla.'}
        ancho={manualActual ? 'max-w-sm' : 'max-w-lg'}
      >
        {manualActual ? (
          <div className="text-center space-y-4">
            <svg className="w-12 h-12 text-rose-500 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
            </svg>
            <p className="text-xs font-mono text-slate-600 bg-slate-100 p-3 rounded-xl break-all">
              {manualActual.pdfNombre || 'Sin archivo PDF adjunto'}
            </p>
            {manualActual.pdfUrl ? (
              <a
                href={manualActual.pdfUrl}
                target="_blank"
                rel="noreferrer"
                className="block w-full bg-rose-600 hover:bg-rose-700 text-white font-bold py-2.5 rounded-xl text-xs transition-colors duration-150 shadow-sm"
              >
                Abrir / Descargar PDF
              </a>
            ) : (
              <p className="text-[11px] text-slate-400">
                El administrador aún no ha subido el archivo descargable de esta guía.
              </p>
            )}
            <button
              type="button"
              onClick={cerrarModales}
              className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-2.5 rounded-xl text-xs transition-colors duration-150 cursor-pointer"
            >
              Cerrar
            </button>
          </div>
        ) : (
          <div className="space-y-2.5">
            {problemas.map((item) => (
              <div key={item.id} className="p-3.5 rounded-2xl border border-slate-200 bg-slate-50 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-900 truncate">{item.titulo}</p>
                  <p className="text-[11px] font-mono text-slate-500 truncate">{item.pdfNombre || 'Guía técnica'}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setManualActivo(item);
                    registrarEventoGA('ver_manual_pdf', { falla_id: item.id, titulo: item.titulo });
                  }}
                  className="shrink-0 px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-bold border border-rose-200 transition-colors duration-150 cursor-pointer"
                >
                  Ver PDF
                </button>
              </div>
            ))}
          </div>
        )}
      </TarjetaModal>

      {/* ========================================================================
          TARJETA INDEPENDIENTE 8: TALLERES CERTIFICADOS
         ======================================================================== */}
      <TarjetaModal
        abierto={modalActivo === 'talleres'}
        alCerrar={cerrarModales}
        titulo="Talleres Certificados"
        subtitulo="Centros verificados disponibles en la red FixMind."
        ancho="max-w-md"
      >
        <div className="space-y-3">
          <div className="p-4 border border-slate-200 rounded-2xl bg-slate-50 flex justify-between items-center gap-3">
            <div>
              <h4 className="font-bold text-sm text-slate-900">FixMind Centro Oficial</h4>
              <p className="text-xs text-slate-500">Av. Insurgentes Sur 1024, CDMX</p>
            </div>
            <span className="shrink-0 text-xs font-bold text-amber-700 bg-amber-100 px-2.5 py-1 rounded-full">4.9 ★</span>
          </div>
          <div className="p-4 border border-slate-200 rounded-2xl bg-slate-50 flex justify-between items-center gap-3">
            <div>
              <h4 className="font-bold text-sm text-slate-900">ElectroFix Sur</h4>
              <p className="text-xs text-slate-500">Eje Central Lázaro Cárdenas, CDMX</p>
            </div>
            <span className="shrink-0 text-xs font-bold text-amber-700 bg-amber-100 px-2.5 py-1 rounded-full">4.8 ★</span>
          </div>
        </div>
      </TarjetaModal>

    </div>
  );
}