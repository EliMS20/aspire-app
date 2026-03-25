import { useEventsStore } from '@/store/eventsStore';
import { router } from 'expo-router';
import { LogOut, Mail, MapPin, Phone, Users } from 'lucide-react-native';
import { useEffect } from 'react';
import { Alert, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { auth } from "../../firebase";
import { useParentStore } from '../../store/parentStore';

export default function ProfileScreen() {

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
      Alert.alert("logout error", error.message);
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
                        Relationship to children: {contact.relationship}
                      </Text>
                      <Text className="text-sm text-gray-600">
                        ({contact.contact_phone.slice(0,3)}) {contact.contact_phone.slice(4)}
                      </Text>
                    </View>
                  </View>
                ))
              )}
            </View>
          </View>

          {/* Settings Options */}
          <View className="px-6 mb-6">
            <View className="bg-white rounded-xl shadow-md">
              {/* <TouchableOpacity className="p-4 border-b border-gray-100 flex-row items-center gap-3">
                <Bell color="#4b5563" size={20} />
                <Text className="flex-1 text-gray-900">
                  Notification Settings
                </Text>
                <Text className="text-sm text-gray-500">›</Text>
              </TouchableOpacity>
              <TouchableOpacity className="p-4 border-b border-gray-100 flex-row items-center gap-3">
                <Settings color="#4b5563" size={20} />
                <Text className="flex-1 text-gray-900">Account Settings</Text>
                <Text className="text-sm text-gray-500">›</Text>
              </TouchableOpacity> */}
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
