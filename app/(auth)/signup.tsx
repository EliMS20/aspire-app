import { createUserWithEmailAndPassword } from "firebase/auth";
import React, { useState } from "react";
import { Alert, Button, Keyboard, TextInput, TouchableWithoutFeedback, View } from "react-native";
import { auth } from "../../firebase";

const signup = () => {

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const handleSignup = async () => {
        try {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        Alert.alert(`successfully made account ${userCredential.user.email}`);
        } catch (error: any) {
        Alert.alert("error", error.message);
        }
    };

  return (

    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
    <View className="flex-1 items-center justify-center bg-white">        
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

      <Button title="Sign Up" onPress={handleSignup} />
    </View>
    </TouchableWithoutFeedback>

    
  );
}

export default signup

export const options = {
    headerShown: false,
}