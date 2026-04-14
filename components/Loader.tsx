import { ActivityIndicator, View } from "react-native";

export default function Loader() {
  return (
    <View style={{ margin: 20 }}>
      <ActivityIndicator size="large" />
    </View>
  );
}