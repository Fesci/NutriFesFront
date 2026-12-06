import { getToken, setToken, setRole, logout } from './auth';

const API_URL =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV ? 'http://localhost:3001/api' : 'https://nutrifesbackend.onrender.com/api');

// Despierta al backend (Render lo apaga tras 15 min sin uso) sin esperar la respuesta.
// Se llama al abrir el login, así arranca mientras la licenciada escribe la contraseña.
export const wakeUpServer = () => {
  fetch(`${API_URL}/health`, { cache: 'no-store' }).catch(() => {});
};

// Hace el pedido con el token de sesión y devuelve el mensaje de error real del backend si falla.
const request = async (path, { method = 'GET', body, fallbackError } = {}) => {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error('No se pudo conectar con el servidor. Revisá la conexión a internet y volvé a intentar.');
  }

  if (res.status === 401 && path !== '/login') {
    logout();
    throw new Error('La sesión venció. Volvé a iniciar sesión.');
  }

  if (!res.ok) {
    let message = fallbackError;
    try {
      const data = await res.json();
      if (data && data.error) message = data.error;
    } catch {
      /* respuesta sin JSON: se usa el mensaje por defecto */
    }
    throw new Error(message);
  }

  return res.json();
};

export const login = async (username, password) => {
  const data = await request('/login', {
    method: 'POST',
    body: { username, password },
    fallbackError: 'No se pudo iniciar sesión.',
  });
  setToken(data.token);
  setRole(data.role);
  return data;
};

export const getPatients = () =>
  request('/patients', { fallbackError: 'No se pudieron cargar los pacientes.' });

export const getPatient = (id) =>
  request(`/patients/${id}`, { fallbackError: 'No se pudo cargar el paciente.' });

export const createPatient = (patientData) =>
  request('/patients', { method: 'POST', body: patientData, fallbackError: 'No se pudo crear el paciente.' });

export const updatePatientGoal = (patientId, goal) =>
  request(`/patients/${patientId}/goal`, {
    method: 'PUT',
    body: { goal },
    fallbackError: 'No se pudo guardar el objetivo.',
  });

export const updatePatient = (patientId, patientData) =>
  request(`/patients/${patientId}`, {
    method: 'PUT',
    body: patientData,
    fallbackError: 'No se pudieron guardar los cambios del paciente.',
  });

export const updatePatientNextAppointment = (patientId, nextAppointment) =>
  request(`/patients/${patientId}/next_appointment`, {
    method: 'PUT',
    body: { next_appointment: nextAppointment },
    fallbackError: 'No se pudo guardar el próximo turno.',
  });

export const getConsultations = (patientId) =>
  request(`/patients/${patientId}/consultations`, { fallbackError: 'No se pudieron cargar las consultas.' });

export const createConsultation = (patientId, consultationData) =>
  request(`/patients/${patientId}/consultations`, {
    method: 'POST',
    body: consultationData,
    fallbackError: 'No se pudo guardar la consulta.',
  });

export const updateConsultation = (consultationId, consultationData) =>
  request(`/consultations/${consultationId}`, {
    method: 'PUT',
    body: consultationData,
    fallbackError: 'No se pudieron guardar los cambios de la consulta.',
  });

export const deleteConsultation = (consultationId) =>
  request(`/consultations/${consultationId}`, {
    method: 'DELETE',
    fallbackError: 'No se pudo borrar la consulta.',
  });

export const deletePatient = (patientId) =>
  request(`/patients/${patientId}`, { method: 'DELETE', fallbackError: 'No se pudo eliminar el paciente.' });

export const getDeletedPatients = () =>
  request('/patients/deleted', { fallbackError: 'No se pudieron cargar los pacientes eliminados.' });

export const restorePatient = (patientId) =>
  request(`/patients/${patientId}/restore`, { method: 'POST', fallbackError: 'No se pudo restaurar el paciente.' });
