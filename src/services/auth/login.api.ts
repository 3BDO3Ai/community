import { publicApi } from '../api/public.api'
export interface LoginPayload {
  email: string;
  password: string;
}

export const loginRequest = async (data: LoginPayload) => {
  const response = await publicApi.post('/login', data);
  if (response.data.success === false) {
    throw response.data;
  }

  return response.data;
};