// src/services/user.service.js
import api from "./api";

/**
 * Helper to normalize responses that might be [] or { groups: [] } or { data: [] }
 */
function normalizeGroups(resp) {
  if (Array.isArray(resp)) return resp;
  if (!resp) return [];
  if (Array.isArray(resp.groups)) return resp.groups;
  if (Array.isArray(resp.data)) return resp.data;
  if (Array.isArray(resp.result)) return resp.result;
  // if single object looks like a group
  if (resp._id || resp.id) return [resp];
  return [];
}

export async function getMyGroups() {
  try {
    console.debug("[user.service] GET /user/my-groups -> starting");
    const res = await api.get("/user/my-groups");
    console.debug("[user.service] GET /user/my-groups -> status:", res.status, "data:", res.data);
    return normalizeGroups(res.data);
  } catch (err) {
    console.error("[user.service] GET /user/my-groups error:", err?.response || err?.message || err);
    const message =
      err?.response?.data?.message ||
      err?.message ||
      "Failed to fetch groups";
    throw new Error(message);
  }
}

export async function submitAddress(groupId, payload) {
  try {
    console.debug("[user.service] POST /user/submit-address/%s body:", groupId, payload);
    const res = await api.post(`/user/submit-address/${groupId}`, payload);
    console.debug("[user.service] submitAddress ->", res.status, res.data);
    return res.data;
  } catch (err) {
    console.error("[user.service] submitAddress error:", err?.response || err?.message || err);
    const message =
      err?.response?.data?.message ||
      err?.message ||
      "Failed to submit address";
    throw new Error(message);
  }
}

export async function setWish(groupId, payload) {
  try {
    console.debug("[user.service] POST /user/set-wish/%s body:", groupId, payload);
    const res = await api.post(`/user/set-wish/${groupId}`, payload);
    console.debug("[user.service] setWish ->", res.status, res.data);
    return res.data;
  } catch (err) {
    console.error("[user.service] setWish error:", err?.response || err?.message || err);
    const message =
      err?.response?.data?.message ||
      err?.message ||
      "Failed to set wish";
    throw new Error(message);
  }
}

export async function getMyAssignment(groupId) {
  try {
    console.debug("[user.service] GET /user/my-assignment/%s", groupId);
    const res = await api.get(`/user/my-assignment/${groupId}`);
    console.debug("[user.service] getMyAssignment ->", res.status, res.data);
    return res.data;
  } catch (err) {
    console.error("[user.service] getMyAssignment error:", err?.response || err?.message || err);
    const message =
      err?.response?.data?.message ||
      err?.message ||
      "You are not assigned as a Santa";
    throw new Error(message);
  }
}

export async function acknowledgeGift(groupId) {
  try {
    console.debug("[user.service] POST /user/acknowledge/%s", groupId);
    const res = await api.post(`/user/acknowledge/${groupId}`);
    console.debug("[user.service] acknowledgeGift ->", res.status, res.data);
    return res.data;
  } catch (err) {
    console.error("[user.service] acknowledgeGift error:", err?.response || err?.message || err);
    const message =
      err?.response?.data?.message ||
      err?.message ||
      "Failed to acknowledge gift";
    throw new Error(message);
  }
}

export default {
  getMyGroups,
  submitAddress,
  setWish,
  getMyAssignment,
  acknowledgeGift,
};
