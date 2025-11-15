import { Stack } from "expo-router";
import { TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function AdminLayout() {
  const router = useRouter();

  const handleLogout = async () => {
    await AsyncStorage.removeItem("token");
    router.replace("/login");
  };

  return (
    <Stack
      screenOptions={{
        headerStyle: {
          backgroundColor: "#ff7b54",
        },
        headerTintColor: "#fff",
        headerTitleStyle: {
          fontWeight: "bold",
        },
        headerRight: () => (
          <TouchableOpacity
            onPress={handleLogout}
            style={{ marginRight: 15 }}
          >
            <Ionicons name="log-out-outline" size={24} color="#fff" />
          </TouchableOpacity>
        ),
      }}
    >
      <Stack.Screen
        name="dashboard"
        options={{
          title: "Dashboard Administrativo",
          headerLeft: () => null, 
        }}
      />
      <Stack.Screen
        name="usuarios"
        options={{
          title: "Gestionar Usuarios",
        }}
      />
      <Stack.Screen
        name="publicaciones"
        options={{
          title: "Gestionar Publicaciones",
        }}
      />
      <Stack.Screen
        name="estadisticas"
        options={{
          title: "Estadísticas",
        }}
      />
    </Stack>
  );
}