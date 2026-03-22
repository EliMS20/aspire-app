import { Stack } from "expo-router";


import "./global.css";

export default function RootLayout() {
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

    </Stack>
    
}
