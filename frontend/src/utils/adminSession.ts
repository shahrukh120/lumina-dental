// Small helpers around the admin JWT stored in localStorage.

const KEY = 'adminToken';

export const getAdminToken = (): string | null => localStorage.getItem(KEY);

export const clearAdminSession = (): void => localStorage.removeItem(KEY);

/** True when a token exists and has not expired (reads the JWT `exp` claim). */
export const isAdminSessionValid = (): boolean => {
  const token = getAdminToken();
  if (!token) return false;
  try {
    const payload = JSON.parse(
      atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))
    );
    return typeof payload.exp === 'number' ? payload.exp * 1000 > Date.now() : true;
  } catch {
    return false;
  }
};
