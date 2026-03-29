import { router } from 'expo-router';
import { CalendarDays, LogOut, Route, Users } from 'lucide-react-native';
import { useEffect } from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { auth } from '../../firebase';
import { useManagerStore } from '../../store/managerStore';

export default function ManagerHome() {
  const manager = useManagerStore((state) => state.manager);
  const summary = useManagerStore((state) => state.summary);
  const fetchSummary = useManagerStore((state) => state.fetchSummary);
  const logoutManager = useManagerStore((state) => state.logout);

  useEffect(() => {
    fetchSummary();
  }, []);

  const handleLogout = async () => {
    await auth.signOut();
    logoutManager();
    router.replace('/');
  };

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-blue-700">
      <View className="flex-1 bg-gray-50">
        <ScrollView className="flex-1">
          <View className="bg-blue-700 px-6 pt-6 pb-10">
            <Text className="text-sm text-white/80">Manager Portal</Text>
            <Text className="text-3xl font-bold text-white mt-1">
              Hello, {manager?.first_name || 'Manager'}!
            </Text>
          </View>

          <View className="px-6 -mt-4">
            <View className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
              <Text className="text-lg font-bold text-gray-900 mb-4">Quick Summary</Text>

              <View className="flex-row flex-wrap">
                <View className="w-1/2 mb-4">
                  <Text className="text-2xl font-bold text-blue-700">{summary.events}</Text>
                  <Text className="text-gray-600">Events</Text>
                </View>

                <View className="w-1/2 mb-4">
                  <Text className="text-2xl font-bold text-blue-700">{summary.employees}</Text>
                  <Text className="text-gray-600">Employees</Text>
                </View>

                <View className="w-1/2 mb-4">
                  <Text className="text-2xl font-bold text-blue-700">{summary.parents}</Text>
                  <Text className="text-gray-600">Parents</Text>
                </View>

                <View className="w-1/2 mb-4">
                  <Text className="text-2xl font-bold text-blue-700">{summary.children}</Text>
                  <Text className="text-gray-600">Children</Text>
                </View>

                <View className="w-1/2">
                  <Text className="text-2xl font-bold text-blue-700">{summary.routes}</Text>
                  <Text className="text-gray-600">Routes</Text>
                </View>
              </View>
            </View>

            <View className="mt-6 gap-4">
              <TouchableOpacity
                className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 flex-row items-center gap-4"
                onPress={() => router.push('/people')}
              >
                <Users color="#2563eb" size={28} />
                <View>
                  <Text className="font-bold text-gray-900">Manage People</Text>
                  <Text className="text-gray-500">Employees, parents, children, assignments</Text>
                </View>
              </TouchableOpacity>

              <TouchableOpacity
                className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 flex-row items-center gap-4"
                onPress={() => router.push('/routes')}
              >
                <Route color="#2563eb" size={28} />
                <View>
                  <Text className="font-bold text-gray-900">Manage Routes</Text>
                  <Text className="text-gray-500">Vehicles, pickups, assigned children</Text>
                </View>
              </TouchableOpacity>

              <TouchableOpacity
                className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 flex-row items-center gap-4"
                onPress={() => router.push('/events')}
              >
                <CalendarDays color="#2563eb" size={28} />
                <View>
                  <Text className="font-bold text-gray-900">Manage Events</Text>
                  <Text className="text-gray-500">Create, update, delete daycare events</Text>
                </View>
              </TouchableOpacity>

              <TouchableOpacity
                className="bg-red-600 rounded-2xl p-5 items-center"
                onPress={handleLogout}
              >
                <Text className="text-white font-bold">Log Out</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}