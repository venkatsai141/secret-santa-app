// src/services/admin.service.js
import api from "./api";

/**
 * Admin API helpers
 */
export async function getMyGroupsAdmin() {
  try {
    const res = await api.get("/admin/my-groups");
    return res.data;
  } catch (err) {
    const msg =
      err?.response?.data?.message ||
      err?.message ||
      "Failed to fetch admin groups";
    throw new Error(msg);
  }
}

/**
 * Shuffle group (keep existing behavior)
 */
export async function shuffleGroup(groupId) {
  try {
    const res = await api.post(`/admin/shuffle/${groupId}`, { eventId: groupId });
    return res.data;
  } catch (err) {
    const message =
      err?.response?.data?.message ||
      err?.message ||
      "Failed to shuffle group";
    throw new Error(message);
  }
}

/**
 * Fetch group status details for an admin:
 * - mappings (santa -> recipient)
 * - recipient wishes (with status)
 * - recipient addresses (with status)
 *
 * Backend route used: GET /admin/group-status/:groupId
 * If your backend uses different path, change accordingly.
 */
// src/services/admin.service.js (replace getGroupStatus)
export async function getGroupStatus(groupId) {
  // try preferred path first (frontend expected name), then fallback to backend's gift-status
  const candidates = [
    `admin/group-status/${groupId}`,
    `admin/gift-status/${groupId}`,
    `/status/${groupId}` // optional 3rd fallback if you ever have different name
  ];

  for (const path of candidates) {
    try {
      const res = await api.get(path);
      const body = res.data || {};

      // normalize empty object or missing keys into expected shape
      return {
        mappings: Array.isArray(body.mappings) ? body.mappings : (Array.isArray(body.map) ? body.map : []),
        wishes: Array.isArray(body.wishes) ? body.wishes : (Array.isArray(body.recipientWishes) ? body.recipientWishes : []),
        addresses: Array.isArray(body.addresses) ? body.addresses : (Array.isArray(body.recipientAddresses) ? body.recipientAddresses : []),
        acknowledgements: Array.isArray(body.acknowledgements) ? body.acknowledgements : (Array.isArray(body.acks) ? body.acks : []),
        // include raw for debugging if needed
        __raw: body,
      };
    } catch (err) {
      // if 404, try next candidate; for other errors rethrow
      const status = err?.response?.status;
      if (status === 404) {
        // try next endpoint
        continue;
      } else {
        console.error("[admin.service] getGroupStatus error:", err?.response || err?.message || err);
        const message =
          err?.response?.data?.message ||
          err?.message ||
          "Failed to fetch group status";
        throw new Error(message);
      }
    }
  }

  // if all candidates 404 or failed, return empty normalized shape
  return { mappings: [], wishes: [], addresses: [], acknowledgements: [], __raw: {} };
}


/**
 * Approve a wish (admin action)
 * POST /admin/approve-wish/:wishId
 */
export async function approveWish(wishId) {
  try {
    const res = await api.post(`/admin/approve-wish/${wishId}`);
    return res.data;
  } catch (err) {
    const message =
      err?.response?.data?.message ||
      err?.message ||
      "Failed to approve wish";
    throw new Error(message);
  }
}

/**
 * Approve an address for a participant in a group
 * POST /admin/approve-address/:groupId/:userId
 */
export async function approveAddress(groupId, userId) {
  try {
    const res = await api.post(`/admin/approve-address/${groupId}/${userId}`);
    return res.data;
  } catch (err) {
    const message =
      err?.response?.data?.message ||
      err?.message ||
      "Failed to approve address";
    throw new Error(message);
  }
}

/**
 * (Optional) Force-send emails for a group (if you have such an endpoint)
 * POST /admin/send-emails/:groupId
 */
export async function sendEmails(groupId) {
  try {
    const res = await api.post(`/admin/send-emails/${groupId}`);
    return res.data;
  } catch (err) {
    const message =
      err?.response?.data?.message ||
      err?.message ||
      "Failed to send emails";
    throw new Error(message);
  }
}

export default {
  getMyGroupsAdmin,
  shuffleGroup,
  getGroupStatus,
  approveWish,
  approveAddress,
  sendEmails,
};
