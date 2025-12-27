// services/auth/logout.api.ts
import { publicApi } from '../api/public.api'

export const logoutRequest = async () => {
  return publicApi.post('/logout');
};

