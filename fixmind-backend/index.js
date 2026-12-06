require('dotenv').config({ override: true });
const express = require('express');
const cors = require('cors');
const crypto = require('crypto');
const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');
const YAML = require('yaml');
const swaggerUi = require('swagger-ui-express');
const helmet = require('helmet');
const morgan = require('morgan');

const app = express();
app.set('json spaces', 2);
const PORT = process.env.PORT || 8000;

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;
const supabaseConfigurado = Boolean(
  supabaseUrl &&
  supabaseKey &&
  !supabaseUrl.includes('mock.supabase.co') &&
  supabaseKey !== 'mock_key'
);

const supabase = createClient(
  supabaseUrl || 'https://mock.supabase.co',
  supabaseKey || 'mock_key'
);

const AUTH_SECRET = process.env.AUTH_SECRET || supabaseKey || 'fixmind_secret_temporal';

// --- SEGURIDAD DE CONTRASEÑAS Y TOKENS (NATIVO DE NODE.JS) ---
function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.includes(':')) return false;
  const [salt, keyHex] = storedHash.split(':');
  const derivedKey = crypto.scryptSync(password, salt, 64);
  const keyBuffer = Buffer.from(keyHex, 'hex');
  if (derivedKey.length !== keyBuffer.length) return false;
  return crypto.timingSafeEqual(derivedKey, keyBuffer);
}

function crearToken(usuario) {
  const payload = {
    id_usuario: usuario.id_usuario,
    nombre: usuario.nombre,
    email: usuario.email,
    rol: (usuario.rol || 'cliente').trim().toLowerCase(),
    exp: Date.now() + 1000 * 60 * 60 * 12 // 12 horas
  };
  const data = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', AUTH_SECRET).update(data).digest('base64url');
  return `${data}.${sig}`;
}

function verificarToken(token) {
  if (!token || !token.includes('.')) return null;
  try {
    const [data, sig] = token.split('.');
    const expectedSig = crypto.createHmac('sha256', AUTH_SECRET).update(data).digest('base64url');
    const sigBuf = Buffer.from(sig);
    const expBuf = Buffer.from(expectedSig);
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return null;
    }
    const payload = JSON.parse(Buffer.from(data, 'base64url').toString('utf8'));
    if (!payload.exp || Date.now() > payload.exp) return null;
    return payload;
  } catch {
    return null;
  }
}

function limpiarUsuario(row) {
  if (!row) return null;
  const { password_hash, ...seguro } = row;
  return {
    ...seguro,
    rol: (seguro.rol || 'cliente').trim().toLowerCase()
  };
}

// --- MIDDLEWARE DE PROTECCIÓN PARA RUTAS ADMIN ---
async function requerirAdmin(req, res, next) {
  if (!supabaseConfigurado) {
    return res.status(500).json({
      status: 'error',
      message: 'Supabase no está configurado en el servidor.'
    });
  }

  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
  const payload = verificarToken(token);

  if (!payload) {
    return res.status(401).json({
      status: 'error',
      message: 'Sesión inválida o expirada. Inicia sesión nuevamente.'
    });
  }

  try {
    const { data, error } = await supabase
      .from('usuarios')
      .select('*')
      .eq('id_usuario', payload.id_usuario)
      .single();

    if (error || !data) {
      return res.status(401).json({ status: 'error', message: 'Cuenta no encontrada.' });
    }

    const rolActual = (data.rol || 'cliente').trim().toLowerCase();
    if (rolActual !== 'admin') {
      return res.status(403).json({
        status: 'error',
        message: 'Acceso denegado. Se requieren permisos de administrador.'
      });
    }

    req.admin = limpiarUsuario(data);
    next();
  } catch (error) {
    return res.status(500).json({ status: 'error', message: 'Error al verificar permisos de administrador.' });
  }
}

// --- CARGAR DOCUMENTACIÓN OPENAPI ---
const openapiPath = path.join(__dirname, 'openapi.yaml');
let openapiDoc = {};
if (fs.existsSync(openapiPath)) {
  openapiDoc = YAML.parse(fs.readFileSync(openapiPath, 'utf8'));
}

// --- MIDDLEWARES ---
app.use(express.json({ limit: '20mb' }));
app.use(helmet({ contentSecurityPolicy: false }));
app.use(morgan('dev'));

app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// --- FILTRO ANTI-BOTS (RATE LIMITING) Y REGISTRO DE TRÁFICO ---
const peticionesPorIp = new Map();

app.use((req, res, next) => {
  const ip = req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'sin-ip';
  const ahora = Date.now();
  const ventanaMs = 60 * 1000;
  const maxPorMinuto = 120;

  const historial = (peticionesPorIp.get(ip) || []).filter((t) => ahora - t < ventanaMs);
  historial.push(ahora);
  peticionesPorIp.set(ip, historial);

  if (historial.length > maxPorMinuto) {
    return res.status(429).json({
      status: 'error',
      message: 'Demasiadas peticiones en poco tiempo. Espera un minuto.'
    });
  }

  console.log(`[TRAFICO] ${req.method} ${req.originalUrl} | UA: ${req.headers['user-agent'] || 'desconocido'}`);
  next();
});

// Ruta Base (muestra si Supabase está conectado)
app.get('/', (req, res) => {
  res.status(200).json({
    message: 'Servidor FixMind Arriba',
    status: 200,
    supabase_configurado: supabaseConfigurado,
    admin_habilitado: true,
    server_time: new Date().toISOString()
  });
});

if (fs.existsSync(openapiPath)) {
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(openapiDoc));
}

// =========================================================================
// AUTENTICACIÓN REAL EN SUPABASE (USUARIOS, TALLERES Y ADMIN)
// =========================================================================

// POST /auth/registro
app.post('/auth/registro', async (req, res) => {
  if (!supabaseConfigurado) {
    return res.status(500).json({
      status: 'error',
      message: 'Faltan SUPABASE_URL y SUPABASE_KEY en las variables de entorno del servidor.'
    });
  }

  const {
    id_usuario,
    nombre,
    email,
    password,
    rol = 'cliente',
    especialidades = [],
    herramientas = '',
    experiencia = ''
  } = req.body;

  const emailNormalizado = (email || '').trim().toLowerCase();
  const nombreLimpio = (nombre || '').trim();
  const rolLimpio = rol === 'tech' ? 'tech' : 'cliente';

  if (!nombreLimpio || !emailNormalizado || !password || password.length < 4) {
    return res.status(400).json({
      status: 'error',
      message: 'Completa nombre, correo válido y una contraseña de al menos 4 caracteres.'
    });
  }

  try {
    const { data: existentes, error: errorBusqueda } = await supabase
      .from('usuarios')
      .select('id_usuario, email')
      .ilike('email', emailNormalizado);

    if (errorBusqueda) throw errorBusqueda;

    if (existentes && existentes.length > 0) {
      return res.status(409).json({
        status: 'error',
        message: 'Este correo ya está registrado. Inicia sesión con tu cuenta.'
      });
    }

    const prefijo = rolLimpio === 'tech' ? 'TEC-' : 'CLI-';
    const idFinal = (id_usuario && id_usuario.trim()) || (prefijo + Date.now().toString().slice(-5));

    const nuevoRegistro = {
      id_usuario: idFinal,
      nombre: nombreLimpio,
      email: emailNormalizado,
      password_hash: hashPassword(password),
      rol: rolLimpio,
      especialidades: Array.isArray(especialidades) ? especialidades : [],
      herramientas: herramientas || '',
      experiencia: experiencia || ''
    };

    const { data, error: errorInsert } = await supabase
      .from('usuarios')
      .insert([nuevoRegistro])
      .select();

    if (errorInsert) throw errorInsert;

    const usuarioSeguro = limpiarUsuario(data[0]);
    const token = crearToken(usuarioSeguro);

    return res.status(201).json({
      status: 'success',
      message: 'Cuenta creada y guardada en Supabase correctamente.',
      token,
      usuario: usuarioSeguro
    });
  } catch (error) {
    console.error('Error en /auth/registro:', error);
    return res.status(500).json({
      status: 'error',
      message: error.message || 'No se pudo guardar el usuario en la base de datos.'
    });
  }
});

// POST /auth/login
app.post('/auth/login', async (req, res) => {
  if (!supabaseConfigurado) {
    return res.status(500).json({
      status: 'error',
      message: 'Faltan SUPABASE_URL y SUPABASE_KEY en las variables de entorno del servidor.'
    });
  }

  const { email, password, rol } = req.body;
  const emailNormalizado = (email || '').trim().toLowerCase();

  if (!emailNormalizado || !password) {
    return res.status(400).json({
      status: 'error',
      message: 'Ingresa tu correo y contraseña.'
    });
  }

  try {
    const { data, error } = await supabase
      .from('usuarios')
      .select('*')
      .ilike('email', emailNormalizado)
      .limit(1);

    if (error) throw error;

    if (!data || data.length === 0) {
      return res.status(401).json({
        status: 'error',
        message: 'No existe ninguna cuenta registrada con ese correo.'
      });
    }

    const cuenta = data[0];

    if (!verifyPassword(password, cuenta.password_hash)) {
      return res.status(401).json({
        status: 'error',
        message: 'Contraseña incorrecta.'
      });
    }

    // Validar tipo de cuenta (los admin siempre pueden entrar sin importar el selector)
    const rolCuenta = (cuenta.rol || 'cliente').trim().toLowerCase();
    const rolSolicitado = (rol || '').trim().toLowerCase();

    if (rolSolicitado && rolSolicitado !== rolCuenta && rolCuenta !== 'admin') {
      const etiqueta = rolCuenta === 'tech' ? 'Soy Taller' : 'Soy Usuario';
      return res.status(403).json({
        status: 'error',
        message: `Esta cuenta está registrada como ${etiqueta}. Cambia el selector a "${etiqueta}" para iniciar sesión.`
      });
    }

    const usuarioSeguro = limpiarUsuario(cuenta);
    const token = crearToken(usuarioSeguro);

    return res.status(200).json({
      status: 'success',
      message: 'Inicio de sesión exitoso.',
      token,
      usuario: usuarioSeguro
    });
  } catch (error) {
    console.error('Error en /auth/login:', error);
    return res.status(500).json({
      status: 'error',
      message: error.message || 'Error al validar tus credenciales.'
    });
  }
});

// GET /auth/me (verifica la sesión individual del token enviado)
app.get('/auth/me', async (req, res) => {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
  const payload = verificarToken(token);

  if (!payload) {
    return res.status(401).json({
      status: 'error',
      message: 'Sesión inválida o expirada.'
    });
  }

  try {
    const { data, error } = await supabase
      .from('usuarios')
      .select('*')
      .eq('id_usuario', payload.id_usuario)
      .single();

    if (error || !data) {
      return res.status(401).json({ status: 'error', message: 'Cuenta no encontrada.' });
    }

    return res.status(200).json({
      status: 'success',
      usuario: limpiarUsuario(data)
    });
  } catch (error) {
    return res.status(500).json({ status: 'error', message: 'Error al verificar sesión.' });
  }
});

// =========================================================================
// PANEL DE ADMINISTRACIÓN (GESTIÓN DE USUARIOS, GUÍAS Y SUBIDA DE PDFs)
// =========================================================================

// POST /admin/subir-pdf (sube un PDF en base64 a Supabase Storage bucket "manuales")
app.post('/admin/subir-pdf', requerirAdmin, async (req, res) => {
  const { nombreArchivo, contenidoBase64 } = req.body;

  if (!nombreArchivo || !contenidoBase64) {
    return res.status(400).json({
      status: 'error',
      message: 'Falta el nombre del archivo o el contenido PDF.'
    });
  }

  try {
    const base64Limpio = contenidoBase64.includes(',')
      ? contenidoBase64.split(',')[1]
      : contenidoBase64;
    const buffer = Buffer.from(base64Limpio, 'base64');

    if (!buffer.length) {
      return res.status(400).json({
        status: 'error',
        message: 'El archivo PDF está vacío o dañado.'
      });
    }

    const nombreSeguro = nombreArchivo
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-zA-Z0-9._-]/g, '_');

    const rutaStorage = `${Date.now()}_${nombreSeguro.endsWith('.pdf') ? nombreSeguro : `${nombreSeguro}.pdf`}`;

    const { error: errorSubida } = await supabase.storage
      .from('manuales')
      .upload(rutaStorage, buffer, {
        contentType: 'application/pdf',
        upsert: true
      });

    if (errorSubida) throw errorSubida;

    const { data: urlData } = supabase.storage
      .from('manuales')
      .getPublicUrl(rutaStorage);

    return res.status(201).json({
      status: 'success',
      message: 'PDF subido correctamente a Supabase Storage.',
      pdf_nombre: rutaStorage,
      pdf_url: urlData.publicUrl
    });
  } catch (error) {
    console.error('Error en /admin/subir-pdf:', error);
    return res.status(500).json({
      status: 'error',
      message: error.message || 'No se pudo subir el PDF. Verifica que exista el bucket "manuales" en Supabase.'
    });
  }
});

// POST /admin/diagnosticos (crear nueva guía/ficha técnica con PDF)
app.post('/admin/diagnosticos', requerirAdmin, async (req, res) => {
  const {
    id,
    titulo,
    categoria = 'controles',
    badge = 'Equipo',
    desc = '',
    dificultad = 'Media',
    tiempoRep = '30 mins',
    voltaje = '3.3V',
    herramientas = '',
    pdfNombre = '',
    pdfUrl = '',
    videoUrl = ''
  } = req.body;

  if (!titulo || !titulo.trim()) {
    return res.status(400).json({
      status: 'error',
      message: 'El título de la falla o guía es obligatorio.'
    });
  }

  const idFinal = (id && id.trim()) || `FIX-${Date.now().toString().slice(-4)}`;

  try {
    const { data, error } = await supabase
      .from('diagnosticos')
      .insert([{
        id: idFinal,
        titulo: titulo.trim(),
        categoria: categoria.trim().toLowerCase(),
        badge: badge.trim(),
        descripcion: desc.trim(),
        dificultad,
        tiempo_rep: tiempoRep,
        voltaje,
        herramientas,
        pdf_nombre: pdfNombre,
        pdf_url: pdfUrl,
        video_url: videoUrl
      }])
      .select();

    if (error) throw error;

    return res.status(201).json({
      status: 'success',
      message: 'Ficha técnica y manual guardados correctamente.',
      diagnostico: data[0]
    });
  } catch (error) {
    console.error('Error en POST /admin/diagnosticos:', error);
    return res.status(500).json({
      status: 'error',
      message: error.message || 'No se pudo guardar el diagnóstico en Supabase.'
    });
  }
});

// PUT /admin/diagnosticos/:id (editar o sincronizar ficha técnica, link y PDF)
app.put('/admin/diagnosticos/:id', requerirAdmin, async (req, res) => {
  const { id } = req.params;
  const {
    titulo,
    categoria = 'controles',
    badge = 'Equipo',
    desc = '',
    dificultad = 'Media',
    tiempoRep = '30 mins',
    voltaje = '3.3V',
    herramientas = '',
    pdfNombre = '',
    pdfUrl = '',
    videoUrl = ''
  } = req.body;

  if (!titulo || !titulo.trim()) {
    return res.status(400).json({
      status: 'error',
      message: 'El título de la falla o guía es obligatorio.'
    });
  }

  try {
    const { data, error } = await supabase
      .from('diagnosticos')
      .upsert([{
        id: id.trim(),
        titulo: titulo.trim(),
        categoria: categoria.trim().toLowerCase(),
        badge: badge.trim(),
        descripcion: desc.trim(),
        dificultad,
        tiempo_rep: tiempoRep,
        voltaje,
        herramientas,
        pdf_nombre: pdfNombre,
        pdf_url: pdfUrl,
        video_url: videoUrl
      }], { onConflict: 'id' })
      .select();

    if (error) throw error;

    return res.status(200).json({
      status: 'success',
      message: 'Ficha técnica actualizada en Supabase.',
      diagnostico: data[0]
    });
  } catch (error) {
    console.error('Error en PUT /admin/diagnosticos/:id:', error);
    return res.status(500).json({
      status: 'error',
      message: error.message || 'No se pudo actualizar el diagnóstico.'
    });
  }
});

// DELETE /admin/diagnosticos/:id (eliminar ficha técnica)
app.delete('/admin/diagnosticos/:id', requerirAdmin, async (req, res) => {
  const { id } = req.params;
  try {
    const { error } = await supabase
      .from('diagnosticos')
      .delete()
      .eq('id', id);

    if (error) throw error;

    return res.status(200).json({
      status: 'success',
      message: `Diagnóstico ${id} eliminado.`
    });
  } catch (error) {
    return res.status(500).json({
      status: 'error',
      message: error.message || 'No se pudo eliminar el diagnóstico.'
    });
  }
});

// PUT /admin/usuarios/:id_usuario/rol (cambiar rol de cliente/tech/admin)
app.put('/admin/usuarios/:id_usuario/rol', requerirAdmin, async (req, res) => {
  const { id_usuario } = req.params;
  const nuevoRol = (req.body.rol || '').trim().toLowerCase();

  if (!['cliente', 'tech', 'admin'].includes(nuevoRol)) {
    return res.status(400).json({
      status: 'error',
      message: 'Rol inválido. Usa cliente, tech o admin.'
    });
  }

  try {
    const { data, error } = await supabase
      .from('usuarios')
      .update({ rol: nuevoRol })
      .eq('id_usuario', id_usuario)
      .select();

    if (error) throw error;
    if (!data || data.length === 0) {
      return res.status(404).json({ status: 'error', message: 'Usuario no encontrado.' });
    }

    return res.status(200).json({
      status: 'success',
      message: 'Rol actualizado correctamente.',
      usuario: limpiarUsuario(data[0])
    });
  } catch (error) {
    return res.status(500).json({
      status: 'error',
      message: error.message || 'No se pudo actualizar el rol.'
    });
  }
});

// DELETE /admin/usuarios/:id_usuario (eliminar cuenta)
app.delete('/admin/usuarios/:id_usuario', requerirAdmin, async (req, res) => {
  const { id_usuario } = req.params;

  if (id_usuario === req.admin.id_usuario) {
    return res.status(400).json({
      status: 'error',
      message: 'No puedes eliminar tu propia cuenta de administrador activa.'
    });
  }

  try {
    const { error } = await supabase
      .from('usuarios')
      .delete()
      .eq('id_usuario', id_usuario);

    if (error) throw error;

    return res.status(200).json({
      status: 'success',
      message: `Usuario ${id_usuario} eliminado.`
    });
  } catch (error) {
    return res.status(500).json({
      status: 'error',
      message: error.message || 'No se pudo eliminar el usuario.'
    });
  }
});

// =========================================================================
// RUTAS DE CONSULTA DE USUARIOS Y DIAGNÓSTICOS
// =========================================================================

// 1. POST: Crear un nuevo usuario (compatibilidad con OpenAPI)
app.post('/usuarios', async (req, res) => {
  const { id_usuario, nombre, email } = req.body;

  if (!id_usuario || !nombre || !email) {
    return res.status(400).json({
      status: 'error',
      message: 'Faltan campos obligatorios: id_usuario, nombre o email.'
    });
  }

  try {
    const { data, error } = await supabase
      .from('usuarios')
      .insert([{ id_usuario, nombre, email: email.trim().toLowerCase() }])
      .select();

    if (error) throw error;

    return res.status(201).json({
      status: 'success',
      message: 'Usuario creado exitosamente',
      usuario: limpiarUsuario(data[0])
    });
  } catch (error) {
    return res.status(500).json({
      status: 'error',
      message: error.message || 'Error al crear usuario en Supabase.'
    });
  }
});

// 2. GET: Obtener todos los usuarios (sin password_hash)
app.get('/usuarios', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('usuarios')
      .select('id_usuario, nombre, email, rol, especialidades, herramientas, experiencia, creado_en')
      .order('creado_en', { ascending: false });

    if (error) throw error;

    return res.status(200).json({
      status: 'success',
      total_resultados: data.length,
      datos: data
    });
  } catch (error) {
    return res.status(500).json({
      status: 'error',
      message: error.message || 'No se pudo consultar la lista de usuarios.'
    });
  }
});

// 3. GET: Obtener usuario por id_usuario (sin password_hash)
app.get('/usuarios/:id_usuario', async (req, res) => {
  const { id_usuario } = req.params;
  try {
    const { data, error } = await supabase
      .from('usuarios')
      .select('id_usuario, nombre, email, rol, especialidades, herramientas, experiencia, creado_en')
      .eq('id_usuario', id_usuario)
      .single();

    if (error) throw error;

    return res.status(200).json({
      status: 'success',
      usuario: data
    });
  } catch (error) {
    return res.status(404).json({
      status: 'error',
      message: 'Identificador no encontrado en la base de datos.'
    });
  }
});

// 4. GET: Catálogo de diagnósticos (lee de Supabase con respaldo automático)
const DIAGNOSTICOS_RESPALDO = [
  { id: 'FIX-101', titulo: 'Control no enciende', categoria: 'controles', descripcion: 'Falla de batería o pines sulfatados.' },
  { id: 'FIX-102', titulo: 'Drift en palanca', categoria: 'controles', descripcion: 'Potenciómetro desgastado en joystick izquierdo.' },
  { id: 'FIX-201', titulo: 'Pantalla rota / sin imagen', categoria: 'celulares', descripcion: 'Daño en display OLED.' }
];

const obtenerDiagnosticos = async (req, res) => {
  if (!supabaseConfigurado) {
    return res.status(200).json(DIAGNOSTICOS_RESPALDO);
  }

  try {
    const { data, error } = await supabase
      .from('diagnosticos')
      .select('*')
      .order('creado_en', { ascending: false });

    if (error || !data || data.length === 0) {
      return res.status(200).json(DIAGNOSTICOS_RESPALDO);
    }

    return res.status(200).json(data);
  } catch {
    return res.status(200).json(DIAGNOSTICOS_RESPALDO);
  }
};

app.get('/api/diagnosticos', obtenerDiagnosticos);
app.get('/diagnosticos', obtenerDiagnosticos);

// Manejo de rutas no encontradas (404)
app.use((req, res) => {
  res.status(404).json({
    ok: false,
    error: { codigo: 'RUTA_NO_ENCONTRADA', mensaje: `Ruta ${req.originalUrl} no encontrada` }
  });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Servidor FixMind corriendo en el puerto ${PORT}`);
});