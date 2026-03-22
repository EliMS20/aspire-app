import { useState } from 'react';
import { ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function ParentChildren() {
  const [children, setChildren] = useState([
    {
      id: 1,
      first_name: 'Alice',
      last_name: 'Johnson',
      birthdate: '2015-08-12',
      grade: '3rd Grade',
      allergies: ['Peanuts'],
      medical_notes: ['Asthma inhaler required', 'Annual checkup in June'],
    },
    {
      id: 2,
      first_name: 'Ben',
      last_name: 'Smith',
      birthdate: '2017-03-22',
      grade: '1st Grade',
      allergies: ['None'],
      medical_notes: [],
    },
    {
      id: 3,
      first_name: 'Charlie',
      last_name: 'Lee',
      birthdate: '2014-11-05',
      grade: '4th Grade',
      allergies: ['Gluten'],
      medical_notes: ['Allergy to wheat flour'],
    },
  ]);

  const [expandedChildId, setExpandedChildId] = useState<number | null>(null);
  const [editChildId, setEditChildId] = useState<number | null>(null);

  const toggleExpand = (id: number) => {
    setExpandedChildId(expandedChildId === id ? null : id);
    setEditChildId(null);
  };

  const startEditing = (id: number) => setEditChildId(id);
  const stopEditing = () => setEditChildId(null);

  const updateChildField = (id: number, field: string, value: string) => {
    setChildren(prev =>
      prev.map(child => (child.id === id ? { ...child, [field]: value } : child))
    );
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

      {/* Main content */}
      <View className="flex-1 bg-gray-50 px-6 pt-4">
        <ScrollView contentContainerStyle={{ paddingBottom: 24, gap: 16 }}>
          {children.map(child => {
            const isExpanded = expandedChildId === child.id;
            const isEditing = editChildId === child.id;

            return (
              <View key={child.id} className="w-full bg-white rounded-xl shadow-md p-5">
                {/* Header row */}
                <TouchableOpacity
                  className="flex-row items-center gap-4"
                  onPress={() => toggleExpand(child.id)}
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
                      Birthdate: {new Date(child.birthdate).toLocaleDateString()}
                    </Text>
                  </View>
                  <Text className="text-green-600 font-bold">{isExpanded ? '▲' : '▼'}</Text>
                </TouchableOpacity>

                {/* Expanded content */}
                {isExpanded && (
                  <View className="mt-4 pl-6 gap-4">
                    {/* Grade */}
                    <View>
                      <Text className="text-gray-700 text-sm mb-1">Grade:</Text>
                      <TextInput
                        className="border border-gray-300 rounded-md px-2 py-1 mb-2"
                        value={child.grade}
                        onChangeText={(text) => updateChildField(child.id, 'grade', text)}
                      />
                    </View>

                    {/* Allergies */}
                    <View>
                      <Text className="text-gray-900 font-semibold mb-1">Allergies:</Text>
                      {child.allergies.map((allergy, index) => (
                        <View key={index} className="flex-row items-center gap-2 mb-1">
                          <Text className="text-gray-700 text-sm flex-shrink">• {allergy}</Text>
                          <TouchableOpacity
                            onPress={() => {
                              setChildren(prev =>
                                prev.map(c =>
                                  c.id === child.id
                                    ? { ...c, allergies: c.allergies.filter((_, i) => i !== index) }
                                    : c
                                )
                              );
                            }}
                          >
                            <Text className="text-red-500 font-bold">X</Text>
                          </TouchableOpacity>
                        </View>
                      ))}
                      <TouchableOpacity
                        className="mt-1"
                        onPress={() => {
                          const newItem = prompt('Add new allergy:')?.trim();
                          if (newItem) {
                            setChildren(prev =>
                              prev.map(c =>
                                c.id === child.id
                                  ? { ...c, allergies: [...c.allergies, newItem] }
                                  : c
                              )
                            );
                          }
                        }}
                      >
                        <Text className="text-blue-600 font-semibold text-sm">+ Add Allergy</Text>
                      </TouchableOpacity>
                    </View>

                    {/* Medical Notes */}
                    <View className="mt-3">
                      <Text className="text-gray-900 font-semibold mb-1">Medical Notes:</Text>
                      {child.medical_notes.map((note, index) => (
                        <View key={index} className="flex-row items-center gap-2 mb-1">
                          <Text className="text-gray-700 text-sm flex-shrink">• {note}</Text>
                          <TouchableOpacity
                            onPress={() => {
                              setChildren(prev =>
                                prev.map(c =>
                                  c.id === child.id
                                    ? { ...c, medical_notes: c.medical_notes.filter((_, i) => i !== index) }
                                    : c
                                )
                              );
                            }}
                          >
                            <Text className="text-red-500 font-bold">X</Text>
                          </TouchableOpacity>
                        </View>
                      ))}
                      <TouchableOpacity
                        className="mt-1"
                        onPress={() => {
                          const newNote = prompt('Add new medical note:')?.trim();
                          if (newNote) {
                            setChildren(prev =>
                              prev.map(c =>
                                c.id === child.id
                                  ? { ...c, medical_notes: [...c.medical_notes, newNote] }
                                  : c
                              )
                            );
                          }
                        }}
                      >
                        <Text className="text-blue-600 font-semibold text-sm">+ Add Note</Text>
                      </TouchableOpacity>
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