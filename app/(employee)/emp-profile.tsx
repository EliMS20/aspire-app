import { router } from 'expo-router';
import { Bell, LogOut, Mail, MapPin, Pencil, Phone, Settings, Users } from 'lucide-react-native';
import { Alert, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import React, { useEffect } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { auth } from "../../firebase";
import { useEmployeeStore } from '../../store/employeeStore';

export default function ProfileScreen() {
  const employee = useEmployeeStore((state) => state.employee);
  const assignedChildren = useEmployeeStore((state) => state.assignedChildren);
  const route = useEmployeeStore((state) => state.route);
  const logout = useEmployeeStore((state) => state.logout);
  const fetchRoute = useEmployeeStore((state) => state.fetchRoute);

  useEffect(() => {
    fetchRoute();
  }, []);

  const initials = employee
    ? `${employee.first_name?.[0] ?? ''}${employee.last_name?.[0] ?? ''}`.toUpperCase()
    : '??';

  const handleLogout = async () => {
    try {
      await auth.signOut();
      logout();
      router.replace("/");
    } catch (error: any) {
      Alert.alert("logout error", error.message);
    }
  };

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-emerald-700">
      <View className='flex-1 bg-gray-50'>
        <ScrollView className="flex-1">
          {/* Header */}
          <View className="bg-emerald-700 px-6 pt-6 pb-12">
            <View className="flex-row justify-between items-start mb-6">
              <Text className="text-2xl font-semibold text-white">Profile</Text>
              <TouchableOpacity className="p-2 bg-emerald-800 rounded-lg">
                <Settings color="#ffffff" size={20} />
              </TouchableOpacity>
            </View>

            {/* Employee Card */}
            <View className="bg-white/10 rounded-xl p-4 border border-white/20">
              <View className="flex-row items-center gap-4">
                <View className="w-16 h-16 bg-emerald-500 rounded-full items-center justify-center">
                  <Text className="text-white text-2xl font-semibold">{initials}</Text>
                </View>
                <View>
                  <Text className="text-lg font-semibold text-white">
                    {employee ? `${employee.first_name} ${employee.last_name}` : 'Employee'}
                  </Text>
                  <Text className="text-sm text-white/90">Employee Account</Text>
                </View>
              </View>
            </View>
          </View>

          {/* Contact Information */}
          <View className="px-6 -mt-6 mb-6">
            <View className="bg-white rounded-xl shadow-md p-5">
              <Text className="font-semibold text-gray-900 mb-3">Contact Information</Text>

              <View className="gap-4">
                <View className="flex-row items-center gap-3">
                  <Mail color="#059669" size={20} />
                  <View className="flex-1">
                    <Text className="text-xs text-gray-500">Email</Text>
                    <Text className="text-sm text-gray-700">{employee?.email ?? '-'}</Text>
                  </View>
                  <TouchableOpacity className="p-2">
                    <Pencil color="#9ca3af" size={16} />
                  </TouchableOpacity>
                </View>

                <View className="flex-row items-center gap-3">
                  <Phone color="#059669" size={20} />
                  <View className="flex-1">
                    <Text className="text-xs text-gray-500">Phone</Text>
                    <Text className="text-sm text-gray-700">{employee?.phone_number ?? '-'}</Text>
                  </View>
                  <TouchableOpacity className="p-2">
                    <Pencil color="#9ca3af" size={16} />
                  </TouchableOpacity>
                </View>

                <View className="flex-row items-center gap-3">
                  <MapPin color="#059669" size={20} />
                  <View className="flex-1">
                    <Text className="text-xs text-gray-500">Address</Text>
                    <Text className="text-sm text-gray-700">Insert an address</Text>
                  </View>
                  <TouchableOpacity className="p-2">
                    <Pencil color="#9ca3af" size={16} />
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </View>

          {/* Assigned Children */}
          <View className="px-6 mb-6">
            <Text className="font-semibold text-gray-900 mb-3">Assigned Children</Text>
            <View className="bg-white rounded-xl shadow-md">
              {assignedChildren.length === 0 ? (
                <View className="p-4">
                  <Text className="text-gray-400 text-sm">No children assigned.</Text>
                </View>
              ) : (
                assignedChildren.map((child: any, index: number) => (
                  <View
                    key={child.child_id}
                    className={`p-4 flex-row items-center gap-3 ${index < assignedChildren.length - 1 ? 'border-b border-gray-100' : ''}`}
                  >
                    <View className="w-10 h-10 bg-emerald-100 rounded-full items-center justify-center">
                      <Users color="#059669" size={20} />
                    </View>
                    <Text className="font-medium text-gray-900">
                      {child.first_name} {child.last_name}
                    </Text>
                  </View>
                ))
              )}
            </View>
          </View>

          {/* My Route */}
          <View className="px-6 mb-6">
            <Text className="font-semibold text-gray-900 mb-3">My Route</Text>
            <View className="bg-white rounded-xl shadow-md p-4">
              {route ? (
                <View className="gap-3">
                  <View className="flex-row items-center gap-3">
                    <MapPin color="#059669" size={20} />
                    <View>
                      <Text className="text-xs text-gray-500">Start</Text>
                      <Text className="text-sm text-gray-700">{route.start_address ?? '-'}</Text>
                    </View>
                  </View>
                  <View className="flex-row items-center gap-3">
                    <MapPin color="#dc2626" size={20} />
                    <View>
                      <Text className="text-xs text-gray-500">End</Text>
                      <Text className="text-sm text-gray-700">{route.end_address ?? '-'}</Text>
                    </View>
                  </View>
                  <View className="flex-row items-center gap-3">
                    <View className="w-5 h-5 items-center justify-center">
                      <Text className="text-base">🚌</Text>
                    </View>
                    <View>
                      <Text className="text-xs text-gray-500">Vehicle</Text>
                      <Text className="text-sm text-gray-700">{route.license_plate ?? '-'}</Text>
                    </View>
                  </View>
                </View>
              ) : (
                <Text className="text-gray-400 text-sm">No route assigned.</Text>
              )}
            </View>
          </View>

          {/* Settings Options */}
          <View className="px-6 mb-6">
            <View className="bg-white rounded-xl shadow-md">
              <TouchableOpacity className="p-4 border-b border-gray-100 flex-row items-center gap-3">
                <Bell color="#4b5563" size={20} />
                <Text className="flex-1 text-gray-900">Notification Settings</Text>
                <Text className="text-sm text-gray-500">›</Text>
              </TouchableOpacity>
              <TouchableOpacity className="p-4 border-b border-gray-100 flex-row items-center gap-3">
                <Settings color="#4b5563" size={20} />
                <Text className="flex-1 text-gray-900">Account Settings</Text>
                <Text className="text-sm text-gray-500">›</Text>
              </TouchableOpacity>
              <TouchableOpacity className="p-4 flex-row items-center gap-3" onPress={handleLogout}>
                <LogOut color="#dc2626" size={20} />
                <Text className="flex-1 text-red-600">Log Out</Text>
                <Text className="text-sm text-red-600">›</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}
