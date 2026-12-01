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
    rol: usuario.rol,
    exp: Date.now() + 1000 * 60 * 60 * 12 // 12 horas
  };
  const data = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', AUTH_SECRET).update(data).digest('base64url');
  return `${data}.${sig}`;
}

function verificarToken(token) {
  if (!token || !token.includes('.')) return null;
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
}

function limpiarUsuario(row) {
  if (!row) return null;
  const { password_hash, ...seguro } = row;
  return seguro;
}

// --- CARGAR DOCUMENTACIÓN OPENAPI ---
const openapiPath = path.join(__dirname, 'openapi.yaml');
let openapiDoc = {};
if (fs.existsSync(openapiPath)) {
  openapiDoc = YAML.parse(fs.readFileSync(openapiPath, 'utf8'));
}

// --- MIDDLEWARES ---
app.use(express.json({ limit: '100kb' }));
app.use(helmet({ contentSecurityPolicy: false }));
app.use(morgan('dev'));

app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Ruta Base (muestra si Supabase está conectado)
app.get('/', (req, res) => {
  res.status(200).json({
    message: 'Servidor FixMind Arriba',
    status: 200,
    supabase_configurado: supabaseConfigurado,
    server_time: new Date().toISOString()
  });
});

if (fs.existsSync(openapiPath)) {
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(openapiDoc));
}

// =========================================================================
// AUTENTICACIÓN REAL EN SUPABASE (USUARIOS Y TALLERES)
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
    // Verificar si el correo ya existe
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

    // Validar que eligió el tipo de cuenta correcto (Usuario vs Taller)
    const rolCuenta = cuenta.rol || 'cliente';
    if (rol && rol !== rolCuenta && rolCuenta !== 'admin') {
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
      .select('id_usuario, nombre, email, rol, especialidades, herramientas, experiencia, creado_en');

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

// 4. GET: Catálogo de diagnósticos
const obtenerDiagnosticos = async (req, res) => {
  try {
    res.status(200).json([
      { id: 1, titulo: 'Control no enciende', categoria: 'Controles', descripcion: 'Falla de batería o pines sulfatados.' },
      { id: 2, titulo: 'Drift en palanca', categoria: 'Controles', descripcion: 'Potenciómetro desgastado en joystick izquierdo.' },
      { id: 3, titulo: 'Pantalla rota / sin imagen', categoria: 'Celulares', descripcion: 'Daño en display OLED.' }
    ]);
  } catch (error) {
    res.status(500).json({ ok: false, error: error.message });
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