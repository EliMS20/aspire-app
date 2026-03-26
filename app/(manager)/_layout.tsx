import { Tabs } from 'expo-router';
import { Home } from 'lucide-react-native';
// import { useManagerStore } from '@/store/managerStore'; // uncomment when login setup

export default function ParentLayout() {
  // uncomment this code later when you properly set up login
  // const manager = useManagerStore((state) => state.manager);
  // if (!manager) return null;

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
      }}
    >
      <Tabs.Screen
        name="manager-home"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, size }) => <Home color={color} size={size} />,
        }}
      />

    </Tabs>
  );
}
