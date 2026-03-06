import { Picker } from '@react-native-picker/picker';
import React, { useState } from 'react';
import { Button, Text, View } from 'react-native';


const child_attendance = () => {

    const [selectedAttendance, setAttendance] = useState("Yes");

  return (
    <View>
      <Text>My child will be attending today: </Text>
      <Picker
          selectedValue={selectedAttendance}
          onValueChange={(itemValue, itemIndex) =>
            setAttendance(itemValue)}>
            <Picker.Item label="Yes" value="yes" />
            <Picker.Item label="No" value="no" />
      </Picker>

      <Button>Submit response</Button>

      {/* send http request to backend to update this for the day */}
    </View>
  )
}

export default child_attendance