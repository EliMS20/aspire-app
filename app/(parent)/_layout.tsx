import { useParentStore } from '@/store/parentStore';
import { Tabs } from 'expo-router';
import { Baby, ClipboardList, Home, User } from 'lucide-react-native';

export default function ParentLayout() {
  const parent = useParentStore((state) => state.parent);

  if(!parent){
    return null;
  }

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
        name="parent-home"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, size }) => <Home color={color} size={size} />,
        }}
      />

      <Tabs.Screen
        name="parent-children"
        options={{
          title: 'Children',
          tabBarIcon: ({ color, size }) => <Baby color={color} size={size} />,
        }}
      />

      <Tabs.Screen
        name="child-attendance"
        options={{
          title: 'Attendance',
          tabBarIcon: ({ color, size }) => (
            <ClipboardList color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color, size }) => <User color={color} size={size} />,
        }}
      />
    </Tabs>
  );
}
