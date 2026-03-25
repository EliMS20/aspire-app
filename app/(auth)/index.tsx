import { Link, useRouter } from 'expo-router';
import { signInWithEmailAndPassword } from "firebase/auth";
import React, { useState } from "react";
import { Alert, Button, TextInput, View } from "react-native";
import { auth } from "../../firebase";
import { useParentStore } from '../../store/parentStore';


export default function Index() {

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const router = useRouter();
    const setParent = useParentStore((state) => state.setParent);
    const setChildren = useParentStore((state)=> state.setChildren)

    const handleLogin = async () => {

      console.log("login button pressed");
      try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      console.log("firebase signin success");

      // send email to backend and determine user's type
      const response = await fetch("http://localhost:3000/check_user_type", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({email: userCredential.user.email}),
      });
      console.log("sent post request");
      
      const data = await response.json();

      if (response.ok){
        if (data.role === 'parent'){

          setParent({
              email: data.user.email,
              role: data.role,
              f_name: data.user.first_name,
              l_name: data.user.last_name,
              phone_number: data.user.phone_number,
              parent_id: data.user.parent_id,
              address: data.user.home_address
          });

          setChildren(data.children);

          router.replace("/parent-home");
        }
      }
      else{
        Alert.alert("login error", data.message);
      }

      } catch (error: any) {
      Alert.alert("error", error.message);
      }
    };


  return (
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
        
    <Link 
      href="/employee-home" 
      onPress={() => router.replace("/employee-home")}
      className="mt-4 text-emerald-600 font-bold"
    >
      Bypass to Employee View
    </Link> 
  
    </View>
  );
}
