// Logout.jsx
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { useRouter } from "expo-router";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function Logout() {
  const router = useRouter();

  const handleLogout = async () => {
    await AsyncStorage.removeItem("loggedUser"); 
    router.replace("/login"); 
  };

  return (
    <View style={styles.container}>
      <MaterialCommunityIcons
        name="logout-variant"
        size={80}
        color="#ff7b54"
        style={{ marginBottom: 20 }}
      />
      <Text style={styles.title}>¿Seguro que quieres salir?</Text>
      <Text style={styles.subtitle}>
        Al cerrar sesión deberás iniciar nuevamente con tu cuenta.
      </Text>

      <View style={styles.buttons}>
        <TouchableOpacity
          style={[styles.button, styles.cancel]}
          onPress={() => router.back()}
        >
          <Text style={styles.cancelText}>Cancelar</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.confirm]}
          onPress={handleLogout}
        >
          <Text style={styles.confirmText}>Cerrar sesión</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff5f2",
    alignItems: "center",
    justifyContent: "center",
    padding: 30,
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 10,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 14,
    color: "#555",
    marginBottom: 30,
    textAlign: "center",
    paddingHorizontal: 20,
  },
  buttons: {
    flexDirection: "row",
    gap: 12,
  },
  button: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: "center",
  },
  cancel: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#ff7b54",
  },
  confirm: {
    backgroundColor: "#ff7b54",
  },
  cancelText: {
    color: "#ff7b54",
    fontWeight: "bold",
  },
  confirmText: {
    color: "#fff",
    fontWeight: "bold",
  },
});
