import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware.js';

export const useParentStore = create(
  persist(
    (set) => ({
      parent: null,
      children: [],

      setParent: (parentData) => set({ parent: parentData }),
      setChildren: (childrenData) => set({ children: childrenData }),

      logout: () => set({ parent: null, children: [] }),
    }),
    {
      name: 'parent-storage', 
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);