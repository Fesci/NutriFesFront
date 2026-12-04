export const formatAppointment = (dateString) => {
  if (!dateString) return 'Sin turno';
  const date = new Date(dateString);
  const day = date.toLocaleDateString('es-AR', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long' });
  const time = date.toLocaleTimeString('es-AR', { timeZone: 'UTC', hour: '2-digit', minute: '2-digit', hour12: false });
  return `${day.charAt(0).toUpperCase()}${day.slice(1)}, ${time} h`;
};

// Las fechas de consulta se guardan sin zona horaria y el servidor las devuelve en UTC.
// Se leen en UTC para que el día no se corra (antes una consulta del 03/12 podía verse como 02/12).
export const formatConsultationDate = (dateString) => {
  if (!dateString) return '';
  return new Date(dateString).toLocaleDateString('es-AR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    timeZone: 'UTC',
  });
};

// Valor YYYY-MM-DD para un <input type="date"> a partir de la fecha de una consulta.
export const consultationDateInputValue = (dateString) => (dateString ? String(dateString).slice(0, 10) : '');

// IMC con la altura en metros o en centímetros (igual que el backend).
export const calculateBmi = (weight, height) => {
  const w = parseFloat(weight);
  const h = parseFloat(height);
  if (!w || !h) return '--';
  const meters = h > 3 ? h / 100 : h;
  return (w / (meters * meters)).toFixed(2);
};

// Normaliza lo que se escribe en el campo de peso: coma a punto, solo números y hasta 2 decimales.
export const sanitizeWeightInput = (value) => {
  let v = value.replace(',', '.').replace(/[^0-9.]/g, '');
  let parts = v.split('.');
  if (parts.length > 2) {
    parts = [parts[0], parts.slice(1).join('')];
    v = parts.join('.');
  }
  if (parts.length === 2 && parts[1].length > 2) v = `${parts[0]}.${parts[1].substring(0, 2)}`;
  return v;
};

// ---- Fechas y horas "de reloj" ----
// El backend devuelve los TIMESTAMP con la hora tal como se cargó y marca "Z".
// Por eso se leen siempre en UTC: así un turno de las 10:00 se ve a las 10:00.
const WALL = { timeZone: 'UTC' };

export const wallDate = (value) => (value ? new Date(value) : null);

// Fecha y hora actuales del navegador expresadas como "hora de reloj" comparable con los turnos.
export const nowAsWall = () => {
  const n = new Date();
  return new Date(Date.UTC(n.getFullYear(), n.getMonth(), n.getDate(), n.getHours(), n.getMinutes()));
};

export const wallDayKey = (value) => String(value).slice(0, 10);

export const formatTime = (value) =>
  new Date(value).toLocaleTimeString('es-AR', { ...WALL, hour: '2-digit', minute: '2-digit', hour12: false });

export const formatDayLong = (value) => {
  const s = new Date(value).toLocaleDateString('es-AR', { ...WALL, weekday: 'long', day: 'numeric', month: 'long' });
  return s.charAt(0).toUpperCase() + s.slice(1);
};

export const formatDayShort = (value) => {
  const s = new Date(value).toLocaleDateString('es-AR', { ...WALL, weekday: 'short', day: 'numeric', month: 'short' });
  return (s.charAt(0).toUpperCase() + s.slice(1)).replace(/\./g, '');
};

// Valor para <input type="datetime-local"> a partir de un turno.
export const appointmentInputValue = (value) => (value ? String(value).slice(0, 16) : '');

// ---- Números en formato argentino ----
export const formatNumber = (value, decimals = 1) => {
  const n = parseFloat(value);
  if (Number.isNaN(n)) return '–';
  return n.toLocaleString('es-AR', { minimumFractionDigits: 0, maximumFractionDigits: decimals });
};

// Categoría de IMC según la OMS (adultos).
export const bmiCategory = (bmi) => {
  const n = parseFloat(bmi);
  if (Number.isNaN(n)) return null;
  if (n < 18.5) return { label: 'Bajo peso', className: 'bmi-low' };
  if (n < 25) return { label: 'Normal', className: 'bmi-normal' };
  if (n < 30) return { label: 'Sobrepeso', className: 'bmi-over' };
  return { label: 'Obesidad', className: 'bmi-obese' };
};

export const parseTags = (tags) => {
  try {
    if (typeof tags === 'string') return JSON.parse(tags);
    if (Array.isArray(tags)) return tags;
  } catch {
    /* etiquetas mal guardadas */
  }
  return [];
};
