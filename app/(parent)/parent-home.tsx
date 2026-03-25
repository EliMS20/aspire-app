import { BarChart2, Bell, Calendar, Clock } from 'lucide-react-native';
import React, { useState } from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useParentStore } from '../../store/parentStore';

interface Event {
  id: string;
  title: string;
  date: string;
  time: string;
  description: string;
  type: 'event' | 'holiday' | 'activity';
}

const upcomingEvents: Event[] = [
  {
    id: '1',
    title: 'Hardcoded event',
    date: '2026-03-12',
    time: '2:00 PM',
    description: "Add basic info here",
    type: 'event',
  },
];

export default function HomeScreen() {

  const parent = useParentStore((state) => state.parent);
  const children =  useParentStore((state) => state.children) as {
    child_id: number;
    first_name: string;
    last_name: string;
    birthdate: string;
  }[];;

  const [selectedChildId, setSelectedChildId] = useState<number | null>(
    children.length > 0 ? children[0].child_id : null
  );

  const selectedChild = children.find(c => c.child_id === selectedChildId);

  const getEventColor = (type: Event['type']) => {
    switch (type) {
      case 'event':
        return 'bg-blue-100 border-blue-200';
      case 'holiday':
        return 'bg-red-100 border-red-200';
      case 'activity':
        return 'bg-green-100 border-green-200';
      default:
        return 'bg-gray-100 border-gray-200';
    }
  };

  const getEventTextColor = (type: Event['type']) => {
    switch (type) {
      case 'event':
        return 'text-blue-800';
      case 'holiday':
        return 'text-red-800';
      case 'activity':
        return 'text-green-800';
      default:
        return 'text-gray-800';
    }
  };

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-blue-600">
      <View className='flex-1 bg-gray-50'>
        <ScrollView className="flex-1">
          {/* Header */}
          <View className="bg-blue-600 px-6 pt-6 pb-8">
            <View className="flex-row items-center justify-between mb-4">
              <View>
                <Text className="text-sm text-white/90">Welcome back,</Text>
                <Text className="text-2xl font-semibold text-white mt-1">
                  {parent.first_name} {parent.last_name}
                </Text>
              </View>
              <TouchableOpacity className="p-2 bg-blue-700 rounded-full relative">
                <Bell color="#ffffff" size={24} />
                <View className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
              </TouchableOpacity>
            </View>

            {/* Child Cards Section */}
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
                        <Text 
                          className={`font-medium text-sm ${isSelected ? 'text-blue-900' : 'text-white'}`} 
                          numberOfLines={1}
                        >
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
              <View className="flex-row">
                <View className="flex-1 items-center">
                  <Text className="text-2xl font-semibold text-blue-600">
                    _%
                  </Text>
                  <Text className="text-xs text-gray-600 mt-1">Attendance</Text>
                </View>
                <View className="w-px bg-gray-200" />
                <View className="flex-1 items-center">
                  <Text className="text-2xl font-semibold text-green-600"> _</Text>
                  <Text className="text-xs text-gray-600 mt-1">
                    Events This Month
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
                  {['Jan', 'Feb', 'Mar', 'Apr', 'May', 'June', 'July', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', ].map((month) => (
                    <View key={month} className="items-center flex-1">
                      {/* Bar Placeholder: h-0 for now */}
                      <View className="w-4 bg-blue-500/20 rounded-t-sm h-0" /> 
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
              <Calendar color="#6b7280" size={20} />
            </View>

            <View className="gap-3">
              {upcomingEvents.map((event) => (
                <View
                  key={event.id}
                  className={`bg-white rounded-xl p-4 shadow-sm border ${getEventColor(
                    event.type
                  )}`}
                >
                  <View className="flex-row gap-3">
                    <View className="flex-shrink-0 items-center">
                      <View className="w-12 h-12 rounded-lg bg-white/80 items-center justify-center">
                        <Text className="text-xs font-medium text-gray-600">
                          {new Date(event.date).toLocaleDateString('en-US', {
                            month: 'short',
                          })}
                        </Text>
                        <Text className="text-lg font-semibold text-gray-900">
                          {new Date(event.date).getDate()}
                        </Text>
                      </View>
                    </View>
                    <View className="flex-1">
                      <Text className={`font-semibold ${getEventTextColor(event.type)}`}>
                        {event.title}
                      </Text>
                      <View className="flex-row items-center gap-1 mt-1">
                        <Clock color="#4b5563" size={14} />
                        <Text className="text-sm text-gray-600">
                          {event.time}
                        </Text>
                      </View>
                      <Text className="text-sm text-gray-700 mt-2">
                        {event.description}
                      </Text>
                    </View>
                  </View>
                </View>
              ))}
            </View>
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}
