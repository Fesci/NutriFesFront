export const formatAppointment = (dateString) => {
  if (!dateString) return 'Sin turno';
  
  const date = new Date(dateString);
  const options = { 
    weekday: 'long', 
    day: '2-digit', 
    month: '2-digit', 
    year: 'numeric', 
    hour: '2-digit', 
    minute: '2-digit',
    hour12: false
  };
  
  let formatted = date.toLocaleDateString('es-AR', options);
  
  // Limpiar coma si la hubiese (ej: "sábado, 04/04/2026 13:00")
  formatted = formatted.replace(',', '');
  
  // Capitalizar el día (ej: "Sábado 04/04/2026 13:00")
  const parts = formatted.split(' ');
  if (parts.length > 0) {
    parts[0] = parts[0].charAt(0).toUpperCase() + parts[0].slice(1);
  }
  
  return parts.join(' ') + 'hrs';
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
