import { CheckCircle2, Circle, Search } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useEmployeeStore } from '../../store/employeeStore';

export default function RosterScreen() {
  const [searchQuery, setSearchQuery] = useState('');
  const allChildren = useEmployeeStore((state) => state.allChildren);
  const allTodayAttendance = useEmployeeStore((state) => state.allTodayAttendance);
  const fetchAllChildren = useEmployeeStore((state) => state.fetchAllChildren);
  const fetchAllAttendanceToday = useEmployeeStore((state) => state.fetchAllAttendanceToday);

  useEffect(() => {
    fetchAllChildren();
    fetchAllAttendanceToday();
  }, []);

  const absentIds = new Set(allTodayAttendance.map((r: any) => r.child_id));

  const roster = allChildren.map((child: any) => ({
    id: child.child_id,
    name: `${child.first_name} ${child.last_name}`,
    isAbsent: absentIds.has(child.child_id),
  }));

  const filtered = roster.filter((child) =>
    child.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-emerald-700">
      <View className="flex-1 bg-gray-50">
        <View className="bg-emerald-700 p-6 pb-8">
          <Text className="text-3xl font-bold text-white mb-4">Daily Roster</Text>
          <View className="flex-row items-center bg-white/20 rounded-xl px-4 py-2">
            <Search color="#ffffff" size={20} />
            <TextInput
              placeholder="Search children..."
              placeholderTextColor="#a7f3d0"
              className="ml-2 flex-1 text-white"
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>
        </View>

        <ScrollView className="flex-1 p-6">
          <Text className="text-gray-400 font-bold uppercase tracking-widest text-xs mb-4">Attendance List</Text>
          {filtered.map((child) => (
            <View key={child.id} className="bg-white p-4 rounded-2xl mb-3 shadow-sm flex-row items-center justify-between border border-gray-100">
              <View>
                <Text className="text-lg font-semibold text-gray-900">{child.name}</Text>
                <Text className="text-gray-500 text-sm">{child.isAbsent ? 'Absent today' : 'Present'}</Text>
              </View>
              {!child.isAbsent ? (
                <CheckCircle2 color="#059669" size={28} />
              ) : (
                <Circle color="#d1d5db" size={28} />
              )}
            </View>
          ))}
          {filtered.length === 0 && (
            <Text className="text-gray-400 text-center mt-8">No children found.</Text>
          )}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}
