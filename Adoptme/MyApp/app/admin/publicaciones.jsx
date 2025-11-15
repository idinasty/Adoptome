import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  TextInput,
  Image,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Modal from "react-native-modal";
import { Picker } from "@react-native-picker/picker";
import { api } from "../../services/api";

export default function Publicaciones() {
  const [publicaciones, setPublicaciones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPub, setSelectedPub] = useState(null);
  const [isEditModalVisible, setIsEditModalVisible] = useState(false);

  
  const [nombre, setNombre] = useState("");
  const [edad, setEdad] = useState("");
  const [raza, setRaza] = useState("");
  const [tipo, setTipo] = useState("perro");
  const [genero, setGenero] = useState("macho");
  const [descripcion, setDescripcion] = useState("");
  const [ubicacionTexto, setUbicacionTexto] = useState("");

  useEffect(() => {
    cargarPublicaciones();
  }, []);

  const cargarPublicaciones = async () => {
    try {
      setLoading(true);
      const token = await AsyncStorage.getItem("token");

      const { data } = await api.get("/publicaciones/admin/todas", {
        headers: { Authorization: `Bearer ${token}` },
      });

      setPublicaciones(data);
    } catch (error) {
      console.error("Error cargando publicaciones:", error);
      Alert.alert("Error", "No se pudieron cargar las publicaciones");
    } finally {
      setLoading(false);
    }
  };

  const eliminarPublicacion = async (id, nombre) => {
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

              Alert.alert("Éxito", "Publicación eliminada correctamente");
              cargarPublicaciones();
            } catch (error) {
              console.error("Error eliminando publicación:", error);
              Alert.alert("Error", "No se pudo eliminar la publicación");
            }
          },
        },
      ]
    );
  };

  const abrirModalEdicion = (pub) => {
    setSelectedPub(pub);
    setNombre(pub.nombre);
    setEdad(pub.edad);
    setRaza(pub.raza);
    setTipo(pub.tipo);
    setGenero(pub.genero);
    setDescripcion(pub.descripcion || "");
    setUbicacionTexto(pub.ubicacion_texto || "");
    setIsEditModalVisible(true);
  };

  const guardarCambios = async () => {
    if (!nombre || !edad || !raza) {
      Alert.alert("Error", "Complete los campos obligatorios");
      return;
    }

    try {
      const token = await AsyncStorage.getItem("token");

      await api.put(
        `/publicaciones/${selectedPub.id}`,
        {
          nombre,
          edad,
          raza,
          tipo,
          genero,
          descripcion,
          ubicacion_texto: ubicacionTexto,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      Alert.alert("Éxito", "Publicación actualizada correctamente");
      setIsEditModalVisible(false);
      cargarPublicaciones();
    } catch (error) {
      console.error("Error actualizando publicación:", error);
      Alert.alert("Error", "No se pudo actualizar la publicación");
    }
  };

  const toggleAdoptado = async (id, adoptadoActual) => {
    try {
      const token = await AsyncStorage.getItem("token");

      await api.put(
        `/publicaciones/${id}`,
        { adoptado: adoptadoActual ? 0 : 1 },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      Alert.alert(
        "Éxito",
        adoptadoActual
          ? "Marcada como disponible"
          : "Marcada como adoptada"
      );
      cargarPublicaciones();
    } catch (error) {
      console.error("Error cambiando estado:", error);
      Alert.alert("Error", "No se pudo cambiar el estado");
    }
  };

  const filteredPublicaciones = publicaciones.filter(
    (p) =>
      p.nombre?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.raza?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.dueno_nombre?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const renderPublicacion = ({ item }) => (
    <View style={styles.card}>
      <Image
        source={{ uri: item.imagen || "https://via.placeholder.com/80" }}
        style={styles.foto}
      />
      <View style={styles.info}>
        <Text style={styles.nombre}>{item.nombre}</Text>
        <Text style={styles.detalle}>🐾 {item.tipo}</Text>
        <Text style={styles.detalle}>📅 Edad: {item.edad}</Text>
        <Text style={styles.detalle}>🧬 Raza: {item.raza}</Text>
        <Text style={styles.detalle}>⚧ Género: {item.genero}</Text>
        <Text style={styles.dueno}>
          👤 {item.dueno_nombre || item.dueno_email}
        </Text>
        <TouchableOpacity
          style={[
            styles.estadoBadge,
            item.adoptado === 1 ? styles.adoptadoBadge : styles.disponibleBadge,
          ]}
          onPress={() => toggleAdoptado(item.id, item.adoptado === 1)}
        >
          <Text style={styles.estadoText}>
            {item.adoptado === 1 ? "✅ Adoptado" : "⌛ Disponible"}
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => abrirModalEdicion(item)}
        >
          <MaterialCommunityIcons name="pencil" size={24} color="#ff7b54" />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => eliminarPublicacion(item.id, item.nombre)}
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
        <Text style={styles.loadingText}>Cargando publicaciones...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Buscador */}
      <View style={styles.searchContainer}>
        <MaterialCommunityIcons name="magnify" size={24} color="#999" />
        <TextInput
          style={styles.searchInput}
          placeholder="Buscar por nombre, raza o dueño"
          placeholderTextColor="#999"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      <Text style={styles.subtitle}>
        {filteredPublicaciones.length}{" "}
        {filteredPublicaciones.length === 1 ? "publicación" : "publicaciones"}
      </Text>

      <FlatList
        data={filteredPublicaciones}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderPublicacion}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <MaterialCommunityIcons name="paw-off" size={80} color="#ccc" />
            <Text style={styles.emptyText}>No se encontraron publicaciones</Text>
          </View>
        }
      />

      {/* Modal de Edición */}
      <Modal
        isVisible={isEditModalVisible}
        onBackdropPress={() => setIsEditModalVisible(false)}
        onBackButtonPress={() => setIsEditModalVisible(false)}
        animationIn="slideInUp"
        animationOut="slideOutDown"
      >
        <View style={styles.modalContainer}>
          <Text style={styles.modalTitle}>Editar Publicación</Text>

          <TextInput
            style={styles.input}
            placeholder="Nombre"
            placeholderTextColor="#999"
            value={nombre}
            onChangeText={setNombre}
          />

          <TextInput
            style={styles.input}
            placeholder="Edad"
            placeholderTextColor="#999"
            value={edad}
            onChangeText={setEdad}
          />

          <TextInput
            style={styles.input}
            placeholder="Raza"
            placeholderTextColor="#999"
            value={raza}
            onChangeText={setRaza}
          />

          <View style={styles.pickerContainer}>
            <Text style={styles.pickerLabel}>Tipo:</Text>
            <Picker
              selectedValue={tipo}
              onValueChange={(v) => setTipo(v)}
              style={styles.picker}
            >
              <Picker.Item label="Perro" value="perro" />
              <Picker.Item label="Gato" value="gato" />
              <Picker.Item label="Otro" value="otro" />
            </Picker>
          </View>

          <View style={styles.pickerContainer}>
            <Text style={styles.pickerLabel}>Género:</Text>
            <Picker
              selectedValue={genero}
              onValueChange={(v) => setGenero(v)}
              style={styles.picker}
            >
              <Picker.Item label="Macho" value="macho" />
              <Picker.Item label="Hembra" value="hembra" />
            </Picker>
          </View>

          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Descripción"
            placeholderTextColor="#999"
            multiline
            numberOfLines={3}
            value={descripcion}
            onChangeText={setDescripcion}
          />

          <TextInput
            style={styles.input}
            placeholder="Ubicación"
            placeholderTextColor="#999"
            value={ubicacionTexto}
            onChangeText={setUbicacionTexto}
          />

          <View style={styles.modalButtons}>
            <TouchableOpacity
              style={[styles.modalButton, styles.cancelButton]}
              onPress={() => setIsEditModalVisible(false)}
            >
              <Text style={styles.buttonTextWhite}>Cancelar</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.modalButton, styles.confirmButton]}
              onPress={guardarCambios}
            >
              <Text style={styles.buttonTextWhite}>Guardar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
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
  loadingText: {
    marginTop: 10,
    color: "#666",
    fontSize: 16,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  searchInput: {
    flex: 1,
    marginLeft: 10,
    fontSize: 16,
    color: "#333",
  },
  subtitle: {
    fontSize: 14,
    color: "#666",
    marginBottom: 12,
  },
  listContent: {
    paddingBottom: 20,
  },
  card: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 12,
    marginBottom: 12,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  foto: {
    width: 80,
    height: 100,
    borderRadius: 12,
    backgroundColor: "#f0f0f0",
  },
  info: {
    flex: 1,
    marginLeft: 12,
  },
  nombre: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
  },
  detalle: {
    fontSize: 13,
    color: "#555",
    marginTop: 2,
  },
  dueno: {
    fontSize: 12,
    color: "#999",
    marginTop: 4,
  },
  estadoBadge: {
    marginTop: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    alignSelf: "flex-start",
  },
  adoptadoBadge: {
    backgroundColor: "#e8f5e9",
  },
  disponibleBadge: {
    backgroundColor: "#fff3e0",
  },
  estadoText: {
    fontSize: 12,
    fontWeight: "600",
  },
  actions: {
    justifyContent: "center",
    gap: 10,
  },
  actionButton: {
    padding: 8,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 80,
  },
  emptyText: {
    fontSize: 16,
    color: "#666",
    marginTop: 20,
  },
  modalContainer: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 25,
    maxHeight: "85%",
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#ff7b54",
    textAlign: "center",
    marginBottom: 20,
  },
  input: {
    width: "100%",
    backgroundColor: "#f5f5f5",
    borderRadius: 12,
    padding: 12,
    fontSize: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#ddd",
  },
  textArea: {
    height: 80,
    textAlignVertical: "top",
  },
  pickerContainer: {
    marginBottom: 12,
  },
  pickerLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#444",
    marginBottom: 6,
  },
  picker: {
    backgroundColor: "#f5f5f5",
    borderRadius: 12,
  },
  modalButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    marginHorizontal: 5,
    alignItems: "center",
  },
  cancelButton: {
    backgroundColor: "#999",
  },
  confirmButton: {
    backgroundColor: "#ff7b54",
  },
  buttonTextWhite: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },
});
