import { Link, useRouter } from 'expo-router';
import { signInWithEmailAndPassword } from "firebase/auth";
import React, { useState } from "react";
import { Alert, Button, Keyboard, TextInput, TouchableWithoutFeedback, View } from "react-native";
import { auth } from "../../firebase";
import { useParentStore } from '../../store/parentStore';



export default function Index() {

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const router = useRouter();

    const handleLogin = async () => {
      try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      
      // send email to backend and determine user's type
      const response = await fetch("http://192.168.1.77:3000/check_user_type", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({email: userCredential.user.email}),
      });

      const data = await response.json();

      if (response.ok){
        if (data.role === 'parent'){

          useParentStore.getState().setParent({
              email: userCredential.user.email,
              role: data.role,
              f_name: data.user.first_name,
              l_name: data.user.last_name,
              phone_number: data.user.phone_number,
          });

          useParentStore.getState().setChildren(data.children);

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

      <Link 
  href="/employee-home" 
  onPress={() => router.replace("/employee-home")}
  className="mt-4 text-emerald-600 font-bold"
>
  Bypass to Employee View
</Link>
  
    </View>

    </TouchableWithoutFeedback>

  );
}
