import { useParentStore } from '@/store/parentStore';
import { MaterialIcons } from '@expo/vector-icons'; // for pencil/edit and X icons
import { useEffect, useState } from 'react';
import { ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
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
  const [newAllergy, setNewAllergy] = useState<string>('');
  const [newMedNote, setNewMedNote] = useState<string>('');

  const toggleExpand = (id: number) => {
    setExpandedChildId(expandedChildId === id ? null : id);
  };

  const handleAddAllergy = async (child_id: number) => {
    if (!newAllergy.trim()) return;

    try {
      const response = await fetch('http://localhost:3000/medical/add_allergy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ child_id, allergy: newAllergy }),
      });
      if (response.ok) {
        setNewAllergy('');
        fetchAllergies();
      } else {
        const data = await response.json();
        window.alert(data.message);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleAddMedNote = async (child_id: number) => {
    if (!newMedNote.trim()) return;

    try {
      const response = await fetch('http://localhost:3000/medical/add_note', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ child_id, new_note: newMedNote }),
      });
      if (response.ok) {
        setNewMedNote('');
        fetchMedNotes();
      } else {
        const data = await response.json();
        window.alert(data.message);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteAllergy = async (child_id: number, allergy: string) => {
    try {
      const response = await fetch('http://localhost:3000/medical/delete_allergy', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ child_id, allergy }),
      });
      if (response.ok) fetchAllergies();
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteMedNote = async (child_id: number, note: string) => {
    try {
      const response = await fetch('http://localhost:3000/medical/delete_med_note', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ child_id, medical_note: note }),
      });
      if (response.ok) fetchMedNotes();
    } catch (e) {
      console.error(e);
    }
  };

  const handleEditAllergy = async (child_id: number, oldAllergy: string) => {
    const newAllergy = window.prompt('Edit Allergy', oldAllergy);
    if (!newAllergy || !newAllergy.trim()) return;

    try {
      const response = await fetch('http://localhost:3000/medical/update_allergy', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ child_id, old_allergy: oldAllergy, new_allergy: newAllergy }),
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.message); // e.g., duplicate allergy
        return;
      }

      fetchAllergies(); // refresh Zustand store
    } catch (e) {
      console.error(e);
    }
  };

  const handleEditMedNote = async (child_id: number, oldNote: string) => {
    const newNote = window.prompt('Edit Medical Note', oldNote);
    if (!newNote || !newNote.trim()) return;

    try {
      const response = await fetch('http://localhost:3000/medical/update_med_note', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ child_id, old_note: oldNote, new_note: newNote }),
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.message); // e.g., duplicate note
        return;
      }

      fetchMedNotes(); // refresh Zustand store
    } catch (e) {
      console.error(e);
    }
  };

  const deleteChild = useParentStore((state) => state.deleteChild);

  const handleDeleteChild = (child_id: number, childName: string) => {
    const confirm = window.confirm(`Are you sure you want to delete ${childName}? This action cannot be undone.`);
    if (confirm) {
      deleteChild(child_id);
      window.alert(`${childName} has been deleted.`);
    }
  };

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-green-600">
      {/* Header */}
      <View className="bg-green-600 px-6 pt-6 pb-8">
        <Text className="text-2xl font-semibold text-white">My Children</Text>
        <Text className="text-sm text-white/90 mt-2">Tap a child header to view details</Text>
      </View>

      <View className="flex-1 bg-gray-50 px-6 pt-4">
        <ScrollView contentContainerStyle={{ paddingBottom: 24, gap: 16 }}>
          {children.map(child => {
            const isExpanded = expandedChildId === child.child_id;
            const childAllergies: string[] = (allergiesData ?? [])
              .filter((a) => a.child_id === child.child_id)
              .map((a) => a.allergy);

            const childMedNotes: string[] = (medNotesData ?? [])
              .filter((m) => m.child_id === child.child_id)
              .map((m) => m.medical_note);

            const formattedDate = new Date(child.birthdate).toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            });

            return (
              <View key={child.child_id} className="w-full bg-white rounded-xl shadow-md p-5">
                <TouchableOpacity className="flex-row items-center gap-4" onPress={() => toggleExpand(child.child_id)}>
                  <View className="w-14 h-14 bg-green-400 rounded-full items-center justify-center">
                    <Text className="text-white text-xl font-semibold">
                      {child.first_name[0]}{child.last_name[0]}
                    </Text>
                  </View>
                  <View className="flex-1">
                    <Text className="font-semibold text-gray-900">{child.first_name} {child.last_name}</Text>
                    <Text className="text-sm text-gray-600">Birthdate: {new Date(child.birthdate).toLocaleDateString()}</Text>
                  </View>
                  <Text className="text-green-600 font-bold">{isExpanded ? '▲' : '▼'}</Text>
                </TouchableOpacity>

                {isExpanded && (
                  <View className="mt-4 pl-6 gap-4">
                    {/* Allergies */}
                    <View>
                      <Text className="text-gray-900 font-semibold mb-1">Allergies:</Text>

                      {childAllergies.map((allergy: string, idx: number) => (
                        <View key={idx} className="flex-row items-center gap-2 mb-1">
                          <Text className="text-gray-700 text-sm flex-shrink">• {allergy}</Text>
                          <TouchableOpacity onPress={() => handleEditAllergy(child.child_id, allergy)}>
                            <MaterialIcons name="edit" size={18} color="orange" />
                          </TouchableOpacity>
                          <TouchableOpacity onPress={() => handleDeleteAllergy(child.child_id, allergy)}>
                            <MaterialIcons name="close" size={18} color="red" />
                          </TouchableOpacity>
                        </View>
                      ))}


                      {/* Add allergy */}
                      <View className="flex-row items-center gap-2 mt-2">
                        <TextInput
                          value={newAllergy}
                          onChangeText={setNewAllergy}
                          placeholder="Add allergy..."
                          className="flex-1 border border-gray-300 rounded px-2 py-1 text-sm"
                        />
                        <TouchableOpacity onPress={() => handleAddAllergy(child.child_id)}>
                          <Text className="text-green-600 font-bold text-xl">+</Text>
                        </TouchableOpacity>
                      </View>
                    </View>

                    {/* Medical Notes */}
                    <View className="mt-3">
                      <Text className="text-gray-900 font-semibold mb-1">Medical Notes:</Text>


                        {childMedNotes.map((note: string, idx: number) => (
                          <View key={idx} className="flex-row items-center gap-2 mb-1">
                            <Text className="text-gray-700 text-sm flex-shrink">• {note}</Text>
                            <TouchableOpacity onPress={() => handleEditMedNote(child.child_id, note)}>
                              <MaterialIcons name="edit" size={18} color="orange" />
                            </TouchableOpacity>
                            <TouchableOpacity onPress={() => handleDeleteMedNote(child.child_id, note)}>
                              <MaterialIcons name="close" size={18} color="red" />
                            </TouchableOpacity>
                          </View>
                        ))}

                        {/* Add medical note */}
                        <View className="flex-row items-center gap-2 mt-2">
                          <TextInput
                            value={newMedNote}
                            onChangeText={setNewMedNote}
                            placeholder="Add medical note..."
                            className="flex-1 border border-gray-300 rounded px-2 py-1 text-sm"
                          />
                          <TouchableOpacity onPress={() => handleAddMedNote(child.child_id)}>
                            <Text className="text-green-600 font-bold text-xl">+</Text>
                          </TouchableOpacity>
                        </View>
                    </View>

                    {/* DELETE BUTTON */}
                    <View className="mt-4">
                      <Text className="text-red-700 font-semibold mb-2">
                        ⚠️ This will delete the entire child record!
                      </Text>
                      <TouchableOpacity
                        className="bg-red-600 rounded px-4 py-2 items-center"
                        onPress={() => {
                          const confirm = window.confirm(
                            `Are you sure you want to delete ${child.first_name} ${child.last_name}? This action cannot be undone.`
                          );
                          if (confirm) {
                            deleteChild(child.child_id);
                            window.alert(`${child.first_name} ${child.last_name} has been deleted.`);
                          }
                        }}
                      >
                        <Text className="text-white font-semibold">Delete Child</Text>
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