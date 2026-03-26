//parentStore.js
import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware.js';

export const useParentStore = create(
  persist(
    (set, get) => ({
      parent: null,
      children: [],
      absences: [],
      child_allergies: [],
      child_med_notes: [],
      emergency_contacts: [],
      absence_counts: [],

      setParent: (parentData) => set({ parent: parentData }),

      fetchChildren: async () => {
        const { parent } = get();
        if (!parent) return;
        
        try {
          const response = await fetch("http://localhost:3000/parents/get_parent_children", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ parent_id: parent.parent_id}),
          });

          const data = await response.json();
          if (response.ok) {
            set({ children: data });
          }
        } catch (error) {
          console.error(error);
        }
      },

      fetchAbsences: async () => {
        const { children } = get();
        if (!children || children.length === 0) return;

        const ids = children.map(child => child.child_id);
        
        try {
          const response = await fetch("http://localhost:3000/parents/get_absences", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ child_ids: ids }),
          });

          const data = await response.json();
          if (response.ok) {
            set({ absences: data });
          }
        } catch (error) {
          console.error(error);
        }
      },

      fetchAllergies: async () => {
        const { children } = get();
        if (!children || children.length === 0) return;
        
        const ids = children.map(child => child.child_id);

        try {
          const response = await fetch("http://localhost:3000/medical/get_allergies", {
            method: "POST",
            headers: { "Content-Type": "application/json"},
            body: JSON.stringify({child_ids: ids}),
          });

          const data = await response.json();
          if (response.ok){
            set({ child_allergies: data });
          }
        }
        catch (error) {
          console.error(error);
        }
      },

      fetchMedNotes: async () => {
        const { children } = get();
        if (!children || children.length === 0) return;
        
        const ids = children.map(child => child.child_id);

        try {
          const response = await fetch("http://localhost:3000/medical/get_med_notes", {
            method: "POST",
            headers: { "Content-Type": "application/json"},
            body: JSON.stringify({child_ids: ids}),
          });

          const data = await response.json();
          if (response.ok){
            set({ child_med_notes: data });
          }
        }
        catch (error) {
          console.error(error);
        }
      },

      fetchEmergencyContacts: async () => {
        const {parent} = get();
        if (!parent) return;

        try {
          const response = await fetch("http://localhost:3000/parents/get_emergency_contacts", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ parent_id: parent.parent_id }),
          });

          const data = await response.json();
          if (response.ok) {
            set({ emergency_contacts: data });
          } else {
            console.error("Failed to fetch emergency contacts:", data.message);
          }
        } catch (error) {
          console.error("Error fetching emergency contacts:", error);
        }
      },

      fetchAbsenceCounts: async () => {
        const { children } = get();
        if (!children || children.length === 0) return;

        const ids = children.map(child => child.child_id);

        try {
          const response = await fetch("http://localhost:3000/parents/get_children_monthly_absences", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ child_ids: ids }),
          });

          const data = await response.json();
          if (response.ok) {
            set({ absence_counts: data });
          }
        } catch (error) {
          console.error("Error fetching absence counts:", error);
        }
      },

      deleteChild: async (child_id) => {
        try {
          const response = await fetch("http://localhost:3000/parents/remove_child", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ child_id: child_id }),
          });

          if (response.ok) {
            set((state) => ({
              children: state.children.filter(c => c.child_id !== child_id),
              absence_counts: state.absence_counts.filter(a => a.child_id !== child_id),
              child_allergies: state.child_allergies.filter(a => a.child_id !== child_id),
              child_med_notes: state.child_med_notes.filter(m => m.child_id !== child_id)
            }));
          }
        } catch (error) {
          console.error("Delete failed:", error);
        }
      },

      logout: () => set({ parent: null, children: [], 
        absences: [], emergency_contacts: [], child_allergies: [],
        child_med_notes: [], absence_counts: [],}),
    }),
    {
      name: 'parent-storage', 
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);