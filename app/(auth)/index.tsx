import { Link } from 'expo-router';
import { Text, View } from "react-native";

export default function Index() {
  return (
    <View className="flex-1 items-center justify-center bg-white">
      <Text className="text-x1 font-bold">Login page</Text>
      <Text>Will setup later with firebase for now this routes to main view</Text>
      <Link href="../home">bypass login</Link>
    </View>

  );
}
