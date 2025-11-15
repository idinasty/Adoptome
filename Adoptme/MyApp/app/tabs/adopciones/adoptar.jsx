import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Alert,
  Image,
} from "react-native";
import { obtenerMascotas, adoptarMascotaService } from "../../../services/adopcionesService"; 

export default function Adoptar() {
  const [mascotas, setMascotas] = useState([]);

  useEffect(() => {
    cargarMascotas();
  }, []);

  
  const cargarMascotas = async () => {
    try {
      const data = await obtenerMascotas(); 
      setMascotas(data);
    } catch (error) {
      Alert.alert("Error", "No se pudieron cargar las mascotas");
    }
  };

 
  const adoptarMascota = async (id) => {
    try {
      await adoptarMascotaService(id); 
      Alert.alert("Éxito", "Mascota adoptada con éxito 🐾");
      cargarMascotas();  
    } catch (e) {
      Alert.alert("Error", "No se pudo adoptar la mascota");
    }
  };

  const renderItem = ({ item }) => {
    const dep = item?.dueño?.ubicacion?.departamento ?? "—";
    const ciudad = item?.dueño?.ubicacion?.ciudad ?? "—";

    return (
      <View style={styles.card}>
        <Image source={{ uri: item.imagen }} style={styles.foto} />
        <View style={styles.info}>
          <Text style={styles.nombre}>{item.nombre}</Text>
          <Text style={styles.detalle}>🐾 {item.tipo}</Text>
          <Text style={styles.detalle}>📅 Edad: {item.edad}</Text>
          <Text style={styles.detalle}>🧬 Raza: {item.raza}</Text>
          <Text style={styles.detalle}>⚥ Género: {item.genero}</Text>
          <Text style={styles.dueno}>
            👤 {item?.dueño?.nombre ?? "—"} ({dep}, {ciudad})
          </Text>

          <TouchableOpacity
            style={styles.adoptarBtn}
            onPress={() => adoptarMascota(item.id)}
          >
            <Text style={styles.adoptarTxt}>Adoptar</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Adoptar Mascota 🐶</Text>

      <FlatList
        data={mascotas}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No hay mascotas disponibles 🐾</Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    paddingHorizontal: 16,
    paddingTop: 30, 
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#ff7b54",
    textAlign: "center",
    marginBottom: 20,
  },
  listContent: {
    paddingBottom: 24,
  },
  card: {
    width: "100%",
    flexDirection: "row",
    backgroundColor: "#fff5f2",
    borderRadius: 16,
    marginBottom: 14,
    elevation: 3,
    overflow: "hidden",
  },
  foto: {
    width: 120,
    height: 120,
  },
  info: {
    flex: 1,
    padding: 10,
    justifyContent: "center",
  },
  nombre: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
  },
  detalle: {
    fontSize: 14,
    color: "#555",
    marginTop: 2,
  },
  dueno: {
    marginTop: 6,
    fontSize: 12,
    color: "#444",
  },
  adoptarBtn: {
    alignSelf: "flex-start",
    marginTop: 10,
    backgroundColor: "#ff7b54",
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 10,
  },
  adoptarTxt: {
    color: "#fff",
    fontWeight: "bold",
  },
  emptyText: {
    textAlign: "center",
    color: "#666",
    marginTop: 30,
  },
});
