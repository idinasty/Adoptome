import axios from "axios";

export const api = axios.create({
  baseURL: "https://late-flies-try.loca.lt", // Usa la URL de Localtunnel
});

export function setAuthToken(token) {
  if (token) {
    api.defaults.headers.common.Authorization = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common.Authorization;
  }
}


