// Manejo de la sesión en el navegador.
// El token se guarda en localStorage para que la sesión siga abierta aunque se cierre el navegador.

const TOKEN_KEY = 'nutrifes_token';
const ROLE_KEY = 'nutrifes_role';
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

// Rol de la sesión: "user" (la licenciada) o "superadmin". Solo decide qué se muestra;
// el backend vuelve a verificar el rol en cada pedido.
export const getRole = () => {
  try {
    return localStorage.getItem(ROLE_KEY) || 'user';
  } catch {
    return 'user';
  }
};

export const setRole = (role) => {
  try {
    localStorage.setItem(ROLE_KEY, role || 'user');
  } catch {
    /* sin almacenamiento */
  }
};

export const isSuperAdmin = () => getRole() === 'superadmin';

export const clearToken = () => {
  try {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(ROLE_KEY);
  } catch {
    /* nada que limpiar */
  }
};

// Cierra la sesión y avisa a la app para que muestre el login.
export const logout = () => {
  clearToken();
  window.dispatchEvent(new Event(LOGOUT_EVENT));
};
