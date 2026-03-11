import { Bell, Calendar, Clock } from 'lucide-react-native';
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
                  {parent.f_name} {parent.l_name}
                </Text>
              </View>
              <TouchableOpacity className="p-2 bg-blue-700 rounded-full relative">
                <Bell color="#ffffff" size={24} />
                <View className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
              </TouchableOpacity>
            </View>

            {/* Child Card */}
            <View className="bg-white/10 rounded-xl p-4 border border-white/20">
              <View className="flex-row items-center gap-4">
                <View className="w-14 h-14 bg-blue-400 rounded-full items-center justify-center">
                  <Text className="text-white text-xl font-semibold">
                    {children[0].first_name[0]}{children[0].last_name[0]}
                  </Text>
                </View>
                <View>
                  <Text className="font-medium text-white">{children[0].first_name} {children[0].last_name}</Text>
                  <Text className="text-sm text-white/90">
                    Birthdate: {new Date(children[0].birthdate).toLocaleDateString()}
                  </Text>
                </View>
              </View>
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
