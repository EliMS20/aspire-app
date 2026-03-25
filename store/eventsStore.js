//eventsStore.js
import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware.js';

export const useEventsStore = create(
    persist( 
        (set, get) => ( {
            events: [],
            fetchEvents: async () => {
                try {
                    const response = await fetch('http://localhost:3000/events/get_events');
                    if (!response.ok) {
                        throw new Error('Failed to fetch events');
                    }
                    const data = await response.json();
                    set({ events: data });

                } catch (error) {
                    console.error("Error fetching events:", error);
                }
            },
            logout: () => set({events: [], }),
        }),
        {
            name: 'events-storage', 
            storage: createJSONStorage(() => AsyncStorage),
        }
    )
);