import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware.js';


export const useEmployeeStore = create(
    persist( 
        (set, get) => ( {
            employee: null,

            setEmployee: (employeeData) => set({ employee: employeeData }),
            
            logout: async () => set({ employee: null, }),
        }),
        {
            name: 'employee-storage', 
            storage: createJSONStorage(() => AsyncStorage),
        }
    )
);