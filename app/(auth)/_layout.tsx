import { Tabs } from "expo-router";
import { LogInIcon, FilePen } from "lucide-react-native";

export default function AuthLayout() {
  return (
  <Tabs
        screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#2563eb',
        tabBarInactiveTintColor: '#6b7280',
        tabBarStyle: {
          borderTopWidth: 1,
          borderTopColor: '#e5e7eb',
          backgroundColor: '#ffffff',

        },
        tabBarLabelStyle: {
          fontSize: 12,
        },
      }}>
    
    <Tabs.Screen
        name="index"
        options={{
            title: 'Log in',
            headerShown: false,
            tabBarIcon: ({color, size}) => (<LogInIcon color={color} size={size} />)
        }}
    />

    <Tabs.Screen
        name="signup"
        options={{
            title: 'Sign up',
            headerShown: false,
            tabBarIcon: ({color, size}) => (<FilePen color={color} size={size} />)
        }}
    />


  </Tabs>)
}