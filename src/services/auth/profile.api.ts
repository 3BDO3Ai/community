import { api } from './../api/auth.api';
// services/profile/profile.api.ts

export const getProfileRequest = async () => {
  const res = await api.get('/auth/me');
  return res.data;
};

export const updateProfileRequest = async (data: any) => {
  const res = await api.put('/auth/me', data);
  return res.data;
};
