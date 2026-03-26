import { Link, useRouter } from 'expo-router';
import { signInWithEmailAndPassword } from "firebase/auth";
import React, { useState } from "react";
import { Button, TextInput, View } from "react-native";
import { auth } from "../../firebase";
import { useEmployeeStore } from '../../store/employeeStore';
import { useManagerStore } from '../../store/managerStore';
import { useParentStore } from '../../store/parentStore';


export default function Index() {

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const router = useRouter();
    const setParent = useParentStore((state) => state.setParent);
    const setEmployee = useEmployeeStore((state) => state.setEmployee);
    const setManager = useManagerStore((state) => state.setManager);
    const fetchChildren = useParentStore((state)=> state.fetchChildren);

    const handleLogin = async () => {
      try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);

      // send email to backend and determine user's type
      const response = await fetch("http://localhost:3000/auth/check_user_type", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({email: userCredential.user.email}),
      });
            
      const data = await response.json();

      if (response.ok){
        if (data.role === 'parent'){
          setParent(data.user);
          fetchChildren();
          router.replace("/parent-home");
        }

        else if (data.role === 'employee'){
          setEmployee(data.user);
          router.replace("/employee-home");
        }

        else if (data.role === 'manager'){
          setManager(data.user);
          router.replace("/manager-home");
        }

      }
      else{
        window.alert(`login error ${data.message}`);
      }

      } catch (error: any) {
        window.alert(`error ${error.message}`);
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
