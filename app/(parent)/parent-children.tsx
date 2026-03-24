import { useParentStore } from '@/store/parentStore';
import { useEffect, useState } from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function ParentChildren() {

  const children = useParentStore((state) => state.children) as {
    child_id: number;
    first_name: string;
    last_name: string;
    birthdate: string;
  }[];

  const allergiesData = useParentStore((state) => state.child_allergies) as {
    child_id: number;
    allergy: string;
  }[];

  const medNotesData = useParentStore((state) => state.child_med_notes) as {
    child_id: number;
    medical_note: string;
  }[];

  const fetchAllergies = useParentStore((state) => state.fetchAllergies);
  const fetchMedNotes = useParentStore((state) => state.fetchMedNotes);

  useEffect(() => {
    fetchAllergies();
    fetchMedNotes();
  }, []);

  const [expandedChildId, setExpandedChildId] = useState<number | null>(null);

  const toggleExpand = (id: number) => {
    setExpandedChildId(expandedChildId === id ? null : id);
  };

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-green-600">
      {/* Header */}
      <View className="bg-green-600 px-6 pt-6 pb-8">
        <Text className="text-2xl font-semibold text-white">My Children</Text>
        <Text className="text-sm text-white/90 mt-2">
          Tap a child header to view details
        </Text>
      </View>

      <View className="flex-1 bg-gray-50 px-6 pt-4">
        <ScrollView contentContainerStyle={{ paddingBottom: 24, gap: 16 }}>
          {children.map(child => {

            const isExpanded = expandedChildId === child.child_id;

            const childAllergies: string[] = (allergiesData ?? [])
              .filter(a => a.child_id === child.child_id)
              .map(a => a.allergy);

            const childMedNotes: string[] = (medNotesData ?? [])
              .filter(m => m.child_id === child.child_id)
              .map(m => m.medical_note);

            const formattedDate = new Date(child.birthdate).toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            });

            return (
              <View key={child.child_id} className="w-full bg-white rounded-xl shadow-md p-5">
                {/* Header row */}
                <TouchableOpacity
                  className="flex-row items-center gap-4"
                  onPress={() => toggleExpand(child.child_id)}
                >
                  <View className="w-14 h-14 bg-green-400 rounded-full items-center justify-center">
                    <Text className="text-white text-xl font-semibold">
                      {child.first_name[0]}{child.last_name[0]}
                    </Text>
                  </View>

                  <View className="flex-1">
                    <Text className="font-semibold text-gray-900">
                      {child.first_name} {child.last_name}
                    </Text>
                    <Text className="text-sm text-gray-600">
                      Birthdate: {formattedDate}
                    </Text>
                  </View>

                  <Text className="text-green-600 font-bold">
                    {isExpanded ? '▲' : '▼'}
                  </Text>
                </TouchableOpacity>

                {/* Expanded content */}
                {isExpanded && (
                  <View className="mt-4 pl-6 gap-4">

                    {/* Allergies */}
                    <View>
                      <Text className="text-gray-900 font-semibold mb-1">Allergies:</Text>

                      {childAllergies.map((allergy: string, index: number) => (
                        <View key={index} className="flex-row items-center gap-2 mb-1">
                          <Text className="text-gray-700 text-sm flex-shrink">
                            • {allergy}
                          </Text>
                        </View>
                      ))}

                      {childAllergies.length === 0 && (
                        <Text className="text-gray-500 text-sm">No allergies</Text>
                      )}
                    </View>

                    {/* Medical Notes */}
                    <View className="mt-3">
                      <Text className="text-gray-900 font-semibold mb-1">Medical Notes:</Text>

                      {childMedNotes.map((note: string, index: number) => (
                        <View key={index} className="flex-row items-center gap-2 mb-1">
                          <Text className="text-gray-700 text-sm flex-shrink">
                            • {note}
                          </Text>
                        </View>
                      ))}

                      {childMedNotes.length === 0 && (
                        <Text className="text-gray-500 text-sm">No medical notes</Text>
                      )}
                    </View>

                  </View>
                )}
              </View>
            );
          })}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}