import { useRouter } from 'expo-router';
import { signInWithEmailAndPassword } from "firebase/auth";
import  { useState } from "react";
import { Button, TextInput, View, Text } from "react-native";
import { auth } from "../../firebase";
import { useEmployeeStore } from '../../store/employeeStore';
import { useManagerStore } from '../../store/managerStore';
import { useParentStore } from '../../store/parentStore';
import { Checkbox } from 'expo-checkbox' 

export default function Index() {

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    // user type handling
    const userTypes = ["parent", "employee", "manager"]
    const [selectedUserType, setUserType] = useState("parent")


    const router = useRouter();
    const setParent = useParentStore((state) => state.setParent);
    const setEmployee = useEmployeeStore((state) => state.setEmployee);
    const setManager = useManagerStore((state) => state.setManager);
    const fetchChildren = useParentStore((state)=> state.fetchChildren);

    const handleLogin = async () => {
      try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);

      // send email to backend and determine user's type
      const response = await fetch("http://localhost:3000/auth/handle_login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({email: userCredential.user.email, type: selectedUserType}),
      });
            
      const data = await response.json();

      // reroute user to correct account interface
      if (response.ok){
        if (selectedUserType === 'parent'){
          setParent(data.user);
          fetchChildren();
          router.replace("/parent-home");
        }

        else if (selectedUserType === 'employee'){
          setEmployee(data.user);
          router.replace("/employee-home");
        }

        else if (selectedUserType === 'manager'){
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
    <View className="flex-1 items-center justify-center bg-gray-100">
      <View 
      className=
      "flex-col gap-y-3 w-full max-w-md bg-white p-6 rounded-xl border border-gray-200 shadow-sm"
      >
        <Text className="text-center text-lg font-bold">
          Log in  
        </Text>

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

          <Button title="Log in" onPress={handleLogin} />
        </View>
      </View>
    </View>
  );
}
