import { Tabs } from "expo-router";
import { MaterialCommunityIcons } from "@expo/vector-icons";

export default function Layout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarActiveTintColor: "#ff7b54",
      }}
    >
      
      <Tabs.Screen
        name="home"
        options={{
          title: "Inicio",
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="home-variant" size={size ?? 28} color={color} />
          ),
        }}
      />

      
      <Tabs.Screen
        name="perfil"
        options={{
          title: "Perfil",
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="account-circle" size={size ?? 28} color={color} />
          ),
        }}
      />

     
      <Tabs.Screen
        name="logout"
        options={{
          title: "Cerrar sesión",
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="logout" size={size ?? 28} color={color} />
          ),
        }}
      />

      
      <Tabs.Screen
        name="adopciones"
        options={{ href: null }}
      />
    </Tabs>
  );
}
