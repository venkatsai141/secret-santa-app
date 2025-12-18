// src/services/group.service.js
import api from "./api";

/**
 * CREATE GROUP
 * Accepts a plain string `name`
 * Optional `token` param to attach Authorization header directly and avoid race conditions.
 */
export async function createGroup(name, token) {
  try {
    const headers = token ? { Authorization: `Bearer ${token}` } : undefined;
    const res = await api.post("/group/create", { name }, { headers });
    return res.data;
  } catch (err) {
    const message =
      err?.response?.data?.message ||
      err?.message ||
      "Failed to create group";
    throw new Error(message);
  }
}

/**
 * JOIN GROUP
 * Accepts a plain string `joinCode`
 * Optional `token` param to attach Authorization header directly.
 */
export async function joinGroup(joinCode, token) {
  try {
    const headers = token ? { Authorization: `Bearer ${token}` } : undefined;
    const res = await api.post("/group/join", { joinCode }, { headers });
    return res.data;
  } catch (err) {
    const message =
      err?.response?.data?.message ||
      err?.message ||
      "Failed to join group";
    throw new Error(message);
  }
}

export default {
  createGroup,
  joinGroup,
};
