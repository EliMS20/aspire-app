import { useEventsStore } from '@/store/eventsStore';
import { router } from 'expo-router';
import { LogOut, Mail, MapPin, Phone, Trash2, Users } from 'lucide-react-native';
import { useEffect } from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { auth } from "../../firebase";
import { useParentStore } from '../../store/parentStore';

export default function ProfileScreen() {

  const getRequiredInput = (label: string): string | null => {
    while (true) {
      const input = window.prompt(label);

      // If user cancels → stop everything
      if (input === null) return null;

      // If empty → ask again
      if (!input.trim()) {
        window.alert(`${label} cannot be empty.`);
        continue;
      }

      return input.trim();
    }
  };

  const getValidPhone = (): string | null => {
    while (true) {
      const input = window.prompt("Enter contact's phone number:");

      // Cancel → stop everything
      if (input === null) return null;

      const digits = input.replace(/\D/g, "");

      // Check if exactly 10 digits
      if (digits.length !== 10) {
        window.alert("Please enter a valid 10-digit phone number.");
        continue;
      }

      // Format: xxx-xxx-xxxx
      return `${digits.slice(0,3)}-${digits.slice(3,6)}-${digits.slice(6)}`;
    }
  };

  const parent = useParentStore((state) => state.parent);
  const children =  useParentStore((state) => state.children) as {
      child_id: number;
      first_name: string;
      last_name: string;
      birthdate: string;
    }[];

  const emergencyContacts = useParentStore((state) => state.emergency_contacts) as {
    first_name: string;
    last_name: string;
    contact_phone: string;
    relationship?: string | null;
  }[];
  const fetchEmergencyContacts = useParentStore((state) => state.fetchEmergencyContacts);

  useEffect(() => {
    fetchEmergencyContacts();
  }, []);

  const logoutParentStore = useParentStore((state) => state.logout);
  const logoutEventsStore = useEventsStore((state) => state.logout);
  const handleLogout = async () => {
    try{
      await auth.signOut();
      logoutParentStore();
      logoutEventsStore();
      router.replace("/");
    }
    catch (error: any){
      window.alert("logout error");
    }
  };

    const handleAddEmergencyContact =  async (contactData: {
      first_name: string;
      last_name: string;
      contact_phone: string;
      relationship?: string | null;}) => {
      if (!parent) return;

      try {
        const response = await fetch("http://localhost:3000/parents/add_emergency_contact", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ 
            parent_id: parent.parent_id, 
            ...contactData 
          }),
        });

        if (!response.ok) {
          const error = await response.json();
          window.alert(error?.message || "Failed to add emergency contact");
          return;
        }

        await fetchEmergencyContacts();
      } catch (error) {
        window.alert("An unexpected error occurred");
      }
    };

    const handleDeleteEmergencyContact =  async (contactData: {
      first_name: string;
      last_name: string;
      contact_phone: string;}) => {
      if (!parent) return;

      try {
        const response = await fetch("http://localhost:3000/parents/delete_emergency_contact", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ 
            parent_id: parent.parent_id, 
            ...contactData 
          }),
        });

        if (!response.ok) {
          const error = await response.json();
          window.alert(error?.message || "Failed to delete emergency contact");
          return;
        }

        await fetchEmergencyContacts();
      } catch (error) {
        window.alert("An unexpected error occurred");
      }
    };

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-purple-600">
      <View className='flex-1 bg-gray-50'>
        <ScrollView className="flex-1">
          {/* Header */}
          <View className="bg-purple-600 px-6 pt-6 pb-12">
            <View className="flex-row justify-between items-start mb-6">
              <Text className="text-2xl font-semibold text-white">Profile</Text>
            </View>

            {/* Parent Card */}
            <View className="bg-white/10 rounded-xl p-4 border border-white/20">
              <View className="flex-row items-center gap-4">
                <View className="w-16 h-16 bg-purple-400 rounded-full items-center justify-center">
                  <Text className="text-white text-2xl font-semibold">{parent.first_name[0]}{parent.last_name[0]}</Text>
                </View>
                <View>
                  <Text className="text-lg font-semibold text-white">
                    {parent.first_name} {parent.last_name}
                  </Text>
                  <Text className="text-sm text-white/90">Parent Account</Text>
                </View>
              </View>
            </View>
          </View>

          {/* Contact Information */}
          <View className="px-6 -mt-6 mb-6">
            <View className="bg-white rounded-xl shadow-md p-5">
              <Text className="font-semibold text-gray-900 mb-3">
                Contact Information
              </Text>

              <View className="gap-4">
                <View className="flex-row items-center gap-3">
                  <Mail color="#9333ea" size={20} />
                  <View>
                    <Text className="text-xs text-gray-500">Email</Text>
                    <Text className="text-sm text-gray-700">
                      {parent.email}
                    </Text>
                  </View>
                </View>

                <View className="flex-row items-center gap-3">
                  <Phone color="#9333ea" size={20} />
                  <View>
                    <Text className="text-xs text-gray-500">Phone</Text>
                    <Text className="text-sm text-gray-700">
                      ({parent.phone_number.slice(0,3)}) {parent.phone_number.slice(3,6)}-{parent.phone_number.slice(6)}
                      </Text>
                  </View>
                </View>

                <View className="flex-row items-center gap-3">
                  <MapPin color="#9333ea" size={20} />
                  <View>
                    <Text className="text-xs text-gray-500">Address</Text>
                    <Text className="text-sm text-gray-700">
                      {parent.home_address}
                    </Text>
                  </View>
                </View>
              </View>
            </View>
          </View>

          {/* Children */}
          <View className="px-6 mb-6">
            <Text className="font-semibold text-gray-900 mb-3">My Children</Text>
            <View className="gap-3">
              {children.map((child) => (
                <View
                  key={child.child_id}
                  className="bg-white rounded-xl shadow-md p-5"
                >
                  <View className="flex-row items-center gap-4">

                    <View className="w-14 h-14 bg-purple-400 rounded-full items-center justify-center">
                      <Text className="text-white text-xl font-semibold">
                        {child.first_name[0]}
                        {child.last_name[0]}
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

                  </View>
                </View>
              ))}
            </View>
          </View>

          {/* Emergency Contacts */}
          <View className="px-6 mb-6">
            <Text className="font-semibold text-gray-900 mb-3">
              Emergency Contacts
            </Text>

            <View className="bg-white rounded-xl shadow-md">
              {emergencyContacts.length === 0 ? (
                <View className="p-4">
                  <Text className="text-gray-500">No emergency contacts added</Text>
                </View>
              ) : (
                emergencyContacts.map((contact, index) => (
                  <View key={index} className="p-4 border-b border-gray-100 flex-row items-center gap-3">
                    <View className="w-10 h-10 bg-gray-200 rounded-full items-center justify-center">
                      <Users color="#4b5563" size={20} />
                    </View>
                    <View className="flex-1">
                      <Text className="font-medium text-gray-900">
                        {contact.first_name} {contact.last_name}
                      </Text>
                      <Text className="text-sm text-gray-600">
                        Relationship to children: {contact.relationship || "N/A"}
                      </Text>
                      <Text className="text-sm text-gray-600">
                        ({contact.contact_phone.slice(0,3)}) {contact.contact_phone.slice(4)}
                      </Text>
                    </View>

                    <TouchableOpacity
                      onPress={async () => {
                        const confirmDelete = window.confirm(`Delete ${contact.first_name} ${contact.last_name}?`);
                        if (!confirmDelete) return;

                        await handleDeleteEmergencyContact({
                          first_name: contact.first_name,
                          last_name: contact.last_name,
                          contact_phone: contact.contact_phone,
                        });
                      }}
                    >
                      <Trash2 color="#dc2626" size={20} />
                    </TouchableOpacity>
                  </View>
                                    
                ))
              )}

              {/* Add Emergency Contact Button at the bottom */}
              <View className="p-4 border-t border-gray-100">
                <TouchableOpacity
                  className="bg-purple-600 px-4 py-2 rounded items-center"
                  onPress={async () => {
                    const firstName = getRequiredInput("Enter contact's first name:");
                    if (firstName === null) return;

                    const lastName = getRequiredInput("Enter contact's last name:");
                    if (lastName === null) return;

                    const formattedPhone = getValidPhone();
                    if (formattedPhone === null) return;


                    const relationshipInput = window.prompt("Enter relationship to child (optional):");
                    if (relationshipInput === null) return;
                    const relationship = relationshipInput.trim() === "" ? null : relationshipInput.trim();

                    await handleAddEmergencyContact({
                      first_name: firstName,
                      last_name: lastName,
                      contact_phone: formattedPhone,
                      relationship,
                    });
                  }}
                >
                  <Text className="text-white font-semibold">+ Add Emergency Contact</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>

          {/* Logout */}
          <View className="px-6 mb-6">
            <View className="bg-white rounded-xl shadow-md">
              <TouchableOpacity className="p-4 flex-row items-center gap-3" onPress={handleLogout}>
                <LogOut color="#dc2626" size={20} />
                <Text className="flex-1 text-red-600">Log Out</Text>
                <Text className="text-sm text-red-600">›</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}
