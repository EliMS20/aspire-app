import { createUserWithEmailAndPassword } from "firebase/auth";
import React, { useState } from "react";
import { Alert, Button, Text, TextInput, View } from "react-native";
import { auth } from "../../firebase";

const signup = () => {

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const handleSignup = async () => {
        try {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        Alert.alert("Success", `User created: ${userCredential.user.email}`);
        } catch (error: any) {
        Alert.alert("Error", error.message);
        }
    };

  return (
    <View className="flex-1 items-center justify-center bg-white">
      <Text className="text-x1 font-bold">Daycare management app</Text>
        
      <TextInput
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        className="border w-full p-2 mb-2 rounded"
        autoCapitalize="none"
        keyboardType="email-address"
      />

      <TextInput
        placeholder="Password"
        value={password}
        onChangeText={setPassword}
        className="border w-full p-2 mb-4 rounded"
        secureTextEntry
      />

      <Button title="Sign Up" onPress={handleSignup} />
    </View>

    
  );
}

export default signup

export const options = {
    headerShown: false,
}