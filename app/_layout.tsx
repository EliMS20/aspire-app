import { useEmployeeStore } from "@/store/employeeStore";
import { useManagerStore } from "@/store/managerStore";
import { useParentStore } from "@/store/parentStore";
import { Stack, useRouter, useSegments } from "expo-router";
import { useEffect } from "react";

import "./global.css";

export default function RootLayout() {

const router = useRouter();
  const segments = useSegments();

  // Subscribe to all three stores
  const parent = useParentStore((state) => state.parent);
  const employee = useEmployeeStore((state) => state.employee);
  const manager = useManagerStore((state) => state.manager);

  useEffect(() => {
    const s = segments as string[];
    
    const isInsideParent = s.includes('(parent)');
    const isInsideEmployee = s.includes('(employee)');
    const isInsideManager = s.includes('(manager)');

    if (isInsideParent && !parent) {
      router.replace("/");
    } 
    
    // uncomment when login is properly set up
    // else if (isInsideEmployee && !employee) {
    //   router.replace("/");
    // } else if (isInsideManager && !manager) {
    //   router.replace("/");
    // }

  }, [parent, employee, manager, segments]);

  return <Stack>

    <Stack.Screen 
      name="(auth)"
      options={{headerShown: false}}
    />

    <Stack.Screen 
      name="(tabs)"
      options={{headerShown: false}}
    />

    <Stack.Screen
    name="(parent)"
    options={{headerShown: false}}
    />

    <Stack.Screen
    name="(employee)"
    options={{headerShown: false}}
    />

    <Stack.Screen
    name="(manager)"
    options={{headerShown: false}}
    />

    </Stack>
    
}
