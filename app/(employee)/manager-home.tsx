import { CheckCircle2, Circle } from 'lucide-react-native';
import React, { useEffect } from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useEmployeeStore } from '../../store/employeeStore';

export default function ManagerHomeScreen() {
  const allChildren = useEmployeeStore((state) => state.allChildren);
  const allTodayAttendance = useEmployeeStore((state) => state.allTodayAttendance);
  const fetchAllChildren = useEmployeeStore((state) => state.fetchAllChildren);
  const fetchAllAttendanceToday = useEmployeeStore((state) => state.fetchAllAttendanceToday);
  const markAbsent = useEmployeeStore((state) => state.markAbsent);
  const markPresent = useEmployeeStore((state) => state.markPresent);

  useEffect(() => {
    fetchAllChildren();
    fetchAllAttendanceToday();
  }, []);

  const absentIds = new Set(allTodayAttendance.map((r: any) => r.child_id));

  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long', month: 'long', day: 'numeric',
  });

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-violet-700">
      <View className="flex-1 bg-gray-50">
        <View className="bg-violet-700 px-6 pt-6 pb-8">
          <Text className="text-3xl font-bold text-white mb-1">Attendance Manager</Text>
          <Text className="text-violet-200 text-sm">{today}</Text>
        </View>

        <ScrollView className="flex-1 p-6">
          <Text className="text-gray-400 font-bold uppercase tracking-widest text-xs mb-4">
            All Children — {allChildren.length - allTodayAttendance.length} present · {allTodayAttendance.length} absent
          </Text>

          {allChildren.map((child: any) => {
            const isAbsent = absentIds.has(child.child_id);
            return (
              <View
                key={child.child_id}
                className="bg-white p-4 rounded-2xl mb-3 shadow-sm flex-row items-center justify-between border border-gray-100"
              >
                <View className="flex-row items-center gap-3">
                  {isAbsent
                    ? <Circle color="#d1d5db" size={24} />
                    : <CheckCircle2 color="#059669" size={24} />
                  }
                  <View>
                    <Text className="text-base font-semibold text-gray-900">
                      {child.first_name} {child.last_name}
                    </Text>
                    <Text className="text-sm text-gray-500">
                      {isAbsent ? 'Absent today' : 'Present'}
                    </Text>
                  </View>
                </View>

                <TouchableOpacity
                  onPress={() => isAbsent ? markPresent(child.child_id) : markAbsent(child.child_id)}
                  className={`px-3 py-2 rounded-lg ${isAbsent ? 'bg-emerald-100' : 'bg-red-100'}`}
                >
                  <Text className={`text-sm font-semibold ${isAbsent ? 'text-emerald-700' : 'text-red-600'}`}>
                    {isAbsent ? 'Mark Present' : 'Mark Absent'}
                  </Text>
                </TouchableOpacity>
              </View>
            );
          })}

          {allChildren.length === 0 && (
            <Text className="text-gray-400 text-center mt-8">No children found.</Text>
          )}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}
