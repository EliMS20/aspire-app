//employeeStore.js
import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware.js';

export const useEmployeeStore = create(
  persist(
    (set, get) => ({
      employee: null,
      assignedChildren: [],
      childAllergies: [],
      childMedNotes: [],
      todayAttendance: [],
      route: null,
      allChildren: [],
      allTodayAttendance: [],

      setEmployee: (employeeData) => set({ employee: employeeData }),

      fetchAssignedChildren: async () => {
        const { employee } = get();
        if (!employee) return;
        try {
          const response = await fetch("http://localhost:3000/employees/get_assigned_children", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ employee_id: employee.employee_id }),
          });
          const data = await response.json();
          if (response.ok) set({ assignedChildren: data });
        } catch (error) {
          console.error(error);
        }
      },

      fetchAllChildren: async () => {
        try {
          const response = await fetch("http://localhost:3000/employees/get_all_children", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
          });
          const data = await response.json();
          if (response.ok) set({ allChildren: data });
        } catch (error) {
          console.error(error);
        }
      },

      fetchAllAttendanceToday: async () => {
        try {
          const response = await fetch("http://localhost:3000/employees/get_all_attendance_today", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
          });
          const data = await response.json();
          if (response.ok) set({ allTodayAttendance: data });
        } catch (error) {
          console.error(error);
        }
      },

      fetchChildAllergies: async () => {
        const { assignedChildren } = get();
        if (!assignedChildren || assignedChildren.length === 0) return;
        const ids = assignedChildren.map(child => child.child_id);
        try {
          const response = await fetch("http://localhost:3000/employees/get_children_allergies", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ child_ids: ids }),
          });
          const data = await response.json();
          if (response.ok) set({ childAllergies: data });
        } catch (error) {
          console.error(error);
        }
      },

      fetchChildMedNotes: async () => {
        const { assignedChildren } = get();
        if (!assignedChildren || assignedChildren.length === 0) return;
        const ids = assignedChildren.map(child => child.child_id);
        try {
          const response = await fetch("http://localhost:3000/employees/get_children_med_notes", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ child_ids: ids }),
          });
          const data = await response.json();
          if (response.ok) set({ childMedNotes: data });
        } catch (error) {
          console.error(error);
        }
      },

      fetchTodayAttendance: async () => {
        const { assignedChildren } = get();
        if (!assignedChildren || assignedChildren.length === 0) return;
        const ids = assignedChildren.map(child => child.child_id);
        try {
          const response = await fetch("http://localhost:3000/employees/get_attendance_today", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ child_ids: ids }),
          });
          const data = await response.json();
          if (response.ok) set({ todayAttendance: data });
        } catch (error) {
          console.error(error);
        }
      },

      fetchRoute: async () => {
        const { employee } = get();
        if (!employee) return;
        try {
          const response = await fetch("http://localhost:3000/employees/get_employee_route", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ employee_id: employee.employee_id }),
          });
          const data = await response.json();
          if (response.ok) set({ route: data[0] || null });
        } catch (error) {
          console.error(error);
        }
      },

      markAbsent: async (child_id) => {
        try {
          await fetch("http://localhost:3000/employees/mark_absent", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ child_id }),
          });
          await get().fetchAllAttendanceToday();
        } catch (error) {
          console.error(error);
        }
      },

      markPresent: async (child_id) => {
        try {
          await fetch("http://localhost:3000/employees/mark_present", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ child_id }),
          });
          await get().fetchAllAttendanceToday();
        } catch (error) {
          console.error(error);
        }
      },

      logout: () => set({
        employee: null,
        assignedChildren: [],
        childAllergies: [],
        childMedNotes: [],
        todayAttendance: [],
        route: null,
        allChildren: [],
        allTodayAttendance: [],
      }),
    }),
    {
      name: 'employee-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
