import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

// Catálogo técnico garantizado en memoria (sin llamadas fallidas en Network)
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
    icon: 'fa-gamepad',
    colorIcon: 'bg-teal-100 text-teal-700',
    pdfNombre: 'Guia_Reparacion_Drift_Joystick.pdf',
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
    icon: 'fa-battery-empty',
    colorIcon: 'bg-amber-100 text-amber-700',
    pdfNombre: 'Diagnostico_Alimentacion_Controles.pdf',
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
    icon: 'fa-mobile-screen-button',
    colorIcon: 'bg-blue-100 text-blue-700',
    pdfNombre: 'Manual_Reemplazo_Display_OLED.pdf',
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
    icon: 'fa-bolt',
    colorIcon: 'bg-yellow-100 text-yellow-700',
    pdfNombre: 'Subplaca_Puerto_Carga_USB_C.pdf',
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
    icon: 'fa-headphones',
    colorIcon: 'bg-purple-100 text-purple-700',
    pdfNombre: 'Continuidad_Drivers_Auriculares.pdf',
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
    icon: 'fa-plug-circle-exclamation',
    colorIcon: 'bg-rose-100 text-rose-700',
    pdfNombre: 'Reemplazo_Microbaterias_TWS.pdf',
    videoUrl: 'https://www.youtube.com/results?search_query=cambiar+bateria+audifonos+bluetooth'
  }
];

// ================= RENDERIZADO DE ICONOS SVG VECTORIALES NATIVOS =================
const renderIconoSVG = (item) => {
  const id = String(item.id || '');
  const cat = (item.categoria || '').toLowerCase();

  // 1. Mandos y Controles (Joystick / Gamepad)
  if (id.includes('101') || (cat === 'controles' && !id.includes('102'))) {
    return (
      <svg className="w-6 h-6 text-teal-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 11h4m-2-2v4M15 11h.01M18 9h.01M4.5 15.5l1.5-6A3 3 0 019 7h6a3 3 0 013 2.5l1.5 6A2.5 2.5 0 0117 18a2.5 2.5 0 01-2.4-1.8L14 14H10l-.6 2.2A2.5 2.5 0 017 18a2.5 2.5 0 01-2.5-2.5z" />
      </svg>
    );
  }
  // 2. Control no enciende / Batería
  if (id.includes('102')) {
    return (
      <svg className="w-6 h-6 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <rect x="2" y="7" width="16" height="10" rx="2" strokeWidth="2" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M22 11v2M6 11h4" />
      </svg>
    );
  }
  // 3. Celulares / Pantalla OLED
  if (id.includes('201') || (cat === 'celulares' && !id.includes('202'))) {
    return (
      <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <rect x="5" y="2" width="14" height="20" rx="3" strokeWidth="2" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5h2M12 18h.01" />
      </svg>
    );
  }
  // 4. Puerto de Carga / Rayo USB-C
  if (id.includes('202')) {
    return (
      <svg className="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
      </svg>
    );
  }
  // 5. Audífonos Diadema / Pérdida de audio
  if (id.includes('301') || (cat === 'audifonos' && !id.includes('302'))) {
    return (
      <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 14v3a4 4 0 004 4h1a2 2 0 002-2v-3a2 2 0 00-2-2H4a1 1 0 00-1 1zm18 0v3a4 4 0 01-4 4h-1a2 2 0 01-2-2v-3a2 2 0 012-2h3a1 1 0 011 1zM3 14V9a9 9 0 0118 0v5" />
      </svg>
    );
  }
  // 6. Batería TWS / Bluetooth
  return (
    <svg className="w-6 h-6 text-rose-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2z" />
    </svg>
  );
};

export default function Home() {
  const navigate = useNavigate();
  const [categoria, setCategoria] = useState('all');
  const [busqueda, setBusqueda] = useState('');

  // ================= EFECTO MAGNÉTICO Y LUZ LÍQUIDA =================
  const [mouseOffset, setMouseOffset] = useState({ x: 0, y: 0, rotX: 0, rotY: 0 });
  const [luzPos, setLuzPos] = useState({ x: 0, y: 0 });
  const [enHover, setEnHover] = useState(false);

  const manejarMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    const centroX = rect.width / 2;
    const centroY = rect.height / 2;
    const normalX = (x - centroX) / centroX;
    const normalY = (y - centroY) / centroY;

    setMouseOffset({
      x: normalX * 12,
      y: normalY * 6,
      rotX: -normalY * 5,
      rotY: normalX * 6
    });
    setLuzPos({ x, y });
  };

  const reiniciarMouse = () => {
    setEnHover(false);
    setMouseOffset({ x: 0, y: 0, rotX: 0, rotY: 0 });
  };

  // ================= ESTADOS DE SESIÓN Y DATOS =================
  const [usuarioActivo, setUsuarioActivo] = useState(null);
  const [accionPendiente, setAccionPendiente] = useState(null); 
  const [problemas, setProblemas] = useState(CATALOGO_RESPALDO);
  
  // Mi Colección & Menú Perfil
  const [miColeccion, setMiColeccion] = useState([]);
  const [modalColeccion, setModalColeccion] = useState(false);
  const [menuPerfilAbierto, setMenuPerfilAbierto] = useState(false);

  // Ficha Técnica (Vista Detalle Expandida)
  const [fichaActiva, setFichaActiva] = useState(null);
  const [modalFicha, setModalFicha] = useState(false);

  // Modales de Reparación y Guías
  const [modalAgendar, setModalAgendar] = useState(false);
  const [problemaSeleccionado, setProblemaSeleccionado] = useState('');
  const [modalManuales, setModalManuales] = useState(false);
  const [manualActivo, setManualActivo] = useState(null);
  const [modalTalleres, setModalTalleres] = useState(false);

  // ================= MODAL FULL-SCREEN AUTH =================
  const [modalAuthCompleto, setModalAuthCompleto] = useState(false);
  const [modoAuth, setModoAuth] = useState('login'); // 'login' | 'registro'
  const [tipoCuenta, setTipoCuenta] = useState('usuario'); // 'usuario' | 'taller'
  const [authError, setAuthError] = useState('');

  // Formulario Login
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });

  // Formulario Registro Usuario
  const [regUsuarioForm, setRegUsuarioForm] = useState({ nombre: '', email: '', password: '' });

  // Formulario Registro Taller
  const [regTallerForm, setRegTallerForm] = useState({
    rfc: '',
    nombreTaller: '',
    email: '',
    password: '',
    especialidades: ['Controles'],
    herramientas: '',
    experiencia: '',
    fotos: null
  });

  // ================= CARGA INICIAL =================
  useEffect(() => {
    const sesion = localStorage.getItem('fixmind_user');
    if (sesion) {
      try {
        setUsuarioActivo(JSON.parse(sesion));
      } catch (e) {
        localStorage.removeItem('fixmind_user');
      }
    }

    setProblemas(CATALOGO_RESPALDO);

    const coleccionGuardada = localStorage.getItem('fixmind_mi_coleccion');
    if (coleccionGuardada) {
      try {
        setMiColeccion(JSON.parse(coleccionGuardada));
      } catch (e) {
        localStorage.removeItem('fixmind_mi_coleccion');
        setMiColeccion([]);
      }
    }
  }, []);

  // ================= ACCIONES DE COLECCIÓN =================
  const guardarEnColeccion = (item) => {
    const existe = miColeccion.some(c => c.id === item.id);
    if (existe) {
      alert('Este elemento ya está guardado en Tu Colección.');
      return;
    }
    const nuevaColeccion = [...miColeccion, item];
    setMiColeccion(nuevaColeccion);
    localStorage.setItem('fixmind_mi_coleccion', JSON.stringify(nuevaColeccion));
    alert(`"${item.titulo}" se guardó en tu colección.`);
  };

  const eliminarDeColeccion = (id) => {
    const nuevaColeccion = miColeccion.filter(c => c.id !== id);
    setMiColeccion(nuevaColeccion);
    localStorage.setItem('fixmind_mi_coleccion', JSON.stringify(nuevaColeccion));
  };

  const intentarGuardarColeccion = (item) => {
    if (!usuarioActivo) {
      setAccionPendiente({ tipo: 'guardar_coleccion', payload: item });
      setAuthError('');
      setModalAuthCompleto(true);
    } else {
      guardarEnColeccion(item);
    }
  };

  const intentarAgendar = (titulo) => {
    if (!usuarioActivo) {
      setAccionPendiente({ tipo: 'agendar', payload: titulo });
      setAuthError('');
      setModalAuthCompleto(true);
    } else {
      setProblemaSeleccionado(titulo);
      setModalAgendar(true);
    }
  };

  // ================= AUTH HANDLERS =================
  const handleToggleEspecialidad = (esp) => {
    const actuales = regTallerForm.especialidades;
    if (actuales.includes(esp)) {
      setRegTallerForm({ ...regTallerForm, especialidades: actuales.filter(e => e !== esp) });
    } else {
      setRegTallerForm({ ...regTallerForm, especialidades: [...actuales, esp] });
    }
  };

  const finalizarSesion = (usuarioInfo) => {
    setUsuarioActivo(usuarioInfo);
    localStorage.setItem('fixmind_user', JSON.stringify(usuarioInfo));
    setModalAuthCompleto(false);
    setAuthError('');

    if (accionPendiente?.tipo === 'agendar') {
      setProblemaSeleccionado(accionPendiente.payload);
      setModalAgendar(true);
    } else if (accionPendiente?.tipo === 'guardar_coleccion') {
      guardarEnColeccion(accionPendiente.payload);
    }
    setAccionPendiente(null);
  };

  const procesarLogin = (e) => {
    e.preventDefault();
    setAuthError('');

    if (tipoCuenta === 'usuario') {
      const clientesDB = JSON.parse(localStorage.getItem('fixmind_clientes_db')) || [];
      const user = clientesDB.find(u => u.email === loginForm.email);
      if (!user) {
        setAuthError('Usuario no encontrado. Crea una cuenta primero.');
        return;
      }
      if (user.password !== loginForm.password) {
        setAuthError('Contraseña incorrecta.');
        return;
      }
      finalizarSesion({ id_usuario: user.id_usuario, nombre: user.nombre, email: user.email, rol: 'cliente' });
    } else {
      const talleresDB = JSON.parse(localStorage.getItem('fixmind_talleres_db')) || [];
      const taller = talleresDB.find(t => t.email === loginForm.email);
      if (!taller) {
        if (loginForm.email === 'contacto@electrofix.com' && loginForm.password === '123456') {
          finalizarSesion({ id_usuario: 'TEC-SUR-01', nombre: 'ElectroFix Sur', email: loginForm.email, rol: 'tech' });
          return;
        }
        setAuthError('Taller no encontrado o solicitud en revisión.');
        return;
      }
      if (taller.password !== loginForm.password) {
        setAuthError('Contraseña incorrecta.');
        return;
      }
      finalizarSesion({ id_usuario: taller.rfc, nombre: taller.nombreTaller, email: taller.email, rol: 'tech' });
    }
  };

  const procesarRegistroUsuario = (e) => {
    e.preventDefault();
    setAuthError('');
    let clientesDB = JSON.parse(localStorage.getItem('fixmind_clientes_db')) || [];
    if (clientesDB.some(u => u.email === regUsuarioForm.email)) {
      setAuthError('Este correo ya está registrado.');
      return;
    }
    const nuevo = {
      id_usuario: 'CLI-' + Date.now().toString().slice(-4),
      nombre: regUsuarioForm.nombre,
      email: regUsuarioForm.email,
      password: regUsuarioForm.password,
      rol: 'cliente'
    };
    clientesDB.push(nuevo);
    localStorage.setItem('fixmind_clientes_db', JSON.stringify(clientesDB));
    finalizarSesion(nuevo);
  };

  const procesarRegistroTaller = (e) => {
    e.preventDefault();
    setAuthError('');
    let talleresDB = JSON.parse(localStorage.getItem('fixmind_talleres_db')) || [];
    if (talleresDB.some(t => t.email === regTallerForm.email)) {
      setAuthError('Este correo de taller ya está registrado.');
      return;
    }
    const nuevoTaller = {
      rfc: regTallerForm.rfc || 'TEC-' + Date.now().toString().slice(-4),
      nombreTaller: regTallerForm.nombreTaller,
      email: regTallerForm.email,
      password: regTallerForm.password || '123456',
      especialidades: regTallerForm.especialidades,
      herramientas: regTallerForm.herramientas,
      experiencia: regTallerForm.experiencia,
      rol: 'tech'
    };
    talleresDB.push(nuevoTaller);
    localStorage.setItem('fixmind_talleres_db', JSON.stringify(talleresDB));
    alert('¡Solicitud de registro enviada con éxito! Accediendo como taller verificado.');
    finalizarSesion({ id_usuario: nuevoTaller.rfc, nombre: nuevoTaller.nombreTaller, email: nuevoTaller.email, rol: 'tech' });
  };

  // Filtro de catálogo
  const problemasFiltrados = problemas.filter((p) => {
    const catItem = (p.categoria || '').toLowerCase();
    const coincideCat = categoria === 'all' || catItem === categoria.toLowerCase();
    const texto = (busqueda || '').toLowerCase();
    return coincideCat && (p.titulo.toLowerCase().includes(texto) || p.desc.toLowerCase().includes(texto) || String(p.id).toLowerCase().includes(texto));
  });

  // ================= CÁLCULO DE LUZ DINÁMICA (PROGRESO EN TIEMPO REAL) =================
  const calcularProgresoAuth = () => {
    if (modoAuth === 'login') {
      let p = 0;
      if (loginForm.email.trim().length > 3 && loginForm.email.includes('@')) p += 50;
      if (loginForm.password.trim().length >= 4) p += 50;
      return p;
    }
    if (modoAuth === 'registro' && tipoCuenta === 'usuario') {
      let p = 0;
      if (regUsuarioForm.nombre.trim().length >= 3) p += 33.3;
      if (regUsuarioForm.email.trim().length > 3 && regUsuarioForm.email.includes('@')) p += 33.3;
      if (regUsuarioForm.password.trim().length >= 4) p += 33.4;
      return Math.round(p);
    }
    if (modoAuth === 'registro' && tipoCuenta === 'taller') {
      let completados = 0;
      if (regTallerForm.rfc.trim().length >= 3) completados++;
      if (regTallerForm.nombreTaller.trim().length >= 2) completados++;
      if (regTallerForm.email.trim().length > 3 && regTallerForm.email.includes('@')) completados++;
      if (regTallerForm.password.trim().length >= 4) completados++;
      if (regTallerForm.herramientas.trim().length >= 3) completados++;
      if (regTallerForm.experiencia.trim().length >= 3) completados++;
      return Math.round((completados / 6) * 100);
    }
    return 0;
  };

  const progresoLuz = calcularProgresoAuth();

  return (
    <div className="w-full min-h-screen flex flex-col text-slate-800 bg-slate-50 font-sans selection:bg-teal-500 selection:text-white">
      
      {/* ================= BARRA FLOTANTE LIQUID GLASS INTERACTIVA ================= */}
      <div className="fixed top-4 inset-x-0 mx-auto w-[94%] max-w-6xl z-40" style={{ perspective: '1000px' }}>
        <header
          onMouseEnter={() => setEnHover(true)}
          onMouseMove={manejarMouseMove}
          onMouseLeave={reiniciarMouse}
          style={{
            transform: enHover 
              ? `translate3d(${mouseOffset.x}px, ${mouseOffset.y}px, 0) rotateX(${mouseOffset.rotX}deg) rotateY(${mouseOffset.rotY}deg)` 
              : 'translate3d(0, 0, 0) rotateX(0deg) rotateY(0deg)',
            transition: enHover ? 'transform 0.08s ease-out' : 'transform 0.4s cubic-bezier(0.2, 0.8, 0.2, 1)',
            transformStyle: 'preserve-3d'
          }}
          className="relative w-full bg-white/70 backdrop-blur-2xl border border-white/80 shadow-[0_12px_36px_-6px_rgba(15,23,42,0.12)] rounded-full px-5 sm:px-7 py-3 flex items-center justify-between overflow-hidden cursor-default"
        >
          {/* Destello de luz líquida especular que persigue al cursor */}
          <div
            className="pointer-events-none absolute inset-0 rounded-full transition-opacity duration-300"
            style={{
              opacity: enHover ? 1 : 0,
              background: `radial-gradient(320px circle at ${luzPos.x}px ${luzPos.y}px, rgba(255, 255, 255, 0.7), transparent 70%)`
            }}
          />

          {/* Logo FixMind con SVG vectorial nativo de alta resolución */}
          <div className="relative z-10 flex items-center gap-3 cursor-pointer select-none group" onClick={() => navigate('/')}>
            <div className="w-10 h-10 rounded-full bg-slate-900 flex items-center justify-center shadow-md shadow-teal-500/20 group-hover:scale-105 transition-transform">
              <svg width="24" height="24" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
                <defs>
                  <linearGradient id="logoGrad" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#2dd4bf" />
                    <stop offset="0.5" stopColor="#06b6d4" />
                    <stop offset="1" stopColor="#3b82f6" />
                  </linearGradient>
                </defs>
                {/* Chip Central */}
                <rect x="13" y="13" width="14" height="14" rx="3.5" fill="url(#logoGrad)" />
                {/* Núcleo interno de hardware */}
                <circle cx="20" cy="20" r="3" fill="#0f172a" />
                {/* Pistas de circuitos de diagnóstico */}
                <line x1="20" y1="4" x2="20" y2="13" stroke="#2dd4bf" strokeWidth="2.5" strokeLinecap="round" />
                <line x1="20" y1="27" x2="20" y2="36" stroke="#2dd4bf" strokeWidth="2.5" strokeLinecap="round" />
                <line x1="4" y1="20" x2="13" y2="20" stroke="#06b6d4" strokeWidth="2.5" strokeLinecap="round" />
                <line x1="27" y1="20" x2="36" y2="20" stroke="#3b82f6" strokeWidth="2.5" strokeLinecap="round" />
                {/* Nodos de conexión */}
                <circle cx="20" cy="4" r="2" fill="#2dd4bf" />
                <circle cx="20" cy="36" r="2" fill="#2dd4bf" />
                <circle cx="4" cy="20" r="2" fill="#06b6d4" />
                <circle cx="36" cy="20" r="2" fill="#3b82f6" />
              </svg>
            </div>
            <span className="text-lg font-black tracking-tight text-slate-900 group-hover:text-teal-600 transition-colors">
              FixMind
            </span>
          </div>

          {/* Enlaces de Navegación */}
          <nav className="relative z-10 hidden md:flex items-center gap-7 text-xs font-bold text-slate-600">
            <button onClick={() => document.getElementById('diagnostico').scrollIntoView({ behavior: 'smooth' })} className="hover:text-teal-600 transition-colors">Diagnóstico</button>
            <button onClick={() => setModalManuales(true)} className="hover:text-teal-600 transition-colors">Guías y Manuales</button>
            <button onClick={() => setModalTalleres(true)} className="hover:text-teal-600 transition-colors">Talleres Certificados</button>
          </nav>

          {/* Acciones & Estado de Usuario */}
          <div className="relative z-10 flex items-center gap-2.5">
            {usuarioActivo ? (
              <div className="flex items-center gap-2.5">
                {/* Mi Colección */}
                <button
                  onClick={() => setModalColeccion(true)}
                  className="bg-teal-500/10 hover:bg-teal-500/20 text-teal-800 border border-teal-500/20 px-3.5 py-1.5 rounded-full text-xs font-bold transition flex items-center gap-1.5 shadow-sm active:scale-95 cursor-pointer"
                >
                  <svg className="w-3.5 h-3.5 text-teal-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
                  </svg>
                  <span className="hidden sm:inline">Mi Colección</span>
                  <span className="bg-teal-600 text-white text-[10px] px-1.5 py-0.2 rounded-full font-mono">{miColeccion.length}</span>
                </button>

                {/* Botón interactivo de Usuario */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setMenuPerfilAbierto(!menuPerfilAbierto)}
                    className="flex items-center gap-2 bg-white/80 hover:bg-white backdrop-blur-md px-3.5 py-1.5 rounded-full border border-slate-200/90 text-xs font-bold text-slate-800 transition-all shadow-xs hover:shadow-md cursor-pointer select-none"
                  >
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                    <span className="max-w-[100px] truncate">{usuarioActivo.nombre}</span>
                    <svg className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${menuPerfilAbierto ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>

                  {/* Menú Flotante Liquid Glass */}
                  {menuPerfilAbierto && (
                    <div className="absolute right-0 mt-3 w-72 bg-white/95 backdrop-blur-2xl border border-white/90 rounded-3xl p-4 shadow-[0_20px_50px_rgba(15,23,42,0.18)] z-50 animate-fade-in ring-1 ring-slate-900/5">
                      <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
                        <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-teal-500 to-emerald-400 flex items-center justify-center text-white shadow-md shadow-teal-500/20 shrink-0">
                          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                          </svg>
                        </div>
                        <div className="overflow-hidden">
                          <h4 className="font-extrabold text-sm text-slate-900 truncate">{usuarioActivo.nombre}</h4>
                          <p className="text-[11px] text-slate-500 truncate">{usuarioActivo.email || 'usuario@fixmind.com'}</p>
                        </div>
                      </div>

                      <div className="py-3 space-y-2 text-xs">
                        <div className="flex justify-between items-center bg-slate-50/80 p-2 rounded-xl border border-slate-100">
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Tipo de Cuenta</span>
                          <span className="font-extrabold text-teal-700 bg-teal-50 px-2 py-0.5 rounded-md border border-teal-200 capitalize">
                            {usuarioActivo.rol || 'Cliente'}
                          </span>
                        </div>
                        <div className="flex justify-between items-center bg-slate-50/80 p-2 rounded-xl border border-slate-100">
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">ID de Usuario</span>
                          <span className="font-mono text-[11px] font-bold text-slate-700">
                            {usuarioActivo.id_usuario || 'CLI-01'}
                          </span>
                        </div>
                        <div className="flex justify-between items-center bg-slate-50/80 p-2 rounded-xl border border-slate-100">
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">En Colección</span>
                          <span className="font-bold text-slate-700">
                            {miColeccion.length} guardados
                          </span>
                        </div>
                      </div>

                      <div className="pt-2 border-t border-slate-100 flex flex-col gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setMenuPerfilAbierto(false);
                            setModalColeccion(true);
                          }}
                          className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-bold text-slate-700 hover:text-teal-700 hover:bg-teal-50/80 rounded-xl transition cursor-pointer"
                        >
                          <svg className="w-4 h-4 text-teal-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
                          </svg>
                          Ver Mi Colección ({miColeccion.length})
                        </button>

                        {usuarioActivo.rol !== 'cliente' && usuarioActivo.rol !== 'usuario' && (
                          <button
                            type="button"
                            onClick={() => {
                              setMenuPerfilAbierto(false);
                              navigate(usuarioActivo.rol === 'admin' ? '/admin' : '/tech/dashboard');
                            }}
                            className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-bold text-slate-700 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition cursor-pointer"
                          >
                            <svg className="w-4 h-4 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                            Panel de Control
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => {
                            localStorage.removeItem('fixmind_user');
                            setUsuarioActivo(null);
                            setMenuPerfilAbierto(false);
                          }}
                          className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 rounded-xl transition cursor-pointer"
                        >
                          <svg className="w-4 h-4 text-rose-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                          </svg>
                          Cerrar Sesión
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setModoAuth('login');
                  setModalAuthCompleto(true);
                }}
                className="bg-slate-900 hover:bg-teal-600 text-white px-5 py-2 rounded-full text-xs font-bold transition-all shadow-md hover:shadow-teal-500/20 active:scale-95 flex items-center gap-2 cursor-pointer"
              >
                <svg className="w-3.5 h-3.5 text-teal-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                <span>Iniciar Sesión / Registrarse</span>
              </button>
            )}
          </div>
        </header>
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
              type="text" value={busqueda} onChange={(e) => setBusqueda(e.target.value)}
              className="block w-full pl-12 pr-4 py-3.5 rounded-2xl text-slate-900 bg-white/95 backdrop-blur-sm border-0 shadow-2xl focus:ring-4 focus:ring-teal-500 outline-none text-sm font-medium"
              placeholder="Buscar por ID (ej. FIX-101), Nombre o Componente..."
            />
          </div>
        </div>
      </section>

      {/* ================= TARJETAS LIQUID GLASS CON OLAS INTERACTIVAS ================= */}
      <main id="diagnostico" className="w-full flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 relative">
        <style>{`
          @keyframes flujoOla {
            0% { transform: translateX(0); }
            100% { transform: translateX(-50%); }
          }
          .anim-olas {
            display: flex;
            width: 200%;
            animation: flujoOla 7s linear infinite;
          }
        `}</style>

        {/* Botones de filtro de categorías */}
        <div className="flex justify-center gap-2 mb-8 flex-wrap">
          {['all', 'controles', 'celulares', 'audifonos'].map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoria(cat)}
              className={`px-4 py-1.5 rounded-full border text-xs font-semibold capitalize transition cursor-pointer ${
                categoria === cat
                  ? 'border-teal-500 bg-teal-50 text-teal-700 shadow-sm'
                  : 'bg-white/80 border-slate-300 text-slate-600 hover:bg-white'
              }`}
            >
              {cat === 'all' ? 'Todos' : cat}
            </button>
          ))}
        </div>

        {/* Cuadrícula de tarjetas */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {problemasFiltrados.map((item) => (
            <div
              key={item.id}
              className="group relative bg-white/70 backdrop-blur-xl border border-white/90 rounded-3xl p-6 shadow-[0_10px_30px_rgba(15,23,42,0.05)] hover:shadow-[0_20px_45px_rgba(45,212,191,0.18)] hover:border-teal-400/60 hover:bg-white/90 transition-all duration-500 flex flex-col justify-between overflow-hidden cursor-pointer"
            >
              {/* Reflejo de cristal superior (Liquid Glass) */}
              <div className="pointer-events-none absolute -top-12 -left-12 w-40 h-40 bg-gradient-to-br from-white/90 via-white/30 to-transparent rounded-full blur-xl group-hover:scale-150 transition-transform duration-700" />

              {/* Efecto de olas de fondo que se activa al pasar el mouse */}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 overflow-hidden opacity-0 group-hover:opacity-100 transition-opacity duration-700 z-0">
                <div className="anim-olas text-teal-500/10 fill-current h-full">
                  <svg viewBox="0 0 600 120" preserveAspectRatio="none" className="w-1/2 h-full shrink-0">
                    <path d="M0,45 C150,95 300,10 450,55 C520,75 560,30 600,45 L600,120 L0,120 Z" />
                  </svg>
                  <svg viewBox="0 0 600 120" preserveAspectRatio="none" className="w-1/2 h-full shrink-0">
                    <path d="M0,45 C150,95 300,10 450,55 C520,75 560,30 600,45 L600,120 L0,120 Z" />
                  </svg>
                </div>
              </div>

              {/* Contenido superior de la tarjeta */}
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-4">
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform duration-300 ${item.colorIcon || 'bg-teal-50'}`}>
                    {renderIconoSVG(item)}
                  </div>
                  <span className="font-mono text-xs font-bold text-teal-700 bg-teal-50/90 border border-teal-200/80 px-2.5 py-0.5 rounded-full shadow-xs">
                    ID: {item.id}
                  </span>
                </div>

                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  {item.badge || 'Equipo'}
                </span>
                <h3 className="text-lg font-black text-slate-900 mb-1.5 group-hover:text-teal-700 transition-colors">
                  {item.titulo}
                </h3>
                <p className="text-slate-500 text-xs line-clamp-2 leading-relaxed">
                  {item.desc}
                </p>

                {/* Ventana con información técnica extra en hover */}
                <div className="max-h-0 opacity-0 group-hover:max-h-48 group-hover:opacity-100 overflow-hidden transition-all duration-500 ease-in-out mt-1">
                  <div className="pt-3 pb-1 border-t border-slate-100/80 space-y-2">
                    <div className="grid grid-cols-3 gap-1.5 text-center">
                      <div className="bg-slate-50/90 backdrop-blur-sm p-1.5 rounded-xl border border-slate-200/50">
                        <span className="text-[9px] uppercase font-bold text-slate-400 block">Dificultad</span>
                        <span className="text-[11px] font-extrabold text-teal-700">{item.dificultad || 'Media'}</span>
                      </div>
                      <div className="bg-slate-50/90 backdrop-blur-sm p-1.5 rounded-xl border border-slate-200/50">
                        <span className="text-[9px] uppercase font-bold text-slate-400 block">Tiempo</span>
                        <span className="text-[11px] font-extrabold text-slate-700">{item.tiempoRep || '30 min'}</span>
                      </div>
                      <div className="bg-slate-50/90 backdrop-blur-sm p-1.5 rounded-xl border border-slate-200/50">
                        <span className="text-[9px] uppercase font-bold text-slate-400 block">Voltaje</span>
                        <span className="text-[11px] font-extrabold text-amber-600">{item.voltaje || '3.3V'}</span>
                      </div>
                    </div>
                    <div className="bg-slate-50/90 p-2 rounded-xl border border-slate-200/50 text-[11px] text-slate-600 flex items-center gap-1.5">
                      <svg className="w-3.5 h-3.5 text-teal-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                      </svg>
                      <span className="truncate">{item.herramientas || 'Destornilladores y Multímetro'}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Botones de acción inferiores */}
              <div className="pt-4 border-t border-slate-100 flex flex-col gap-2 relative z-10">
                <button
                  type="button"
                  onClick={() => { setFichaActiva(item); setModalFicha(true); }}
                  className="w-full bg-slate-900 hover:bg-slate-800 text-white py-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
                >
                  <svg className="w-3.5 h-3.5 text-teal-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  Ver Ficha Técnica
                </button>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => { setManualActivo(item); setModalManuales(true); }}
                    className="py-1.5 text-xs font-semibold bg-white/80 hover:bg-white border border-slate-200/80 rounded-xl text-slate-700 flex items-center justify-center gap-1 transition cursor-pointer"
                  >
                    <svg className="w-3.5 h-3.5 text-rose-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                    </svg>
                    PDF
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (item.videoUrl) window.open(item.videoUrl, '_blank');
                      else window.open(`https://www.youtube.com/results?search_query=reparar+${encodeURIComponent(item.titulo)}`, '_blank');
                    }}
                    className="py-1.5 text-xs font-semibold bg-white/80 hover:bg-white border border-slate-200/80 rounded-xl text-slate-700 flex items-center justify-center gap-1 transition cursor-pointer"
                  >
                    <svg className="w-3.5 h-3.5 text-red-600" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
                    </svg>
                    Video
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => intentarAgendar(item.titulo)}
                  className="w-full bg-teal-600 hover:bg-teal-700 text-white py-2 rounded-xl text-xs font-bold transition shadow-sm cursor-pointer"
                >
                  Agendar Reparación
                </button>
              </div>
            </div>
          ))}
        </div>
      </main>

      {/* ================= MODAL FULL-SCREEN: AUTENTICACIÓN Y REGISTRO ================= */}
      {modalAuthCompleto && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-2xl flex flex-col items-center justify-start sm:justify-center p-4 sm:p-6 overflow-y-auto animate-fade-in">
          
          {/* Botón X único en círculo flotante con efecto Liquid Glass */}
          <button 
            type="button"
            onClick={() => setModalAuthCompleto(false)}
            className="fixed top-6 right-6 w-12 h-12 rounded-full bg-white/20 hover:bg-white/30 text-white flex items-center justify-center transition-all duration-300 backdrop-blur-xl border border-white/30 z-50 shadow-2xl cursor-pointer hover:scale-110 group"
            title="Cerrar ventana"
          >
            <svg className="w-6 h-6 text-white stroke-[2.5] transition-transform duration-300 group-hover:rotate-90" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>

          <div 
            style={{
              boxShadow: `0 25px 50px -12px rgba(15, 23, 42, 0.4), 0 0 ${progresoLuz * 0.4}px rgba(45, 212, 191, ${progresoLuz / 130})`
            }}
            className="relative w-full max-w-xl bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-9 my-8 shadow-2xl overflow-hidden transition-all duration-500"
          >
            {/* Header del Modal */}
            <div className="text-center mb-5">
              <div className="inline-flex items-center gap-2 mb-1.5">
                <span className="text-2xl font-black text-slate-900 tracking-tight">FixMind</span>
                {tipoCuenta === 'taller' && (
                  <span className="text-[11px] font-bold text-teal-800 bg-teal-100 px-2.5 py-0.5 rounded-full border border-teal-200">
                    Red de Talleres
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                {modoAuth === 'login' 
                  ? 'Identifícate para agendar o acceder a tu colección.' 
                  : (tipoCuenta === 'taller' 
                      ? 'Registra tu taller, recibe validación y comienza a recibir diagnósticos.' 
                      : 'Crea tu cuenta de usuario para almacenar fallas y gestionar citas.')}
              </p>
            </div>

            {/* Haz de luz líquida dinámico */}
            <div className="w-full mb-6">
              <div className="flex justify-between items-center mb-1.5 px-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  {progresoLuz === 100 ? 'Listo para continuar' : 'Completando información'}
                </span>
                <span className="text-xs font-mono font-bold text-teal-600">{progresoLuz}%</span>
              </div>
              <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden p-0.5 border border-slate-200/60 shadow-inner">
                <div 
                  className="h-full rounded-full bg-gradient-to-r from-teal-500 via-cyan-400 to-emerald-400 transition-all duration-300 shadow-[0_0_12px_rgba(45,212,191,0.85)]"
                  style={{ width: `${progresoLuz}%` }}
                />
              </div>
            </div>

            {/* Selector: Iniciar Sesión vs Crear Cuenta */}
            <div className="flex bg-slate-100 p-1 rounded-2xl mb-5">
              <button
                type="button"
                onClick={() => { setModoAuth('login'); setAuthError(''); }}
                className={`flex-1 py-2 text-xs font-bold rounded-xl transition cursor-pointer ${modoAuth === 'login' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
              >
                Iniciar Sesión
              </button>
              <button
                type="button"
                onClick={() => { setModoAuth('registro'); setAuthError(''); }}
                className={`flex-1 py-2 text-xs font-bold rounded-xl transition cursor-pointer ${modoAuth === 'registro' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
              >
                Crear Cuenta
              </button>
            </div>

            {/* Selector de Perfil con Iconos SVG Nativos */}
            <div className="grid grid-cols-2 gap-3 mb-6">
              <button
                type="button"
                onClick={() => { setTipoCuenta('usuario'); setAuthError(''); }}
                className={`p-3 rounded-2xl border text-left transition flex items-center gap-3 cursor-pointer ${tipoCuenta === 'usuario' ? 'border-teal-500 bg-teal-50/70 ring-2 ring-teal-500/20' : 'border-slate-200 bg-white hover:bg-slate-50'}`}
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${tipoCuenta === 'usuario' ? 'bg-teal-600 text-white shadow-sm' : 'bg-slate-100 text-slate-500'}`}>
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
                className={`p-3 rounded-2xl border text-left transition flex items-center gap-3 cursor-pointer ${tipoCuenta === 'taller' ? 'border-teal-500 bg-teal-50/70 ring-2 ring-teal-500/20' : 'border-slate-200 bg-white hover:bg-slate-50'}`}
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${tipoCuenta === 'taller' ? 'bg-teal-600 text-white shadow-sm' : 'bg-slate-100 text-slate-500'}`}>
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

            {/* Alerta de Error */}
            {authError && (
              <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-center gap-2">
                <svg className="w-4 h-4 text-rose-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>{authError}</span>
              </div>
            )}

            {/* ================= FORMULARIO A: LOGIN ================= */}
            {modoAuth === 'login' && (
              <form onSubmit={procesarLogin} className="space-y-4">
                <div>
                  <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1.5">Correo Electrónico</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207" />
                      </svg>
                    </span>
                    <input
                      type="email"
                      required
                      placeholder="tu@correo.com"
                      value={loginForm.email}
                      onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                      className="w-full border border-slate-200 rounded-xl pl-10 pr-3.5 py-3 text-sm bg-slate-50/70 outline-none focus:ring-2 focus:ring-teal-500 focus:bg-white transition"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1.5">Contraseña</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                      </svg>
                    </span>
                    <input
                      type="password"
                      required
                      placeholder="Contraseña"
                      value={loginForm.password}
                      onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                      className="w-full border border-slate-200 rounded-xl pl-10 pr-3.5 py-3 text-sm bg-slate-50/70 outline-none focus:ring-2 focus:ring-teal-500 focus:bg-white transition"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full bg-[#0d9488] hover:bg-[#0f766e] text-white py-3.5 rounded-xl font-bold text-sm shadow-md hover:shadow-teal-500/25 transition-all mt-2 cursor-pointer"
                >
                  Entrar
                </button>

                <div className="text-center pt-2">
                  <span 
                    onClick={() => { setModoAuth('registro'); setAuthError(''); }}
                    className="text-xs text-teal-700 hover:text-teal-900 font-bold cursor-pointer"
                  >
                    ¿Nuevo {tipoCuenta === 'usuario' ? 'usuario' : 'taller'}? Crea una cuenta
                  </span>
                </div>
              </form>
            )}

            {/* ================= FORMULARIO B: REGISTRO USUARIO ================= */}
            {modoAuth === 'registro' && tipoCuenta === 'usuario' && (
              <form onSubmit={procesarRegistroUsuario} className="space-y-4">
                <div>
                  <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1.5">Nombre Completo</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                    </span>
                    <input
                      type="text"
                      required
                      placeholder="Tu Nombre Completo"
                      value={regUsuarioForm.nombre}
                      onChange={(e) => setRegUsuarioForm({ ...regUsuarioForm, nombre: e.target.value })}
                      className="w-full border border-slate-200 rounded-xl pl-10 pr-3.5 py-3 text-sm bg-slate-50/70 outline-none focus:ring-2 focus:ring-teal-500 focus:bg-white transition"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1.5">Correo Electrónico</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207" />
                      </svg>
                    </span>
                    <input
                      type="email"
                      required
                      placeholder="tu@correo.com"
                      value={regUsuarioForm.email}
                      onChange={(e) => setRegUsuarioForm({ ...regUsuarioForm, email: e.target.value })}
                      className="w-full border border-slate-200 rounded-xl pl-10 pr-3.5 py-3 text-sm bg-slate-50/70 outline-none focus:ring-2 focus:ring-teal-500 focus:bg-white transition"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1.5">Contraseña</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                      </svg>
                    </span>
                    <input
                      type="password"
                      required
                      placeholder="Crea tu contraseña"
                      value={regUsuarioForm.password}
                      onChange={(e) => setRegUsuarioForm({ ...regUsuarioForm, password: e.target.value })}
                      className="w-full border border-slate-200 rounded-xl pl-10 pr-3.5 py-3 text-sm bg-slate-50/70 outline-none focus:ring-2 focus:ring-teal-500 focus:bg-white transition"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full bg-[#0d9488] hover:bg-[#0f766e] text-white py-3.5 rounded-xl font-bold text-sm shadow-md hover:shadow-teal-500/25 transition-all mt-2 cursor-pointer"
                >
                  Registrarse como Usuario
                </button>

                <div className="text-center pt-2">
                  <span 
                    onClick={() => { setModoAuth('login'); setAuthError(''); }}
                    className="text-xs text-teal-700 hover:text-teal-900 font-bold cursor-pointer"
                  >
                    ¿Ya tienes cuenta? Inicia sesión
                  </span>
                </div>
              </form>
            )}

            {/* ================= FORMULARIO C: REGISTRO TALLER ================= */}
            {modoAuth === 'registro' && tipoCuenta === 'taller' && (
              <form onSubmit={procesarRegistroTaller} className="space-y-4 max-h-[60vh] overflow-y-auto pr-1">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">ID Único Técnico / RFC</label>
                    <input
                      type="text"
                      required
                      placeholder="Ej: TEC-SUR-01"
                      value={regTallerForm.rfc}
                      onChange={(e) => setRegTallerForm({ ...regTallerForm, rfc: e.target.value })}
                      className="w-full border border-slate-200 rounded-xl p-2.5 text-xs bg-slate-50/70 outline-none focus:ring-2 focus:ring-teal-500 focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Nombre Comercial del Taller</label>
                    <input
                      type="text"
                      required
                      placeholder="Ej. ElectroFix Sur"
                      value={regTallerForm.nombreTaller}
                      onChange={(e) => setRegTallerForm({ ...regTallerForm, nombreTaller: e.target.value })}
                      className="w-full border border-slate-200 rounded-xl p-2.5 text-xs bg-slate-50/70 outline-none focus:ring-2 focus:ring-teal-500 focus:bg-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Correo de Contacto</label>
                    <input
                      type="email"
                      required
                      placeholder="contacto@electrofix.com"
                      value={regTallerForm.email}
                      onChange={(e) => setRegTallerForm({ ...regTallerForm, email: e.target.value })}
                      className="w-full border border-slate-200 rounded-xl p-2.5 text-xs bg-slate-50/70 outline-none focus:ring-2 focus:ring-teal-500 focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Contraseña de Acceso</label>
                    <input
                      type="password"
                      required
                      placeholder="Contraseña"
                      value={regTallerForm.password}
                      onChange={(e) => setRegTallerForm({ ...regTallerForm, password: e.target.value })}
                      className="w-full border border-slate-200 rounded-xl p-2.5 text-xs bg-slate-50/70 outline-none focus:ring-2 focus:ring-teal-500 focus:bg-white"
                    />
                  </div>
                </div>

                {/* Especialidades */}
                <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-2">¿En qué te especializas?</span>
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

                {/* Textareas */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Herramientas Principales</label>
                    <textarea
                      rows={2}
                      placeholder="Cautín JBC, Estación de calor..."
                      value={regTallerForm.herramientas}
                      onChange={(e) => setRegTallerForm({ ...regTallerForm, herramientas: e.target.value })}
                      className="w-full border border-slate-200 rounded-xl p-2.5 text-xs bg-slate-50/70 outline-none focus:ring-2 focus:ring-teal-500 focus:bg-white resize-none"
                    ></textarea>
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Experiencia / Referencias</label>
                    <textarea
                      rows={2}
                      placeholder="5 años en microelectrónica..."
                      value={regTallerForm.experiencia}
                      onChange={(e) => setRegTallerForm({ ...regTallerForm, experiencia: e.target.value })}
                      className="w-full border border-slate-200 rounded-xl p-2.5 text-xs bg-slate-50/70 outline-none focus:ring-2 focus:ring-teal-500 focus:bg-white resize-none"
                    ></textarea>
                  </div>
                </div>

                {/* Dropzone de fotos */}
                <div className="border-2 border-dashed border-slate-200 hover:border-teal-400 rounded-2xl p-3.5 text-center bg-slate-50/50 cursor-pointer transition">
                  <svg className="w-6 h-6 text-slate-400 mx-auto mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                  </svg>
                  <p className="text-xs text-slate-600 font-medium">Haz clic para subir fotos del local o banco de trabajo</p>
                  <p className="text-[10px] text-slate-400">PNG o JPG hasta 10MB</p>
                </div>

                <button
                  type="submit"
                  className="w-full bg-slate-900 hover:bg-slate-800 text-white py-3.5 rounded-xl font-bold text-xs uppercase tracking-wider transition-all shadow-md mt-2 cursor-pointer"
                >
                  Enviar Solicitud de Registro
                </button>

                <div className="text-center pt-1">
                  <span 
                    onClick={() => { setModoAuth('login'); setAuthError(''); }}
                    className="text-xs text-teal-700 hover:text-teal-900 font-bold cursor-pointer"
                  >
                    ¿Ya tienes cuenta de taller? Inicia sesión
                  </span>
                </div>
              </form>
            )}

          </div>
        </div>
      )}

      {/* ================= MODAL: FICHA TÉCNICA ================= */}
      {modalFicha && fichaActiva && (
        <div className="fixed inset-0 bg-slate-900/70 z-50 flex items-center justify-center backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full p-8 relative animate-fade-in">
            <button onClick={() => setModalFicha(false)} className="absolute top-5 right-6 text-slate-400 hover:text-slate-700 text-2xl font-bold cursor-pointer">×</button>
            
            <div className="flex items-center gap-4 border-b border-slate-100 pb-5 mb-5">
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-2xl ${fichaActiva.colorIcon}`}>
                {renderIconoSVG(fichaActiva)}
              </div>
              <div>
                <span className="text-xs font-mono font-bold text-teal-700 bg-teal-50 px-2.5 py-0.5 rounded-full border border-teal-200">ID: {fichaActiva.id}</span>
                <h3 className="text-xl font-extrabold text-slate-900 mt-1">{fichaActiva.titulo}</h3>
                <p className="text-xs text-slate-500 font-medium">Categoría: {fichaActiva.badge}</p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Diagnóstico Oficial</h4>
                <p className="text-sm text-slate-700 bg-slate-50 p-3 rounded-xl border border-slate-100">{fichaActiva.desc}</p>
              </div>
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Dificultad</span>
                  <span className="text-xs font-extrabold text-slate-800">{fichaActiva.dificultad || 'Media'}</span>
                </div>
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Tiempo Est.</span>
                  <span className="text-xs font-extrabold text-slate-800">{fichaActiva.tiempoRep || '30 mins'}</span>
                </div>
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Voltaje Ref.</span>
                  <span className="text-xs font-extrabold text-slate-800">{fichaActiva.voltaje || '3.3V'}</span>
                </div>
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Herramientas Recomendadas</h4>
                <p className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                  {fichaActiva.herramientas || 'Destornillador Phillips, Multímetro, Pinzas'}
                </p>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-100 flex gap-3">
              <button 
                type="button"
                onClick={() => intentarGuardarColeccion(fichaActiva)}
                className="flex-1 bg-teal-600 hover:bg-teal-700 text-white font-bold py-3 rounded-xl text-xs transition shadow-md flex items-center justify-center gap-2 cursor-pointer"
              >
                Guardar en Mi Colección
              </button>
              <button 
                type="button"
                onClick={() => setModalFicha(false)} 
                className="px-5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-3 rounded-xl text-xs transition cursor-pointer"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL: MI COLECCIÓN (SOLO SI HAY USUARIO ACTIVO) ================= */}
      {modalColeccion && usuarioActivo && (
        <div className="fixed inset-0 bg-slate-900/70 z-50 flex items-center justify-center backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-white rounded-3xl shadow-2xl max-w-xl w-full p-8 relative max-h-[85vh] flex flex-col">
            <button onClick={() => setModalColeccion(false)} className="absolute top-5 right-6 text-slate-400 hover:text-slate-700 text-2xl font-bold cursor-pointer">×</button>
            
            <div className="mb-4">
              <h3 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
                Mi Colección ({miColeccion.length})
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Fichas y diagnósticos guardados para consulta rápida de {usuarioActivo.nombre}.
              </p>
            </div>

            <div className="flex-grow overflow-y-auto space-y-3 pr-1">
              {miColeccion.length === 0 ? (
                <div className="text-center py-12 text-slate-400">
                  <p className="text-sm font-semibold">No hay dispositivos en tu colección.</p>
                  <p className="text-xs text-slate-400 mt-1">Abre una Ficha Técnica y haz clic en "Guardar en Mi Colección".</p>
                </div>
              ) : (
                miColeccion.map((elem) => (
                  <div key={elem.id} className="p-4 border border-slate-200 rounded-2xl flex items-center justify-between bg-slate-50/60 hover:bg-white transition shadow-sm">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg ${elem.colorIcon || 'bg-slate-100 text-slate-600'}`}>
                        {renderIconoSVG(elem)}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-mono font-bold text-teal-700 bg-teal-50 px-1.5 py-0.5 rounded border border-teal-200">{elem.id}</span>
                          <h4 className="font-bold text-sm text-slate-900">{elem.titulo}</h4>
                        </div>
                        <p className="text-xs text-slate-500 truncate max-w-xs">{elem.desc}</p>
                      </div>
                    </div>
                    <button onClick={() => eliminarDeColeccion(elem.id)} className="text-red-500 hover:bg-red-50 p-2 rounded-lg text-xs font-bold transition cursor-pointer" title="Eliminar de mi colección">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                ))
              )}
            </div>
            <div className="mt-5 pt-4 border-t border-slate-100 flex justify-end">
              <button onClick={() => setModalColeccion(false)} className="bg-slate-900 hover:bg-slate-800 text-white px-5 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer">
                Cerrar Colección
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL: AGENDAR CITA ================= */}
      {modalAgendar && (
        <div className="fixed inset-0 bg-slate-900/70 z-50 flex items-center justify-center backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-8 relative">
            <button onClick={() => setModalAgendar(false)} className="absolute top-4 right-5 text-slate-400 hover:text-slate-700 text-2xl font-bold cursor-pointer">×</button>
            <h3 className="text-xl font-extrabold text-slate-900 mb-3">Agendar Cita de Reparación</h3>
            <p className="text-xs text-slate-500 mb-4">Avería: <span className="font-bold text-slate-800">{problemaSeleccionado}</span></p>
            <form onSubmit={(e) => { e.preventDefault(); setModalAgendar(false); alert('Cita agendada con éxito.'); }} className="space-y-3">
              <select className="w-full border rounded-xl p-3 text-xs bg-slate-50 outline-none focus:ring-2 focus:ring-teal-500">
                <option>FixMind Centro Oficial (4.9★ - Av. Insurgentes Sur 1024)</option>
                <option>ElectroFix Sur (4.8★ - Taller Certificado)</option>
              </select>
              <div className="grid grid-cols-2 gap-3">
                <input type="date" required className="border rounded-xl p-3 text-xs bg-slate-50 outline-none focus:ring-2 focus:ring-teal-500" />
                <input type="time" required className="border rounded-xl p-3 text-xs bg-slate-50 outline-none focus:ring-2 focus:ring-teal-500" />
              </div>
              <button type="submit" className="w-full bg-slate-900 hover:bg-slate-800 text-white py-3 rounded-xl text-xs font-bold transition shadow-md cursor-pointer">
                Confirmar Cita
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: GUÍAS Y MANUALES ================= */}
      {modalManuales && (
        <div className="fixed inset-0 bg-slate-900/70 z-50 flex items-center justify-center backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-white rounded-3xl shadow-2xl max-w-sm w-full p-8 text-center relative">
            <button onClick={() => setModalManuales(false)} className="absolute top-4 right-5 text-slate-400 hover:text-slate-700 text-2xl font-bold cursor-pointer">×</button>
            <svg className="w-12 h-12 text-rose-500 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
            </svg>
            <h3 className="text-base font-bold text-slate-900 mb-1">Manual Técnico Oficial</h3>
            <p className="text-xs font-mono text-slate-500 bg-slate-100 p-2 rounded-lg mb-4">
              {manualActivo ? manualActivo.pdfNombre : 'Manual_Oficial_FixMind.pdf'}
            </p>
            <button onClick={() => setModalManuales(false)} className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-2.5 rounded-xl text-xs transition cursor-pointer">
              Cerrar
            </button>
          </div>
        </div>
      )}

      {/* ================= MODAL: TALLERES CERTIFICADOS ================= */}
      {modalTalleres && (
        <div className="fixed inset-0 bg-slate-900/70 z-50 flex items-center justify-center backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-8 relative">
            <button onClick={() => setModalTalleres(false)} className="absolute top-4 right-5 text-slate-400 hover:text-slate-700 text-2xl font-bold cursor-pointer">×</button>
            <h3 className="text-xl font-bold text-slate-900 mb-4">Talleres Verificados</h3>
            <div className="space-y-3">
              <div className="p-4 border rounded-xl bg-slate-50 flex justify-between items-center shadow-sm">
                <div>
                  <h4 className="font-bold text-sm text-slate-900">FixMind Centro Oficial</h4>
                  <p className="text-xs text-slate-500">Av. Insurgentes Sur 1024, CDMX</p>
                </div>
                <span className="text-xs font-bold text-amber-700 bg-amber-100 px-2.5 py-1 rounded-full">4.9 ★</span>
              </div>
              <div className="p-4 border rounded-xl bg-slate-50 flex justify-between items-center shadow-sm">
                <div>
                  <h4 className="font-bold text-sm text-slate-900">ElectroFix Sur</h4>
                  <p className="text-xs text-slate-500">Eje Central Lázaro Cárdenas, CDMX</p>
                </div>
                <span className="text-xs font-bold text-amber-700 bg-amber-100 px-2.5 py-1 rounded-full">4.8 ★</span>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}