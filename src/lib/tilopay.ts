import 'server-only';

// Integración con Tilopay (pasarela de pago de Costa Rica).
// Documentación: https://tilopay.com/developers
// Las credenciales salen del portal de Tilopay > Integraciones y van SOLO en el .env.
// El modo prueba / producción se cambia en la cuenta de Tilopay, no en el código.

// En el servidor publicado SIEMPRE se usa la dirección oficial: aunque alguien agregara
// TILOPAY_URL en Vercel, los cobros no se pueden desviar a otro servidor.
// TILOPAY_URL solo sirve en tu computadora, para probar con un Tilopay simulado.
const URL_OFICIAL = 'https://app.tilopay.com';
const URL_BASE = process.env.NODE_ENV === 'production' ? URL_OFICIAL : (process.env.TILOPAY_URL ?? URL_OFICIAL);

// Dirección a la que Tilopay devuelve a la persona. En el servidor publicado tiene que ser https,
// para que el número de orden no viaje sin cifrar.
function direccionDeRetorno(ruta: string) {
  const sitio = process.env.APP_URL;
  if (!sitio) throw new Error('Falta APP_URL en el .env');
  if (process.env.NODE_ENV === 'production' && !sitio.startsWith('https://')) {
    throw new Error('APP_URL tiene que empezar con https:// en el servidor publicado');
  }
  return `${sitio.replace(/\/+$/, '')}${ruta}`;
}

function credenciales() {
  const apiuser = process.env.TILOPAY_API_USER;
  const password = process.env.TILOPAY_API_PASSWORD;
  const key = process.env.TILOPAY_API_KEY;
  if (!apiuser || !password || !key) {
    throw new Error('Faltan TILOPAY_API_USER, TILOPAY_API_PASSWORD o TILOPAY_API_KEY en el .env');
  }
  return { apiuser, password, key };
}

// El token dura 24 h; se guarda en memoria y se pide otro un rato antes de que venza.
let tokenGuardado: { valor: string; venceEn: number } | undefined;

async function obtenerToken() {
  if (tokenGuardado && tokenGuardado.venceEn > Date.now()) return tokenGuardado.valor;
  const { apiuser, password } = credenciales();
  const respuesta = await fetch(`${URL_BASE}/api/v1/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ apiuser, password }),
    signal: AbortSignal.timeout(15_000),
  });
  if (!respuesta.ok) throw new Error(`Tilopay rechazó el inicio de sesión (${respuesta.status}).`);
  const datos = (await respuesta.json()) as { access_token: string; expires_in: number };
  tokenGuardado = { valor: datos.access_token, venceEn: Date.now() + (datos.expires_in - 300) * 1000 };
  return datos.access_token;
}

async function llamar<T>(ruta: string, cuerpo: Record<string, unknown>): Promise<T> {
  const respuesta = await fetch(`${URL_BASE}${ruta}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      Authorization: `bearer ${await obtenerToken()}`,
    },
    body: JSON.stringify({ key: credenciales().key, ...cuerpo }),
    signal: AbortSignal.timeout(15_000),
  });
  // 401 = el token ya no sirve (por ejemplo, se cambiaron las credenciales): se pide otro la próxima vez.
  if (respuesta.status === 401) tokenGuardado = undefined;
  if (!respuesta.ok) throw new Error(`Tilopay respondió ${respuesta.status} en ${ruta}.`);
  return (await respuesta.json()) as T;
}

type DatosCobro = {
  orden: string;
  monto: string;
  nombre: string;
  apellidos: string;
  correo: string;
  telefono: string;
  rutaRetorno: string; // por ejemplo '/tienda/retorno'
};

// Crea el cobro y devuelve la dirección de la página de pago de Tilopay.
// La tarjeta se escribe en la página de Tilopay: este sistema nunca la ve (PCI DSS).
export async function crearCobro(cobro: DatosCobro) {
  const datos = await llamar<{ type: string | number; url?: string; message?: string }>('/api/v1/processPayment', {
    amount: Number(cobro.monto).toFixed(2),
    currency: 'CRC',
    orderNumber: cobro.orden,
    redirect: direccionDeRetorno(cobro.rutaRetorno),
    capture: '1',
    subscription: '0',
    platform: 'api',
    billToFirstName: cobro.nombre,
    billToLastName: cobro.apellidos,
    billToEmail: cobro.correo,
    billToTelephone: cobro.telefono,
    billToAddress: 'San José',
    billToAddress2: '',
    billToCity: 'San José',
    billToState: 'SJ',
    billToZipPostCode: '10101',
    billToCountry: 'CR',
  });
  if (!datos.url) throw new Error(`Tilopay no creó el cobro: ${datos.message ?? datos.type}`);
  return datos.url;
}

export type ResultadoOrden = { aprobado: boolean; monto: number; moneda: string };

// Pregunta a Tilopay, servidor a servidor, cómo terminó una orden.
// Es la ÚNICA fuente de verdad: los datos que vienen en la dirección de retorno
// (code=1, etc.) los puede escribir cualquiera, así que no se usan para aprobar.
export async function consultarOrden(orden: string): Promise<ResultadoOrden | null> {
  const datos = await llamar<{ response?: { orderNumber: string; code: string; amount: string; currency: string }[] }>(
    '/api/v1/consult',
    { orderNumber: orden },
  );
  // Tilopay le agrega adelante el código del comercio: "TPC033491-LT-..." en vez de "LT-...".
  const coincide = (numero: string) => numero === orden || numero.endsWith(`-${orden}`);
  const transacciones = (datos.response ?? []).filter((t) => coincide(t.orderNumber));
  // Si la persona intentó varias veces en la misma orden, vale la aprobada.
  const transaccion = transacciones.find((t) => String(t.code) === '1') ?? transacciones[0];
  if (!transaccion) return null;
  return {
    aprobado: String(transaccion.code) === '1',
    monto: Number(transaccion.amount),
    moneda: transaccion.currency,
  };
}