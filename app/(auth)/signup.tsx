import { createUserWithEmailAndPassword } from "firebase/auth";
import React, { useState } from "react";
import { Alert, Button, TextInput, View } from "react-native";
import { auth } from "../../firebase";
import {Checkbox} from 'expo-checkbox';
import { Text } from "react-native";


const signup = () => {

    // credentials
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [phoneNum, setPhoneNum] = useState("");
    const [address, setAddress] = useState("");

    
    // user type
    const userTypes = ["parent", "employee", "manager"]
    const [selectedUserType, setUserType] = useState("parent")



    const handleSignup = async () => {
      const cleanEmail = email.trim().toLowerCase();
      const cleanFirst = firstName.trim().charAt(0).toUpperCase() + firstName.trim().slice(1).toLowerCase();
      const cleanLast = lastName.trim().charAt(0).toUpperCase()
                    + lastName.trim().slice(1).toLowerCase();
      const cleanPhone = phoneNum.trim();
      const cleanAddress = address?.trim() || null;

      if (selectedUserType === "Parent" && !cleanAddress) {
        alert("You are missing some required fields. Please enter the missing information");
        return;
      }

      const isMissingRequired = 
        [email, firstName, lastName, phoneNum].some(field => !field || field.trim() === "");

      if (isMissingRequired){
        alert("You are missing some required fields. Please enter the missing information");
        return;
      }


      try {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        
        const response = await fetch("http://localhost:3000/auth/handle_signup",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json"
            },
            body: JSON.stringify({
              email: cleanEmail,
              first: cleanFirst,
              last: cleanLast, 
              phone: cleanPhone,
              address: cleanAddress,
              type: selectedUserType.toLowerCase(),
            })
          }
        )

        const responseData = await response.json();
        if (response.ok){
          alert("successfully registered account")
          setFirstName("")
          setLastName("")
          setEmail("")
          setPhoneNum("")
          setAddress("")
          setPassword("")

        } else{
          alert(`error signing up: ${responseData.error || responseData.message || 'Unknown error'}`)
        }
      } catch (error: any) {
        alert(`error signing up: ${error.message}`); 
      }
    };

  return (
    <View className="flex-1 items-center justify-center bg-gray-100">        
      <View 
      className=
      "flex-col gap-y-3 w-full max-w-md bg-white p-6 rounded-xl border border-gray-200 shadow-sm"
      >
        <Text className="text-center text-lg font-bold">
          Sign up 
        </Text>
        {/* credentials inputs*/}
        <TextInput
          placeholder="First name"
          placeholderTextColor="gray"
          value={firstName}
          onChangeText={setFirstName}
          className="border w-full p-2 mb-2 rounded"
          autoCapitalize="words"
        />

        <TextInput
          placeholder="Last name"
          placeholderTextColor="gray"
          value={lastName}
          onChangeText={setLastName}
          className="border w-full p-2 mb-2 rounded"
          autoCapitalize="words"
        />

        <TextInput
          placeholder="Phone number"
          placeholderTextColor="gray"
          value={phoneNum}
          onChangeText={setPhoneNum}
          className="border w-full p-2 mb-2 rounded"
        />

        { selectedUserType === "parent" && (
          <TextInput
            placeholder="Home address"
            placeholderTextColor="gray"
            value={address}
            onChangeText={setAddress}
            className="border w-full p-2 mb-2 rounded"
            autoCapitalize="none"
          />)
        } 

        <TextInput
          placeholder="Email"
          placeholderTextColor="gray"
          value={email}
          onChangeText={setEmail}
          className="border w-full p-2 mb-2 rounded"
          autoCapitalize="none"
          keyboardType="email-address"
        />

        <TextInput
          placeholder="Password"
          placeholderTextColor="gray"
          value={password}
          onChangeText={setPassword}
          className="border w-full p-2 mb-4 rounded"
          secureTextEntry
        />

        {/* user type selection */}
        <View className="flex-col gap-y-3 justify-center items-center">

          <View className="flex-row gap-x-4 justify-center items-center" >
            {userTypes.map((role) => (
              <View key={role} className="flex-row gap-x-1 justify-center items-center">
                <Checkbox 
                value={selectedUserType === role}
                onValueChange={() => setUserType(role)} 
                color={(selectedUserType === role) ? "blue" : undefined}
                />
                <Text className="text-base">{role.charAt(0).toUpperCase() + role.slice(1)}</Text>
              </View>
            ))}
          </View>

          <Button title="Sign Up" 
            onPress={handleSignup} />
        </View>
      </View>
    </View>
  );
}

export default signup

export const options = {
    headerShown: false,
}