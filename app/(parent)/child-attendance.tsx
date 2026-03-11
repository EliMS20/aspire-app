import { Calendar, CheckCircle, Send } from 'lucide-react-native';
import { useState } from 'react';
import { ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useParentStore } from '../../store/parentStore';

export default function AttendanceScreen() {
  const [selectedDate, setSelectedDate] = useState('');
  const [reason, setReason] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = () => {
    if (!selectedDate) return;
    
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setSelectedDate('');
      setReason('');
    }, 3000);
  };

  const children =  useParentStore((state) => state.children) as {
        child_id: number;
        first_name: string;
        last_name: string;
        birthdate: string;
      }[];;
  

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-orange-600">
      <View className='flex-1 bg-gray-50'>
        <ScrollView className="flex-1">
          {/* Header */}
          <View className="bg-orange-600 px-6 pt-6 pb-8">
            <Text className="text-2xl font-semibold text-white">
              Report Absence
            </Text>
            <Text className="text-sm text-white/90 mt-2">
              Let us know if your child won't be attending
            </Text>
          </View>

          {/* Form */}
          <View className="px-6 -mt-4">
            <View className="bg-white rounded-xl shadow-md p-6">
              {submitted ? (
                <View className="items-center py-8">
                  <View className="w-16 h-16 bg-green-100 rounded-full items-center justify-center mb-4">
                    <CheckCircle color="#16a34a" size={32} />
                  </View>
                  <Text className="text-lg font-semibold text-gray-900 mb-2">
                    Absence Reported
                  </Text>
                  <Text className="text-gray-600 text-center">
                    We've received your notification. Thank you!
                  </Text>
                </View>
              ) : (
                <View className="gap-6">
                  {/* Child Selection */}
                  <View>
                    <Text className="text-sm font-medium text-gray-700 mb-2">
                      Child
                    </Text>
                    <View className="bg-gray-50 border border-gray-200 rounded-lg p-3 flex-row items-center gap-3">
                      <View className="w-10 h-10 bg-orange-400 rounded-full items-center justify-center">
                        <Text className="text-white font-semibold">
                          {children[0].first_name[0]}{children[0].last_name[0]}
                        </Text>
                      </View>
                      <View>
                        <Text className="font-medium text-gray-900">
                          {children[0].first_name} {children[0].last_name}
                        </Text>
                        <Text className="text-sm text-gray-600">
                          Information
                        </Text>
                      </View>
                    </View>
                  </View>

                  {/* Date Input */}
                  <View>
                    <Text className="text-sm font-medium text-gray-700 mb-2">
                      Absence Date
                    </Text>
                    <View className="relative">
                      <View className="absolute left-3 top-3.5 z-10">
                        <Calendar color="#9ca3af" size={20} />
                      </View>
                      <TextInput
                        className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg bg-white text-gray-900"
                        placeholder="MM/DD/YYYY"
                        placeholderTextColor="#9ca3af"
                        value={selectedDate}
                        onChangeText={setSelectedDate}
                      />
                    </View>
                  </View>

                  {/* Reason */}
                  <View>
                    <Text className="text-sm font-medium text-gray-700 mb-2">
                      Reason (Optional)
                    </Text>
                    <TextInput
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-white text-gray-900"
                      placeholder="e.g., Sick, Family vacation, Doctor's appointment..."
                      placeholderTextColor="#9ca3af"
                      value={reason}
                      onChangeText={setReason}
                      multiline
                      numberOfLines={4}
                      textAlignVertical="top"
                    />
                  </View>

                  {/* Submit Button */}
                  <TouchableOpacity
                    onPress={handleSubmit}
                    disabled={!selectedDate}
                    className={`w-full py-3 rounded-lg flex-row items-center justify-center gap-2 ${
                      selectedDate ? 'bg-orange-600' : 'bg-gray-300'
                    }`}
                  >
                    <Send color="#ffffff" size={20} />
                    <Text className="text-white font-medium">
                      Send Notification
                    </Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>

            {/* Recent Absences 
              TODO: 
              absences are currently hardcoded
              need to store them then send to database
            */}
            <View className="mt-6 mb-6">
              <Text className="text-lg font-semibold text-gray-900 mb-3">
                Recent Absences
              </Text>
              <View className="bg-white rounded-xl shadow-sm">
                <View className="p-4 border-b border-gray-100">
                  <View className="flex-row justify-between items-start">
                    <View>
                      <Text className="font-medium text-gray-900">
                        Monday, March 3
                      </Text>
                      <Text className="text-sm text-gray-600 mt-1">
                        This is a hardcoded example absence
                        </Text>
                    </View>
                    <Text className="text-xs text-gray-500">3 days ago</Text>
                  </View>
                </View>
              </View>
            </View>
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}
