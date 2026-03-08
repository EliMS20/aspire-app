import { Link, useRouter } from 'expo-router';
import { signInWithEmailAndPassword } from "firebase/auth";
import React, { useState } from "react";
import { Alert, Button, Keyboard, TextInput, TouchableWithoutFeedback, View } from "react-native";
import { auth } from "../../firebase";



export default function Index() {

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const router = useRouter();

    const handleLogin = async () => {
      try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      router.replace("/home");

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
      
      <Button title="Login" onPress={handleLogin} />
      

      <Link href="../home" onPress={ 
        async => router.replace("/home")
      }>temporary bypass login</Link>

      <Link href="../parent-home" onPress={ 
        async => router.replace("/parent-home")
      }> bypass to parent-view</Link>
    </View>

    </TouchableWithoutFeedback>

  );
}
