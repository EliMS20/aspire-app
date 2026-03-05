import { router } from "expo-router";
import { Alert, Button, Text, View } from "react-native";
import { auth } from "../../firebase";

export default function Index() {
  const handleLogout = async () => {
    try{
      await auth.signOut();
      router.replace("/");
    }
    catch (error: any){
      Alert.alert("logout error", error.message);
    }
  };

  return (
    <View className="flex-1 items-center justify-center bg-white">
      <Text className="text-x1 font-bold">Daycare management app</Text>
      <Button title="Logout" onPress={handleLogout} />
    </View>
  );
}
