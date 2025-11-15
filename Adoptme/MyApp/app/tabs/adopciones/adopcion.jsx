import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Image,
  ScrollView,
  Alert,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { Picker } from "@react-native-picker/picker";
import AsyncStorage from "@react-native-async-storage/async-storage"; 
import { api } from "../../../services/api"; 
import { agregarMascota } from "../../../services/adopcionesService"; 

export default function Adopcion() {
  const [nombreMascota, setNombreMascota] = useState("");
  const [edad, setEdad] = useState("");
  const [raza, setRaza] = useState("");
  const [tipo, setTipo] = useState("perro");
  const [genero, setGenero] = useState("macho");
  const [imagen, setImagen] = useState(null);
  const [descripcion, setDescripcion] = useState(""); 
  const [ubicacionTexto, setUbicacionTexto] = useState(""); 

  const [userData, setUserData] = useState(null);

  useEffect(() => {
    const loadUser = async () => {
      const token = await AsyncStorage.getItem("token");
      if (!token) return; 

      try {
        
        const { data } = await api.get("/auth/me", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        setUserData(data); 
      } catch (error) {
        Alert.alert("Error", "No se pudo obtener los datos del usuario");
      }
    };

    loadUser();
  }, []);

  const pickImage = async () => {
    await ImagePicker.requestMediaLibraryPermissionsAsync();
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.7,
    });

    if (!result.canceled) {
      setImagen(result.assets[0].uri);
    }
  };

  const handleSubmit = async () => {
    if (!nombreMascota || !edad || !raza || !imagen) {
      Alert.alert("Error", "Por favor complete todos los campos");
      return;
    }

    const nuevaMascota = {
      nombre: nombreMascota,
      edad,
      raza,
      tipo,
      genero,
      imagen,
      descripcion, 
      ubicacion_texto: ubicacionTexto, 
      adoptado: false,
      dueño: {
        nombre: userData?.name || "Anónimo",
        email: userData?.email || "No especificado",
        ubicacion: "No especificada", 
      },
    };

    try {
      await agregarMascota(nuevaMascota); 
      Alert.alert("Éxito", "Mascota publicada para adopción 🎉");
      setNombreMascota("");
      setEdad("");
      setRaza("");
      setTipo("perro");
      setGenero("macho");
      setImagen(null);
      setDescripcion(""); 
      setUbicacionTexto(""); 
    } catch (e) {
      Alert.alert("Error", "No se pudo publicar la mascota");
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Dar en Adopción 🐾</Text>

      <TextInput
        placeholder="Nombre de la mascota"
        style={styles.input}
        value={nombreMascota}
        onChangeText={setNombreMascota}
      />
      <TextInput
        placeholder="Edad (ej: 2 años, 8 meses)"
        style={styles.input}
        value={edad}
        onChangeText={setEdad}
      />
      <TextInput
        placeholder="Raza"
        style={styles.input}
        value={raza}
        onChangeText={setRaza}
      />

      {/* Tipo de mascota */}
      <View style={styles.pickerContainer}>
        <Text style={styles.label}>Tipo de mascota:</Text>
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

      {/* Género */}
      <View style={styles.pickerContainer}>
        <Text style={styles.label}>Género:</Text>
        <Picker
          selectedValue={genero}
          onValueChange={(v) => setGenero(v)}
          style={styles.picker}
        >
          <Picker.Item label="Macho" value="macho" />
          <Picker.Item label="Hembra" value="hembra" />
        </Picker>
      </View>

      {/* Descripción */}
      <TextInput
        placeholder="Descripción"
        style={styles.input}
        value={descripcion}
        onChangeText={setDescripcion}
      />

      {/* Ubicación */}
      <TextInput
        placeholder="Ubicación (opcional)"
        style={styles.input}
        value={ubicacionTexto}
        onChangeText={setUbicacionTexto}
      />

      {/* Imagen */}
      <TouchableOpacity style={styles.imagePicker} onPress={pickImage}>
        {imagen ? (
          <Image source={{ uri: imagen }} style={styles.preview} />
        ) : (
          <Text style={styles.imagePickerText}>📸 Seleccionar foto</Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity style={styles.button} onPress={handleSubmit}>
        <Text style={styles.buttonText}>Publicar Mascota</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: "#fff",
    flexGrow: 1,
    alignItems: "center",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
    color: "#ff7b54",
    marginTop: 30,
  },
  input: {
    width: "100%",
    padding: 12,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 12,
    marginBottom: 14,
    backgroundColor: "#fff",
  },
  pickerContainer: {
    width: "100%",
    marginBottom: 14,
  },
  label: {
    fontSize: 14,
    marginBottom: 6,
    fontWeight: "600",
    color: "#444",
  },
  picker: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    backgroundColor: "#fff",
  },
  imagePicker: {
    width: "100%",
    height: 180,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 12,
    marginBottom: 14,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fafafa",
  },
  imagePickerText: {
    color: "#888",
  },
  preview: {
    width: "100%",
    height: "100%",
    borderRadius: 12,
  },
  button: {
    backgroundColor: "#ff7b54",
    paddingVertical: 14,
    borderRadius: 14,
    width: "100%",
    alignItems: "center",
    marginTop: 6,
    shadowColor: "#000",
    shadowOpacity: 0.25,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
  },
  buttonText: {
    color: "white",
    fontWeight: "bold",
    fontSize: 16,
  },
});
