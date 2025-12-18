// src/store/group.store.js
import { create } from "zustand";
import { persist } from "zustand/middleware";

/**
 * Group store
 *
 * Exposes:
 * - groups: array
 * - activeGroupId: id of the active group (original)
 * - groupId: alias kept for compatibility with components that read `groupId`
 *
 * Methods:
 * - setGroups(groups)
 * - setActiveGroup(groupId)
 * - addGroup(group)
 * - clearGroup()
 *
 * Notes:
 * - We keep both activeGroupId and groupId in state to avoid breaking existing components.
 * - When groups are set or changed we try to pick a sensible default active group.
 */
export const useGroupStore = create(
  persist(
    (set, get) => ({
      groups: [],
      // canonical active id
      activeGroupId: null,
      // compatibility alias
      groupId: null,

      setGroups: (groups) =>
        set((state) => {
          // normalize groups array to ensure _id/id presence
          const normalized = Array.isArray(groups) ? groups : [];
          const firstId =
            normalized.length > 0 ? (normalized[0]._id || normalized[0].id || null) : null;

          // prefer keeping current activeGroupId if it exists in the new list
          const currentActive = state.activeGroupId;
          const found = normalized.find((g) => (g._id || g.id) === currentActive);

          const active = found ? currentActive : firstId;

          return {
            groups: normalized,
            activeGroupId: active,
            groupId: active,
          };
        }),

      setActiveGroup: (groupId) =>
        set(() => ({
          activeGroupId: groupId,
          groupId: groupId,
        })),

      addGroup: (group) =>
        set((state) => {
          const id = group?._id || group?.id || null;
          const newGroups = Array.isArray(state.groups) ? [...state.groups, group] : [group];
          const newActive = id || state.activeGroupId || (newGroups[0]?._id || newGroups[0]?.id || null);

          return {
            groups: newGroups,
            activeGroupId: newActive,
            groupId: newActive,
          };
        }),

      clearGroup: () =>
        set({
          groups: [],
          activeGroupId: null,
          groupId: null,
        }),
    }),
    {
      name: "group-storage", // persisted key
    }
  )
);

export default useGroupStore;
