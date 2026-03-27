import { BarChart2, Calendar, Clock, RefreshCw } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useEventsStore } from '../../store/eventsStore';
import { useParentStore } from '../../store/parentStore';

interface Event {
  event_id: number;
  event_info: string;
  event_date: string;
  manager_first: string | null;
  manager_last: string | null;
}

interface AbsenceCount {
  child_id: number;
  month_number: number;
  count: number;
}

export default function HomeScreen() {
  const parent = useParentStore((state) => state.parent);
  const children = useParentStore((state) => state.children) as {
    child_id: number;
    first_name: string;
    last_name: string;
    birthdate: string;
  }[];

  const [selectedChildId, setSelectedChildId] = useState<number | null>(
    children.length > 0 ? children[0].child_id : null
  );
  const selectedChild = children.find(c => c.child_id === selectedChildId);

  useEffect(() => {
    if (children.length > 0 && selectedChildId === null) {
      setSelectedChildId(children[0].child_id);
    }
  }, [children]);

  // Events
  const events = useEventsStore((state) => state.events);
  const fetchEvents = useEventsStore((state) => state.fetchEvents);

  // Absences
  const absenceCounts = useParentStore((state) => state.absence_counts) as AbsenceCount[];
  const fetchAbsenceCounts = useParentStore((state) => state.fetchAbsenceCounts);

  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

  // Build monthlyAbsences for selected child
  const monthlyAbsences = Array(12).fill(0);
  if (absenceCounts && selectedChildId) {
    absenceCounts
      .filter((item) => item.child_id === selectedChildId)
      .forEach((item) => {
        const monthIndex = item.month_number - 1; // MySQL MONTH() returns 1-12
        monthlyAbsences[monthIndex] = item.count;
      });
  }

  const totalAbsences = monthlyAbsences.reduce((sum, val) => sum + val, 0);

  useEffect(() => {
    fetchEvents();
  }, []);

  useEffect(() => {
    if (children.length > 0) {
      fetchAbsenceCounts();
    }
  }, [children]);

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-blue-600">
      <View className='flex-1 bg-gray-50'>
        <ScrollView className="flex-1">
          {/* Header and Child Selector */}
          <View className="bg-blue-600 px-6 pt-6 pb-8">
            <View className="flex-row items-center justify-between mb-4">
              <View>
                <Text className="text-sm text-white/90">Welcome back,</Text>
                <Text className="text-2xl font-semibold text-white mt-1">
                  {parent.first_name} {parent.last_name}
                </Text>
              </View>
            </View>

            <View className="mb-4">
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={true}
                contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 12, gap: 12 }}
              >
                {children.map((child) => {
                  const isSelected = selectedChildId === child.child_id;
                  return (
                    <TouchableOpacity
                      key={child.child_id}
                      onPress={() => setSelectedChildId(child.child_id)}
                      className={`rounded-xl p-3 border flex-row items-center w-60 shadow-sm ${
                        isSelected
                          ? 'bg-white border-white'
                          : 'bg-white/10 border-white/20'
                      }`}
                    >
                      <View className={`w-10 h-10 rounded-full items-center justify-center ${
                        isSelected ? 'bg-blue-600' : 'bg-blue-400'
                      }`}>
                        <Text className="text-white text-base font-semibold">
                          {child.first_name[0]}{child.last_name[0]}
                        </Text>
                      </View>

                      <View className="ml-3">
                        <Text className={`font-medium text-sm ${isSelected ? 'text-blue-900' : 'text-white'}`} numberOfLines={1}>
                          {child.first_name} {child.last_name}
                        </Text>
                        <Text className={`text-xs ${isSelected ? 'text-blue-600' : 'text-white/70'}`}>
                          {new Date(child.birthdate).toLocaleDateString()}
                        </Text>
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>
          </View>

          {/* Quick Stats */}
          <View className="px-6 -mt-4 mb-6">
            <View className="bg-white rounded-xl shadow-md p-4">
              {/* Section Label */}
              <Text className="text-lg font-semibold text-gray-900 mb-3">
                Quick Stats
              </Text>

              <View className="flex-row">
                {/* Total Absences */}
                <View className="flex-1 items-center">
                  <Text className="text-2xl font-semibold text-blue-600">
                    {totalAbsences}
                  </Text>
                  <Text className="text-xs text-gray-600 mt-1">
                    {selectedChild ? `${selectedChild.first_name}'s Total Absences` : 'Total Absences'}
                  </Text>
                </View>

                <View className="w-px bg-gray-200" />

                {/* Total Events */}
                <View className="flex-1 items-center">
                  <Text className="text-2xl font-semibold text-green-600">
                    {events.length}
                  </Text>
                  <Text className="text-xs text-gray-600 mt-1">
                    Upcoming Events
                  </Text>
                </View>
              </View>
            </View>
          </View>

          {/* Absence Statistics Section */}
          {selectedChild && (
            <View className="px-6 mb-6">
              <View className="flex-row items-center justify-between mb-4">
                <Text className="text-lg font-semibold text-gray-900">
                  Absence Statistics
                </Text>
                <BarChart2 color="#6b7280" size={20} />
              </View>

              <View className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
                <Text className="text-sm font-medium text-gray-700 mb-3">
                  {selectedChild.first_name}'s Monthly Absences
                </Text>

                <View className="h-32 flex-row items-end justify-between px-2 pt-2 border-b border-l border-gray-200">
                  {months.map((month, index) => (
                    <View key={month} className="items-center flex-1">
                      {/* Show number above bar */}
                      <Text className="text-[10px] text-gray-700 mb-1">
                        {monthlyAbsences[index] > 0 ? monthlyAbsences[index] : ''}
                      </Text>

                      {/* Bar */}
                      <View
                        className="w-4 bg-blue-500/50 rounded-t-sm"
                        style={{ height: monthlyAbsences[index] * 10 }}
                      />

                      {/* Month label */}
                      <Text className="text-[10px] text-gray-400 mt-2">{month}</Text>
                    </View>
                  ))}
                </View>
              </View>
            </View>
          )}

          {/* Upcoming Events */}
          <View className="px-6 pb-6">
            <View className="flex-row items-center justify-between mb-4">
              <Text className="text-lg font-semibold text-gray-900">
                Upcoming Events
              </Text>
              <View className="flex-row items-center gap-2">
                {/* Calendar icon */}
                <Calendar color="#6b7280" size={20} />

                {/* Refresh icon */}
                <TouchableOpacity onPress={() => fetchEvents()}>
                  <RefreshCw color="#1d4ed8" size={20} />
                </TouchableOpacity>
              </View>
            </View>

            <View className="gap-3">
              {events.map((event: Event) => {
                const eventDate = new Date(event.event_date);
                const eventTime = eventDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

                return (
                  <View
                    key={event.event_id}
                    className="bg-white rounded-xl p-4 shadow-sm border bg-blue-100 border-blue-200"
                  >
                    <View className="flex-row gap-3">
                      <View className="flex-shrink-0 items-center">
                        <View className="w-12 h-12 rounded-lg bg-white/80 items-center justify-center">
                          <Text className="text-xs font-medium text-gray-600">
                            {eventDate.toLocaleDateString('en-US', { month: 'short' })}
                          </Text>
                          <Text className="text-lg font-semibold text-gray-900">
                            {eventDate.getDate()}
                          </Text>
                        </View>
                      </View>
                      <View className="flex-1">
                        <Text className="font-semibold text-blue-800">
                          {event.event_info}
                        </Text>
                        <View className="flex-row items-center gap-1 mt-1">
                          <Clock color="#4b5563" size={14} />
                          <Text className="text-sm text-gray-600">
                            {eventTime}
                          </Text>
                        </View>
                        <Text className="text-sm text-gray-700 mt-2">
                          Managed by {event.manager_first && event.manager_last
                            ? `${event.manager_first} ${event.manager_last}`
                            : 'Unknown'}
                        </Text>
                      </View>
                    </View>
                  </View>
                );
              })}
            </View>
          </View>

        </ScrollView>
      </View>
    </SafeAreaView>
  );
}