import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware.js';


export const useManagerStore = create(
    persist( 
        (set, get) => ( {
            manager: null,

            setManager: (managerData) => set({ manager: managerData }),

            logout: async () => set({ manager: null, }),
        }),
        {
            name: 'manager-storage', 
            storage: createJSONStorage(() => AsyncStorage),
        }
    )
);