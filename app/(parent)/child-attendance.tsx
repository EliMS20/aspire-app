import { Calendar, CheckCircle, Send } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useParentStore } from '../../store/parentStore';


export default function AttendanceScreen() {

  // persistent data
  const children =  useParentStore((state) => state.children) as {
      child_id: number;
      first_name: string;
      last_name: string;
      birthdate: string;
    }[];;

  const absences = useParentStore((state) => state.absences);  
  const fetchAbsences = useParentStore((state => state.fetchAbsences));

  useEffect(() =>{
    fetchAbsences()
  }, []);

  // Add state for selected child
  const [selectedChildId, setSelectedChildId] = useState<number | null>(
    children.length > 0 ? children[0].child_id : null
  );

  // Get the currently selected child
  
  type Absence = {
    child_id: number;
    dates_absent: string;
    reason: string;
  };

  const absencesTyped = absences as Absence[];

  const filteredAbsences = selectedChildId
  ? absencesTyped.filter(a => a.child_id === selectedChildId).slice(0,5)
  : absencesTyped.slice(0,5);

  // send absence report
  const [selectedDate, setSelectedDate] = useState('');
  const [reason, setReason] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const fetchAbsenceCounts = useParentStore((state) => state.fetchAbsenceCounts);
  const handleSubmit = async () => {

    if (!selectedChildId) {
      window.alert("Please select a child before submitting");
      return;
    }

    if (!selectedDate) return;
    
    try {
      const response = await fetch("http://localhost:3000/parents/upload_absence", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          child_id: selectedChildId,
          date_absent: selectedDate,
          reason: reason,
        }),
      });

      if (response.ok){
        await fetchAbsences();
        await fetchAbsenceCounts();
        setSubmitted(true);
        setTimeout(() => {
          setSubmitted(false);
          setSelectedDate('');
          setReason('');
        }, 3000);
      }
      else{
        const data = await response.json();
        window.alert(data.message);
      }
    }
    
    catch(e: any){
      console.error(e); // for devs
      window.alert("Unexpected error: " + e.message); // visible to user
      setSubmitted(false);
    }

  };

  const handleDateInput = (e: React.ChangeEvent<HTMLInputElement>) =>{
    const selectedDateStr = e.target.value;
    if (!selectedDateStr) return;

    const selectedDateObj = new Date(selectedDateStr + 'T00:00:00')
    const today = new Date();

    today.setHours(0, 0, 0, 0);

    if (selectedDateObj < today){
      window.alert("You cannot report an absence for a past date.")
    } else if (selectedDateObj.getTime() === today.getTime()){
      window.alert(
        `Please call the office at 123-123-9999 to report absences for today (${today.toLocaleDateString()})`);
    } else{
      setSelectedDate(selectedDateStr)
    }

  }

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
                      Select Child
                    </Text>

                    <ScrollView 
                      horizontal 
                      showsHorizontalScrollIndicator={true}
                      contentContainerStyle={{ 
                        paddingBottom: 12, // Space for the scrollbar
                        gap: 12 
                      }}
                    >
                      {children.map(child => (
                        <TouchableOpacity
                          key={child.child_id}
                          onPress={() => setSelectedChildId(child.child_id)}
                          activeOpacity={0.7}
                          className={`bg-gray-50 border ${
                            selectedChildId === child.child_id 
                              ? 'border-orange-600 bg-orange-50' 
                              : 'border-gray-200'
                          } rounded-xl p-3 flex-row items-center w-56`}
                        >
                          <View className={`w-10 h-10 ${
                            selectedChildId === child.child_id ? 'bg-orange-600' : 'bg-orange-400'
                          } rounded-full items-center justify-center`}>
                            <Text className="text-white font-semibold">
                              {child.first_name[0]}{child.last_name[0]}
                            </Text>
                          </View>
                          <View className="ml-3 flex-1">
                            <Text 
                              className={`font-medium ${
                                selectedChildId === child.child_id ? 'text-orange-900' : 'text-gray-900'
                              }`}
                              numberOfLines={1}
                            >
                              {child.first_name} {child.last_name}
                            </Text>
                            <Text className="text-xs text-gray-500">
                              Click to select
                            </Text>
                          </View>
                        </TouchableOpacity>
                      ))}
                    </ScrollView>
                  </View>

                  {/* Date Input */}
                  <View>
                    <Text className="text-sm font-medium text-gray-700 mb-2">
                      Absence Date
                    </Text>

                    <View className="relative">
                      {/* Calendar icon on the left */}
                      <View className="absolute left-3 top-3.5 z-10">
                        <Calendar color="#9ca3af" size={20} />
                      </View>

                      {/* Web-only date input */}
                      <input
                        type="date"
                        value={selectedDate}
                        onChange={handleDateInput}
                        className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg bg-white text-gray-900"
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
                      maxLength={255}
                    />

                    <Text className="text-xs text-gray-500 mt-1 text-right">
                      {reason.length}/255
                    </Text>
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

          {/* absences */}
          <View className="mt-6 mb-6">
            <Text className="text-lg font-semibold text-gray-900 mb-3">
              Child's Recent Absences
            </Text>

            {filteredAbsences.length > 0 &&
              filteredAbsences.map((absence: Absence, index: number) => {
                const child = children.find(c => c.child_id === absence.child_id);
                const formattedDate = new Date(absence.dates_absent).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                });
                const absenceReason = absence.reason ? `${absence.reason}` : 'No reason provided';

                return (
                  <View
                    key={index}
                    className="bg-white rounded-xl shadow-sm mb-4"
                  >
                    <View className="p-4">
                      <Text className="font-medium text-gray-900">
                        {formattedDate}
                      </Text>
                      <Text className="text-sm text-gray-600 mt-1">
                        {absenceReason}
                      </Text>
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
