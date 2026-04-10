import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware.js';

const BASE = 'http://localhost:3000/manager';

export const useManagerStore = create(
  persist(
    (set, get) => ({
      manager: null,

      summary: {
        events: 0,
        employees: 0,
        parents: 0,
        children: 0,
        routes: 0,
      },

      events: [],
      employees: [],
      parents: [],
      children: [],
      routes: [],
      divisionParents: [],
      divisionQueryRan: false,

      setManager: (managerData) => set({ manager: managerData }),

      /* ---------- dashboard ---------- */
      fetchSummary: async () => {
        const response = await fetch(`${BASE}/summary`);
        const data = await response.json();
        if (response.ok) set({ summary: data });
      },

      /* ---------- events ---------- */
      fetchEvents: async () => {
        const response = await fetch(`${BASE}/events`);
        const data = await response.json();
        if (response.ok) set({ events: data });
      },

      createEvent: async ({ event_info, event_date }) => {
        const { manager } = get();

        const response = await fetch(`${BASE}/events`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            event_info,
            event_date,
            manager_id: manager?.employee_id || null,
          }),
        });

        const data = await response.json();
        if (!response.ok) throw new Error(data.message || 'Failed to create event');

        await get().fetchEvents();
        await get().fetchSummary();
      },

      updateEvent: async (event_id, payload) => {
        const { manager } = get();

        const response = await fetch(`${BASE}/events/${event_id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...payload,
            manager_id: manager?.employee_id || null,
          }),
        });

        const data = await response.json();
        if (!response.ok) throw new Error(data.message || 'Failed to update event');

        await get().fetchEvents();
      },

      deleteEvent: async (event_id) => {
        const response = await fetch(`${BASE}/events/${event_id}`, {
          method: 'DELETE',
        });

        const data = await response.json();
        if (!response.ok) throw new Error(data.message || 'Failed to delete event');

        await get().fetchEvents();
        await get().fetchSummary();
      },

      /* ---------- employees ---------- */
      fetchEmployees: async () => {
        const response = await fetch(`${BASE}/employees`);
        const data = await response.json();
        if (response.ok) set({ employees: data });
      },

      createEmployee: async (payload) => {
        const response = await fetch(`${BASE}/employees`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

        const data = await response.json();
        if (!response.ok) throw new Error(data.message || 'Failed to create employee');

        await get().fetchEmployees();
        await get().fetchSummary();
      },

      updateEmployee: async (employee_id, payload) => {
        const response = await fetch(`${BASE}/employees/${employee_id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

        const data = await response.json();
        if (!response.ok) throw new Error(data.message || 'Failed to update employee');

        await get().fetchEmployees();
      },

      deleteEmployee: async (employee_id) => {
        const response = await fetch(`${BASE}/employees/${employee_id}`, {
          method: 'DELETE',
        });

        const data = await response.json();
        if (!response.ok) throw new Error(data.message || 'Failed to delete employee');

        await get().fetchEmployees();
        await get().fetchSummary();
      },

      /* ---------- parents ---------- */
      fetchParents: async () => {
        const response = await fetch(`${BASE}/parents`);
        const data = await response.json();
        if (response.ok) set({ parents: data });
      },

      createParent: async (payload) => {
        const response = await fetch(`${BASE}/parents`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

        const data = await response.json();
        if (!response.ok) throw new Error(data.message || 'Failed to create parent');

        await get().fetchParents();
        await get().fetchSummary();
      },

      updateParent: async (parent_id, payload) => {
        const response = await fetch(`${BASE}/parents/${parent_id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

        const data = await response.json();
        if (!response.ok) throw new Error(data.message || 'Failed to update parent');

        await get().fetchParents();
      },

      deleteParent: async (parent_id) => {
        const response = await fetch(`${BASE}/parents/${parent_id}`, {
          method: 'DELETE',
        });

        const data = await response.json();
        if (!response.ok) throw new Error(data.message || 'Failed to delete parent');

        await get().fetchParents();
        await get().fetchChildren();
        await get().fetchSummary();
      },

      /* ---------- children ---------- */
      fetchChildren: async () => {
        const response = await fetch(`${BASE}/children`);
        const data = await response.json();
        if (response.ok) set({ children: data });
      },

      createChild: async (payload) => {
        const response = await fetch(`${BASE}/children`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

        const data = await response.json();
        if (!response.ok) throw new Error(data.message || 'Failed to create child');

        await get().fetchChildren();
        await get().fetchSummary();
      },

      updateChild: async (child_id, payload) => {
        const response = await fetch(`${BASE}/children/${child_id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

        const data = await response.json();
        if (!response.ok) throw new Error(data.message || 'Failed to update child');

        await get().fetchChildren();
      },

      deleteChild: async (child_id) => {
        const response = await fetch(`${BASE}/children/${child_id}`, {
          method: 'DELETE',
        });

        const data = await response.json();
        if (!response.ok) throw new Error(data.message || 'Failed to delete child');

        await get().fetchChildren();
        await get().fetchRoutes();
        await get().fetchSummary();
      },

      assignChildToParent: async (child_id, parent_id) => {
        const response = await fetch(`${BASE}/child-parent-link`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ child_id, parent_id }),
        });

        const data = await response.json();
        if (!response.ok) throw new Error(data.message || 'Failed to assign child');

        await get().fetchChildren();
      },

      unassignChildFromParent: async (child_id, parent_id) => {
        const response = await fetch(`${BASE}/child-parent-link`, {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ child_id, parent_id }),
        });

        const data = await response.json();
        if (!response.ok) throw new Error(data.message || 'Failed to unassign child');

        await get().fetchChildren();
      },

      /* ---------- routes ---------- */
      fetchRoutes: async () => {
        const response = await fetch(`${BASE}/routes`);
        const data = await response.json();
        if (response.ok) set({ routes: data });
      },

      createRoute: async (payload) => {
        const response = await fetch(`${BASE}/routes`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

        const data = await response.json();
        if (!response.ok) throw new Error(data.message || 'Failed to create route');

        await get().fetchRoutes();
        await get().fetchSummary();
      },

      updateRoute: async (payload) => {
        const response = await fetch(`${BASE}/routes`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

        const data = await response.json();
        if (!response.ok) throw new Error(data.message || 'Failed to update route');

        await get().fetchRoutes();
      },

      deleteRoute: async ({ license_plate, employee_id }) => {
        const response = await fetch(`${BASE}/routes`, {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ license_plate, employee_id }),
        });

        const data = await response.json();
        if (!response.ok) throw new Error(data.message || 'Failed to delete route');

        await get().fetchRoutes();
        await get().fetchSummary();
      },

      fetchParentsWithAllChildren: async (child_ids) => {
        const response = await fetch('http://localhost:3000/manager/parents-with-all-children', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ child_ids }),
        });

        const data = await response.json();
        if (!response.ok) throw new Error(data.message || 'Failed to run division query');

        set({
          divisionParents: data,
          divisionQueryRan: true,
        });
      },

      logout: () => set({
        manager: null,
        summary: { events: 0, employees: 0, parents: 0, children: 0, routes: 0 },
        events: [],
        employees: [],
        parents: [],
        children: [],
        routes: [],
        divisionParents: [],
        divisionQueryRan: false,
      }),
    }),
    {
      name: 'manager-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);