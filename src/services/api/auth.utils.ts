// services/auth/auth.utils.ts
import Cookies from 'js-cookie';

export const clearAuthData = () => {
  const keys = ['token', 'auth_token', 'access_token', 'jwt_token', 'user_id'];

  keys.forEach((key) => {
    Cookies.remove(key);
    localStorage.removeItem(key);
  });
};
