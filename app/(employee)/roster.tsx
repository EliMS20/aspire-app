import { CheckCircle2, Circle, Search } from 'lucide-react-native';
import React from 'react';
import { ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function RosterScreen() {
  const kids = [
    { id: 1, name: "Liam Smith", status: "Checked In", time: "8:05 AM" },
    { id: 2, name: "Sophia Chen", status: "Checked In", time: "8:15 AM" },
    { id: 3, name: "Noah Williams", status: "Absent", time: "-" },
    { id: 4, name: "Isabella Garcia", status: "Checked Out", time: "3:30 PM" },
  ];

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
            />
          </View>
        </View>

        <ScrollView className="flex-1 p-6">
          <Text className="text-gray-400 font-bold uppercase tracking-widest text-xs mb-4">Attendance List</Text>
          {kids.map((kid) => (
            <View key={kid.id} className="bg-white p-4 rounded-2xl mb-3 shadow-sm flex-row items-center justify-between border border-gray-100">
              <View>
                <Text className="text-lg font-semibold text-gray-900">{kid.name}</Text>
                <Text className="text-gray-500 text-sm">{kid.status === "Checked In" ? `Arrived at ${kid.time}` : kid.status}</Text>
              </View>
              {kid.status === "Checked In" ? (
                <CheckCircle2 color="#059669" size={28} />
              ) : (
                <Circle color="#d1d5db" size={28} />
              )}
            </View>
          ))}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}