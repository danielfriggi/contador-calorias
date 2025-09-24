import axios from 'axios';
import { BASE_URL } from '../utils/constants'; 

const api = axios.create({
  baseURL: BASE_URL, 
  headers: {
    'Content-Type': 'application/json',
  },
});

export const login = async (username: string, password: string) => {
  const response = await api.post('/users/login', { username, password });
  return response.data; // { token }
};

export const register = async (username: string, password: string) => {
  const response = await api.post('/users/register', { username, password });
  return response.data;
};

export default api;
