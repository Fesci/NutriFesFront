// Manejo de la sesión en el navegador.
// El token se guarda en localStorage para que la sesión siga abierta aunque se cierre el navegador.

const TOKEN_KEY = 'nutrifes_token';
export const LOGOUT_EVENT = 'nutrifes:logout';

export const getToken = () => {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
};

export const setToken = (token) => {
  try {
    localStorage.setItem(TOKEN_KEY, token);
  } catch {
    /* sin almacenamiento disponible: la sesión dura lo que dure la pestaña */
  }
};

export const clearToken = () => {
  try {
    localStorage.removeItem(TOKEN_KEY);
  } catch {
    /* nada que limpiar */
  }
};

// Cierra la sesión y avisa a la app para que muestre el login.
export const logout = () => {
  clearToken();
  window.dispatchEvent(new Event(LOGOUT_EVENT));
};
