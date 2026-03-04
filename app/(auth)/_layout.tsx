import { Tabs } from "expo-router";

export default function AuthLayout() {
  return <Tabs>
    
    <Tabs.Screen
        name="index"
        options={{
            title: 'Login',
            headerShown: false
        }}
    />

    <Tabs.Screen
        name="signup"
        options={{
            title: 'signup',
            headerShown: false
        }}
    />


  </Tabs>
}