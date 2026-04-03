import { useRouter } from 'expo-router';
import { Bell, ClipboardCheck, MapPin, ShieldAlert, Users } from 'lucide-react-native';
import React, { useEffect } from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useEmployeeStore } from '../../store/employeeStore';

export default function EmployeeHomeScreen() {
  const router = useRouter();
  const employee = useEmployeeStore((state) => state.employee);
  const childMedNotes = useEmployeeStore((state) => state.childMedNotes);
  const fetchChildMedNotes = useEmployeeStore((state) => state.fetchChildMedNotes);
  const fetchChildAllergies = useEmployeeStore((state) => state.fetchChildAllergies);

  useEffect(() => {
    fetchChildMedNotes();
    fetchChildAllergies();
  }, []);

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-emerald-700">
      <View className='flex-1 bg-gray-50'>
        <ScrollView className="flex-1">
          {/* Header */}
          <View className="bg-emerald-700 px-6 pt-6 pb-12">
            <View className="flex-row items-center justify-between mb-6">
              <View>
                <Text className="text-emerald-100 text-sm font-medium">Daycare Staff Portal</Text>
                <Text className="text-3xl font-bold text-white mt-1">Hello, {employee?.first_name ?? 'Staff'}!</Text>
              </View>
              <TouchableOpacity className="p-3 bg-white/20 rounded-full">
                <Bell color="#ffffff" size={24} />
              </TouchableOpacity>
            </View>

            {/* Attendance Quick Action (Doc Requirement: NotifiesAttendance) */}
            <View className="bg-white rounded-2xl p-5 shadow-sm">
              <View className="flex-row items-center gap-3 mb-3">
                <View className="bg-amber-100 p-2 rounded-lg">
                  <ShieldAlert color="#d97706" size={20} />
                </View>
                <Text className="text-lg font-bold text-gray-900">Critical Alerts</Text>
              </View>
              <Text className="text-gray-600 mb-4">
                {childMedNotes.length} {childMedNotes.length === 1 ? 'child has' : 'children have'} medical notes today (Allergies/Medication).
              </Text>
              <TouchableOpacity className="bg-emerald-600 py-3 rounded-xl items-center">
                <Text className="text-white font-bold text-base">Review Medical Notes</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Grid Actions (Doc Requirement: TakesCareOf & Routes) */}
          <View className="px-6 -mt-6">
            <View className="flex-row gap-4 mb-4">
              <TouchableOpacity
                className="flex-1 bg-white p-5 rounded-2xl shadow-sm border border-gray-100 items-center"
                onPress={() => router.push('/roster')}
              >
                <Users color="#059669" size={32} />
                <Text className="mt-2 font-bold text-gray-900 text-center">Assigned Children</Text>
              </TouchableOpacity>
              <TouchableOpacity className="flex-1 bg-white p-5 rounded-2xl shadow-sm border border-gray-100 items-center">
                <MapPin color="#059669" size={32} />
                <Text className="mt-2 font-bold text-gray-900 text-center">Route Status</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity className="w-full bg-white p-5 rounded-2xl shadow-sm border border-gray-100 flex-row items-center gap-4">
               <ClipboardCheck color="#059669" size={28} />
               <View>
                 <Text className="font-bold text-gray-900">Notify Attendance</Text>
                 <Text className="text-gray-500 text-sm">Send update to parents</Text>
               </View>
            </TouchableOpacity>
          </View>

          <View className="p-10">
             <Text className="text-gray-400 text-center text-xs italic">
               Linked to Tables: Staff, TakesCareOf, Route, NotifiesAttendance
             </Text>
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}
