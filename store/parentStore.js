import { create } from 'zustand';

export const useParentStore = create((set) => ({
  // The initial state
  parent: null,
  children: [],

  // Action to save user data
  setParent: (parentData) => set({ parent: parentData }),

  setChildren: (childrenData) => set({ children: childrenData }),

  // Action to clear user data (Logout)
  logout: () => set({ parent: null, children: [] }),
}));