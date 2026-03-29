import React from 'react';
import { useEffect } from 'react';
import { ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useManagerStore } from '../../store/managerStore';

function askRequired(label: string, initial = '') {
  while (true) {
    const value = window.prompt(label, initial);
    if (value === null) return null;
    if (!value.trim()) {
      window.alert(`${label} is required.`);
      continue;
    }
    return value.trim();
  }
}

export default function ManagerEventsScreen() {
  const events = useManagerStore((state) => state.events);
  const fetchEvents = useManagerStore((state) => state.fetchEvents);
  const createEvent = useManagerStore((state) => state.createEvent);
  const updateEvent = useManagerStore((state) => state.updateEvent);
  const deleteEvent = useManagerStore((state) => state.deleteEvent);

  const [eventInfo, setEventInfo] = React.useState('');
  const [eventDate, setEventDate] = React.useState('');

  useEffect(() => {
    fetchEvents();
  }, []);

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-indigo-700">
      <View className="flex-1 bg-gray-50">
        <ScrollView className="flex-1">
          <View className="bg-indigo-700 px-6 pt-6 pb-8">
            <Text className="text-2xl font-semibold text-white">Events</Text>
            <Text className="text-sm text-white/90 mt-2">Use MySQL datetime format: YYYY-MM-DD HH:MM:SS</Text>
          </View>

          <View className="px-6 -mt-4">
            <View className="bg-white rounded-xl shadow-md p-6">
              <Text className="font-semibold text-gray-900 mb-3">Create Event</Text>

              <TextInput
                value={eventInfo}
                onChangeText={setEventInfo}
                placeholder="Event description"
                className="border border-gray-300 rounded px-3 py-2 mb-3"
              />

              <TextInput
                value={eventDate}
                onChangeText={setEventDate}
                placeholder="2026-04-15 10:00:00"
                className="border border-gray-300 rounded px-3 py-2 mb-3"
              />

              <TouchableOpacity
                className="bg-indigo-600 rounded px-4 py-3 items-center"
                onPress={async () => {
                  try {
                    await createEvent({ event_info: eventInfo, event_date: eventDate });
                    setEventInfo('');
                    setEventDate('');
                    window.alert('Event created.');
                  } catch (e: any) {
                    window.alert(e.message);
                  }
                }}
              >
                <Text className="text-white font-semibold">Create Event</Text>
              </TouchableOpacity>
            </View>

            <View className="mt-6 gap-3 pb-8">
              {events.map((event: any) => (
                <View key={event.event_id} className="bg-white rounded-xl shadow-md p-5">
                  <Text className="font-semibold text-gray-900">{event.event_info}</Text>
                  <Text className="text-sm text-gray-600 mt-1">
                    {new Date(event.event_date).toLocaleString()}
                  </Text>
                  <Text className="text-sm text-gray-600 mt-1">
                    Managed by {event.manager_first && event.manager_last
                      ? `${event.manager_first} ${event.manager_last}`
                      : 'Unknown'}
                  </Text>

                  <View className="flex-row gap-3 mt-4">
                    <TouchableOpacity
                      className="bg-amber-500 rounded px-4 py-2"
                      onPress={async () => {
                        const newInfo = askRequired('Edit event description:', event.event_info);
                        if (newInfo === null) return;

                        const newDate = askRequired('Edit event datetime (YYYY-MM-DD HH:MM:SS):', event.event_date?.slice?.(0, 19)?.replace?.('T', ' ') || '');
                        if (newDate === null) return;

                        try {
                          await updateEvent(event.event_id, {
                            event_info: newInfo,
                            event_date: newDate,
                          });
                          window.alert('Event updated.');
                        } catch (e: any) {
                          window.alert(e.message);
                        }
                      }}
                    >
                      <Text className="text-white font-semibold">Edit</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      className="bg-red-600 rounded px-4 py-2"
                      onPress={async () => {
                        const confirmDelete = window.confirm('Delete this event?');
                        if (!confirmDelete) return;

                        try {
                          await deleteEvent(event.event_id);
                          window.alert('Event deleted.');
                        } catch (e: any) {
                          window.alert(e.message);
                        }
                      }}
                    >
                      <Text className="text-white font-semibold">Delete</Text>
                    </TouchableOpacity>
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