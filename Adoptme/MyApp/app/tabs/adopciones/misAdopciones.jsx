import React, { useEffect, useState, useCallback } from "react";
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  Image, 
  ScrollView,
  RefreshControl,
  ActivityIndicator,
  Alert
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect } from "@react-navigation/native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { api } from "../../../services/api";

export default function MisAdopciones() {
  const [misMascotas, setMisMascotas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    cargarMisAdopciones();
  }, []);

  useFocusEffect(
    useCallback(() => {
      cargarMisAdopciones();
    }, [])
  );

  const cargarMisAdopciones = async () => {
    try {
      setLoading(true);
      const token = await AsyncStorage.getItem("token");
      
      if (!token) {
        console.log("No hay token de sesión");
        setLoading(false);
        return;
      }

      const { data } = await api.get("/publicaciones/adopciones", {
        headers: { Authorization: `Bearer ${token}` },
      });

      setMisMascotas(data);
    } catch (error) {
      console.error("Error cargando adopciones:", error);
      if (error.response?.status === 401) {
        Alert.alert("Sesión expirada", "Por favor inicia sesión nuevamente");
      }
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await cargarMisAdopciones();
    setRefreshing(false);
  };

  const renderMascota = ({ item }) => (
    <View style={styles.card}>
      <Image 
        source={{ uri: item.imagen || 'https://via.placeholder.com/120' }} 
        style={styles.foto}
      />
      <View style={styles.info}>
        <Text style={styles.nombre}>{item.nombre}</Text>
        <Text style={styles.detalle}>🐾 {item.tipo}</Text>
        <Text style={styles.detalle}>📅 Edad: {item.edad}</Text>
        <Text style={styles.detalle}>⚧ Género: {item.genero}</Text>
        <Text style={styles.detalle}>🧬 Raza: {item.raza}</Text>
        
        {item.dueño_original && (
          <Text style={styles.duenoInfo}>
            👤 Dueño: {item.dueño_original.nombre || item.dueño_original.email}
          </Text>
        )}
        
        {item.fecha_adopcion && (
          <Text style={styles.fechaAdopcion}>
            📅 Adoptado: {new Date(item.fecha_adopcion).toLocaleDateString('es-ES')}
          </Text>
        )}
      </View>
      
      <View style={styles.badgeContainer}>
        <MaterialCommunityIcons name="heart" size={24} color="#ff7b54" />
      </View>
    </View>
  );

  if (loading) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <ActivityIndicator size="large" color="#ff7b54" />
        <Text style={styles.loadingText}>Cargando tus adopciones...</Text>
      </View>
    );
  }

  return (
    <ScrollView 
      style={styles.container}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          colors={["#ff7b54"]}
        />
      }
    >
      <View style={styles.header}>
        <MaterialCommunityIcons name="heart-multiple" size={32} color="#ff7b54" />
        <Text style={styles.title}>Mis Mascotas Adoptadas</Text>
      </View>

      {misMascotas.length > 0 && (
        <Text style={styles.subtitle}>
          {misMascotas.length} {misMascotas.length === 1 ? 'mascota adoptada' : 'mascotas adoptadas'}
        </Text>
      )}

      <FlatList
        data={misMascotas}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderMascota}
        scrollEnabled={false}
        contentContainerStyle={{ paddingTop: 10, paddingBottom: 30 }}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <MaterialCommunityIcons name="heart-broken" size={80} color="#ccc" />
            <Text style={styles.emptyText}>Aún no has adoptado ninguna mascota</Text>
            <Text style={styles.emptySubtext}>
              ¡Busca tu compañero perfecto y dale un hogar! 🐾
            </Text>
          </View>
        }
        showsVerticalScrollIndicator={false}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fefefe",
    padding: 16,
  },
  centerContent: {
    justifyContent: "center",
    alignItems: "center",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 30,
    marginBottom: 10,
  },
  title: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#ff7b54",
    marginLeft: 10,
  },
  subtitle: {
    fontSize: 14,
    color: "#666",
    textAlign: "center",
    marginBottom: 20,
  },
  loadingText: {
    marginTop: 10,
    color: "#666",
    fontSize: 16,
  },
  card: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderRadius: 16,
    marginBottom: 14,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    overflow: "hidden",
    position: "relative",
  },
  foto: {
    width: 120,
    height: 160,
    backgroundColor: "#f0f0f0",
  },
  info: {
    flex: 1,
    padding: 12,
    justifyContent: "center",
  },
  nombre: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 4,
  },
  detalle: {
    fontSize: 14,
    color: "#555",
    marginTop: 2,
  },
  duenoInfo: {
    fontSize: 12,
    color: "#777",
    marginTop: 6,
    fontStyle: "italic",
  },
  fechaAdopcion: {
    fontSize: 12,
    color: "#4caf50",
    marginTop: 4,
    fontWeight: "600",
  },
  badgeContainer: {
    position: "absolute",
    top: 10,
    right: 10,
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 8,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 80,
    paddingHorizontal: 20,
  },
  emptyText: {
    fontSize: 18,
    color: "#666",
    marginTop: 20,
    fontWeight: "600",
    textAlign: "center",
  },
  emptySubtext: {
    fontSize: 14,
    color: "#999",
    marginTop: 8,
    textAlign: "center",
  },
});