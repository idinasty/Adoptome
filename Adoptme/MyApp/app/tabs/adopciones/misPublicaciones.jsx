import React, { useEffect, useState, useCallback } from "react";
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  Image, 
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  Alert
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect } from "@react-navigation/native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { api } from "../../..//services//api";

export default function MisPublicaciones() {
  const [publicaciones, setPublicaciones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    cargarPublicaciones();
  }, []);

  useFocusEffect(
    useCallback(() => {
      cargarPublicaciones();
    }, [])
  );

  const cargarPublicaciones = async () => {
    try {
      setLoading(true);
      const token = await AsyncStorage.getItem("token");
      
      if (!token) {
        console.log("No hay token de sesión");
        setLoading(false);
        return;
      }

      const { data } = await api.get("/publicaciones/mias", {
        headers: { Authorization: `Bearer ${token}` },
      });

      setPublicaciones(data);
    } catch (error) {
      console.error("Error cargando publicaciones:", error);
      if (error.response?.status === 401) {
        Alert.alert("Sesión expirada", "Por favor inicia sesión nuevamente");
      }
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await cargarPublicaciones();
    setRefreshing(false);
  };

  const handleEliminar = async (id, nombre) => {
    Alert.alert(
      "Confirmar eliminación",
      `¿Estás seguro de eliminar a ${nombre}?`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Eliminar",
          style: "destructive",
          onPress: async () => {
            try {
              const token = await AsyncStorage.getItem("token");
              await api.delete(`/publicaciones/${id}`, {
                headers: { Authorization: `Bearer ${token}` },
              });
              
              
              setPublicaciones(publicaciones.filter(p => p.id !== id));
              Alert.alert("Éxito", "Publicación eliminada correctamente");
            } catch (error) {
              console.error("Error eliminando mascota:", error);
              Alert.alert("Error", "No se pudo eliminar la mascota");
            }
          }
        }
      ]
    );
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
        <Text style={styles.detalle}>🧬 Raza: {item.raza}</Text>
        <Text style={styles.detalle}>⚧ Género: {item.genero}</Text>
        <Text
          style={[
            styles.estado,
            { color: item.adoptado ? "#4caf50" : "#ff9800" },
          ]}
        >
          {item.adoptado ? "✅ Adoptado" : "⌛ En adopción"}
        </Text>
      </View>
      
      <View style={styles.actions}>
        <TouchableOpacity 
          style={styles.deleteButton}
          onPress={() => handleEliminar(item.id, item.nombre)}
        >
          <MaterialCommunityIcons name="delete" size={24} color="#e53935" />
        </TouchableOpacity>
      </View>
    </View>
  );

  if (loading) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <ActivityIndicator size="large" color="#ff7b54" />
        <Text style={styles.loadingText}>Cargando tus publicaciones...</Text>
      </View>
    );
  }

  return (
    <ScrollView 
      contentContainerStyle={styles.container}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          colors={["#ff7b54"]}
        />
      }
    >
      <View style={styles.header}>
        <MaterialCommunityIcons name="paw" size={32} color="#ff7b54" />
        <Text style={styles.title}>Mis Publicaciones</Text>
      </View>

      {publicaciones.length > 0 && (
        <Text style={styles.subtitle}>
          {publicaciones.length} {publicaciones.length === 1 ? 'mascota publicada' : 'mascotas publicadas'}
        </Text>
      )}

      <FlatList
        data={publicaciones}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderMascota}
        scrollEnabled={false}
        contentContainerStyle={{ paddingBottom: 30 }}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <MaterialCommunityIcons name="paw-off" size={80} color="#ccc" />
            <Text style={styles.emptyText}>No has publicado mascotas aún</Text>
            <Text style={styles.emptySubtext}>
              Tus publicaciones aparecerán aquí 🐶🐱
            </Text>
          </View>
        }
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: "#fefefe",
    flexGrow: 1,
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
  },
  foto: {
    width: 120,
    height: 140,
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
  estado: {
    marginTop: 6,
    fontSize: 14,
    fontWeight: "bold",
  },
  actions: {
    justifyContent: "center",
    paddingHorizontal: 10,
  },
  deleteButton: {
    padding: 8,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 80,
  },
  emptyText: {
    fontSize: 18,
    color: "#666",
    marginTop: 20,
    fontWeight: "600",
  },
  emptySubtext: {
    fontSize: 14,
    color: "#999",
    marginTop: 8,
  },
});