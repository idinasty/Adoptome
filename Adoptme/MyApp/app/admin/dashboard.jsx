import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { api } from "../../services/api";

export default function Dashboard() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [kpis, setKpis] = useState(null);
  const [user, setUser] = useState(null);

  useEffect(() => {
    checkAuth();
    loadKPIs();
  }, []);

  
  const checkAuth = async () => {
    try {
      const token = await AsyncStorage.getItem("token");
      if (!token) {
        router.replace("/login");
        return;
      }

      const { data } = await api.get("/auth/me", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (data.rol_id !== 1) {
        Alert.alert("Acceso denegado", "No tienes permisos de administrador");
        router.replace("/tabs/home");
        return;
      }

      setUser(data);
    } catch (error) {
      console.error("Error verificando auth:", error);
      router.replace("/login");
    }
  };

  
  const loadKPIs = async () => {
    try {
      const token = await AsyncStorage.getItem("token");
      const { data } = await api.get("/dashboard/kpis", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setKpis(data);
    } catch (error) {
      console.error("Error cargando KPIs:", error);
      Alert.alert("Error", "No se pudieron cargar las estadísticas");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <ActivityIndicator size="large" color="#ff7b54" />
        <Text style={styles.loadingText}>Cargando dashboard...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {/* Header con bienvenida */}
      <View style={styles.welcomeCard}>
        <MaterialCommunityIcons name="shield-crown" size={40} color="#ff7b54" />
        <View style={styles.welcomeText}>
          <Text style={styles.welcomeTitle}>¡Bienvenido Administrador!</Text>
          <Text style={styles.welcomeSubtitle}>
            {user?.display_name || user?.email}
          </Text>
        </View>
      </View>

      {/* KPIs */}
      <View style={styles.kpisContainer}>
        <Text style={styles.sectionTitle}>📊 Estadísticas Generales</Text>

        <View style={styles.kpisRow}>
          <View style={[styles.kpiCard, styles.kpiOrange]}>
            <MaterialCommunityIcons name="paw" size={32} color="#fff" />
            <Text style={styles.kpiNumber}>
              {kpis?.totalPublicaciones || 0}
            </Text>
            <Text style={styles.kpiLabel}>Total Publicaciones</Text>
          </View>

          <View style={[styles.kpiCard, styles.kpiGreen]}>
            <MaterialCommunityIcons name="heart" size={32} color="#fff" />
            <Text style={styles.kpiNumber}>{kpis?.totalAdoptadas || 0}</Text>
            <Text style={styles.kpiLabel}>Adoptadas</Text>
          </View>
        </View>

        <View style={styles.kpisRow}>
          <View style={[styles.kpiCard, styles.kpiPurple]}>
            <MaterialCommunityIcons name="dog" size={32} color="#fff" />
            <Text style={styles.kpiNumber}>
              {kpis?.porTipo?.find((t) => t.tipo === "perro")?.total || 0}
            </Text>
            <Text style={styles.kpiLabel}>Perros</Text>
          </View>

          <View style={[styles.kpiCard, styles.kpiBlue]}>
            <MaterialCommunityIcons name="cat" size={32} color="#fff" />
            <Text style={styles.kpiNumber}>
              {kpis?.porTipo?.find((t) => t.tipo === "gato")?.total || 0}
            </Text>
            <Text style={styles.kpiLabel}>Gatos</Text>
          </View>
        </View>
      </View>

      {/* Menú de opciones */}
      <View style={styles.menuContainer}>
        <Text style={styles.sectionTitle}>🔧 Gestión</Text>

        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => router.push("/admin/usuarios")}
        >
          <View style={styles.menuIconContainer}>
            <MaterialCommunityIcons name="account-group" size={28} color="#ff7b54" />
          </View>
          <View style={styles.menuTextContainer}>
            <Text style={styles.menuTitle}>Gestionar Usuarios</Text>
            <Text style={styles.menuSubtitle}>
              Ver, editar y administrar usuarios
            </Text>
          </View>
          <MaterialCommunityIcons name="chevron-right" size={24} color="#999" />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => router.push("/admin/publicaciones")}
        >
          <View style={styles.menuIconContainer}>
            <MaterialCommunityIcons name="clipboard-list" size={28} color="#ff7b54" />
          </View>
          <View style={styles.menuTextContainer}>
            <Text style={styles.menuTitle}>Gestionar Publicaciones</Text>
            <Text style={styles.menuSubtitle}>
              Editar o eliminar publicaciones
            </Text>
          </View>
          <MaterialCommunityIcons name="chevron-right" size={24} color="#999" />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => router.push("/admin/estadisticas")}
        >
          <View style={styles.menuIconContainer}>
            <MaterialCommunityIcons name="chart-bar" size={28} color="#ff7b54" />
          </View>
          <View style={styles.menuTextContainer}>
            <Text style={styles.menuTitle}>Estadísticas Avanzadas</Text>
            <Text style={styles.menuSubtitle}>Reportes y gráficas</Text>
          </View>
          <MaterialCommunityIcons name="chevron-right" size={24} color="#999" />
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fefefe",
  },
  centerContent: {
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 10,
    color: "#666",
    fontSize: 16,
  },
  welcomeCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff5f2",
    margin: 16,
    padding: 20,
    borderRadius: 16,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  welcomeText: {
    marginLeft: 15,
    flex: 1,
  },
  welcomeTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
  },
  welcomeSubtitle: {
    fontSize: 14,
    color: "#666",
    marginTop: 4,
  },
  kpisContainer: {
    paddingHorizontal: 16,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 15,
  },
  kpisRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  kpiCard: {
    flex: 1,
    padding: 20,
    borderRadius: 16,
    alignItems: "center",
    marginHorizontal: 6,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
  },
  kpiOrange: {
    backgroundColor: "#ff7b54",
  },
  kpiGreen: {
    backgroundColor: "#4caf50",
  },
  kpiPurple: {
    backgroundColor: "#9c27b0",
  },
  kpiBlue: {
    backgroundColor: "#2196f3",
  },
  kpiNumber: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#fff",
    marginTop: 8,
  },
  kpiLabel: {
    fontSize: 12,
    color: "#fff",
    marginTop: 4,
    textAlign: "center",
  },
  menuContainer: {
    paddingHorizontal: 16,
    paddingBottom: 30,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  menuIconContainer: {
    width: 50,
    height: 50,
    borderRadius: 12,
    backgroundColor: "#fff5f2",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 15,
  },
  menuTextContainer: {
    flex: 1,
  },
  menuTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
  },
  menuSubtitle: {
    fontSize: 13,
    color: "#666",
    marginTop: 2,
  },
});