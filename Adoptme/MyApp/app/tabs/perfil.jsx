import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Switch,
  TextInput,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Modal from "react-native-modal";
import * as ImagePicker from "expo-image-picker";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Avatar } from "react-native-paper";
import { api } from "../../services/api";

export default function Perfil() {
  const [user, setUser] = useState(null);
  const [avatar, setAvatar] = useState(null);
  const [notificaciones, setNotificaciones] = useState(false);
  const [departamento, setDepartamento] = useState("");
  const [ciudad, setCiudad] = useState("");

  const [isCorreoModal, setIsCorreoModal] = useState(false);
  const [isUbicacionModal, setIsUbicacionModal] = useState(false);
  const [isPasswordModal, setIsPasswordModal] = useState(false);

  const [alert, setAlert] = useState({ visible: false, type: "", message: "" });

  const [currentPassword, setCurrentPassword] = useState("");
  const [newEmail, setNewEmail] = useState("");

  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [selected, setSelected] = useState("publicaciones");

  const router = useRouter();

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const token = await AsyncStorage.getItem("token");
      if (!token) return;

      const { data } = await api.get("/auth/me", {
        headers: { Authorization: `Bearer ${token}` },
      });

      setUser(data);

      if (data.ubicacion) {
        setDepartamento(data.ubicacion.departamento);
        setCiudad(data.ubicacion.ciudad);
      }
      if (data.avatar) setAvatar(data.avatar);
      if (data.notificaciones !== undefined) setNotificaciones(data.notificaciones);
    } catch (e) {
      console.error("Error loading user:", e);
      showAlert("error", "No se pudieron cargar los datos");
    }
  };

  const showAlert = (type, message) => {
    setAlert({ visible: true, type, message });
    setTimeout(() => setAlert({ visible: false, type: "", message: "" }), 2500);
  };

  const handlePickAvatar = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });

    if (!result.canceled) {
      const newAvatar = result.assets[0].uri;
      setAvatar(newAvatar);
      try {
        const token = await AsyncStorage.getItem("token");
        await api.put("/auth/me/avatar", 
          { avatar: newAvatar },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        showAlert("success", "Avatar actualizado 🖼️");
      } catch (e) {
        console.error("Error updating avatar:", e);
        showAlert("error", "No se pudo actualizar el avatar");
      }
    }
  };

  const toggleNotificaciones = async () => {
    const newState = !notificaciones;
    setNotificaciones(newState);
    try {
      const token = await AsyncStorage.getItem("token");
      await api.put("/auth/me/notificaciones", 
        { notificaciones: newState },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      showAlert("success", "Preferencias actualizadas 🔔");
    } catch (e) {
      console.error("Error updating notifications:", e);
      showAlert("error", "No se pudo actualizar las notificaciones");
      setNotificaciones(!newState); 
    }
  };

  const handleChangeCorreo = async () => {
    if (!currentPassword || !newEmail) {
      return showAlert("error", "Complete todos los campos");
    }

    try {
      const token = await AsyncStorage.getItem("token");
      await api.put("/auth/me/email", 
        { 
          currentPassword,
          newEmail 
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      setNewEmail("");
      setCurrentPassword("");
      setIsCorreoModal(false);
      showAlert("success", "Correo actualizado correctamente ✅");
      
      
      await loadUser();
    } catch (e) {
      console.error("Error changing email:", e);
      const errorMsg = e.response?.data?.error || "No se pudo cambiar el correo";
      showAlert("error", errorMsg);
    }
  };

  const handleChangeUbicacion = async () => {
    if (!departamento || !ciudad) {
      return showAlert("error", "Ingrese departamento y ciudad");
    }

    try {
      const token = await AsyncStorage.getItem("token");
      await api.put("/auth/me/ubicacion", 
        { departamento, ciudad },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      setIsUbicacionModal(false);
      showAlert("success", "Ubicación actualizada 📍");
      
      
      await loadUser();
    } catch (e) {
      console.error("Error updating location:", e);
      showAlert("error", "No se pudo guardar la ubicación");
    }
  };

  const handleChangePassword = async () => {
    if (!oldPassword || !newPassword || !confirmPassword) {
      return showAlert("error", "Complete todos los campos");
    }
    
    if (newPassword !== confirmPassword) {
      return showAlert("error", "Las contraseñas no coinciden");
    }

    if (newPassword.length < 6) {
      return showAlert("error", "La contraseña debe tener al menos 6 caracteres");
    }

    try {
      const token = await AsyncStorage.getItem("token");
      await api.put("/auth/me/password", 
        { 
          oldPassword,
          newPassword 
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      setOldPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setIsPasswordModal(false);
      showAlert("success", "Contraseña actualizada 🔒");
    } catch (e) {
      console.error("Error changing password:", e);
      const errorMsg = e.response?.data?.error || "No se pudo actualizar la contraseña";
      showAlert("error", errorMsg);
    }
  };

  const handleNavigatePublicaciones = () => {
    setSelected("publicaciones");
    router.push("/tabs/adopciones/misPublicaciones");
  };

  const handleNavigateAdopciones = () => {
    setSelected("adopciones");
    router.push("/tabs/adopciones/misAdopciones");
  };

  if (!user) {
    return (
      <View style={styles.container}>
        <Text style={styles.loading}>Cargando perfil...</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.card}>
        <TouchableOpacity onPress={handlePickAvatar}>
          {avatar ? (
            <Avatar.Image size={90} source={{ uri: avatar }} />
          ) : (
            <Avatar.Icon size={90} icon="account" />
          )}
        </TouchableOpacity>
        <Text style={styles.name}>{user.display_name || "Usuario"}</Text>
        <Text style={styles.email}>{user.email}</Text>
        {user.ubicacion ? (
          <Text style={styles.ubicacion}>
            📍 {user.ubicacion.departamento}, {user.ubicacion.ciudad}
          </Text>
        ) : (
          <Text style={styles.ubicacion}>📍 Sin ubicación</Text>
        )}
      </View>

      {/* Opciones */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Opciones</Text>
        <View style={styles.buttonGroup}>
          <TouchableOpacity
            style={styles.button}
            onPress={handleNavigatePublicaciones}
          >
            <Text style={styles.buttonText}>Mis Publicaciones</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.button}
            onPress={handleNavigateAdopciones}
          >
            <Text style={styles.buttonText}>Mis Adopciones</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Configuración */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Configuración</Text>

        <TouchableOpacity style={styles.option} onPress={() => setIsCorreoModal(true)}>
          <MaterialCommunityIcons name="email-edit" size={24} color="#555" />
          <Text style={styles.optionText}>Cambiar correo</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.option} onPress={() => setIsUbicacionModal(true)}>
          <MaterialCommunityIcons name="map-marker" size={24} color="#555" />
          <Text style={styles.optionText}>Agregar / Cambiar ubicación</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.option} onPress={() => setIsPasswordModal(true)}>
          <MaterialCommunityIcons name="lock-reset" size={24} color="#555" />
          <Text style={styles.optionText}>Actualizar contraseña</Text>
        </TouchableOpacity>

        <View style={[styles.option, { justifyContent: "space-between" }]}>
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <MaterialCommunityIcons name="bell" size={24} color="#555" />
            <Text style={styles.optionText}>Notificaciones</Text>
          </View>
          <Switch value={notificaciones} onValueChange={toggleNotificaciones} />
        </View>
      </View>

      {/* MODAL CAMBIAR CORREO */}
      <Modal
        isVisible={isCorreoModal}
        onBackdropPress={() => setIsCorreoModal(false)}
        onBackButtonPress={() => setIsCorreoModal(false)}
        animationIn="slideInUp"
        animationOut="slideOutDown"
      >
        <View style={styles.modalContainer}>
          <Text style={styles.modalTitle}>Cambiar Correo</Text>
          
          <TextInput
            style={styles.input}
            placeholder="Contraseña actual"
            placeholderTextColor="#999"
            secureTextEntry
            value={currentPassword}
            onChangeText={setCurrentPassword}
          />
          
          <TextInput
            style={styles.input}
            placeholder="Nuevo correo electrónico"
            placeholderTextColor="#999"
            keyboardType="email-address"
            autoCapitalize="none"
            value={newEmail}
            onChangeText={setNewEmail}
          />

          <View style={styles.modalButtons}>
            <TouchableOpacity
              style={[styles.modalButton, styles.cancelButton]}
              onPress={() => {
                setIsCorreoModal(false);
                setCurrentPassword("");
                setNewEmail("");
              }}
            >
              <Text style={styles.buttonTextWhite}>Cancelar</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[styles.modalButton, styles.confirmButton]}
              onPress={handleChangeCorreo}
            >
              <Text style={styles.buttonTextWhite}>Guardar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* MODAL CAMBIAR UBICACIÓN */}
      <Modal
        isVisible={isUbicacionModal}
        onBackdropPress={() => setIsUbicacionModal(false)}
        onBackButtonPress={() => setIsUbicacionModal(false)}
        animationIn="slideInUp"
        animationOut="slideOutDown"
      >
        <View style={styles.modalContainer}>
          <Text style={styles.modalTitle}>Actualizar Ubicación</Text>
          
          <TextInput
            style={styles.input}
            placeholder="Departamento"
            placeholderTextColor="#999"
            value={departamento}
            onChangeText={setDepartamento}
          />
          
          <TextInput
            style={styles.input}
            placeholder="Ciudad"
            placeholderTextColor="#999"
            value={ciudad}
            onChangeText={setCiudad}
          />

          <View style={styles.modalButtons}>
            <TouchableOpacity
              style={[styles.modalButton, styles.cancelButton]}
              onPress={() => {
                setIsUbicacionModal(false);
                if (user.ubicacion) {
                  setDepartamento(user.ubicacion.departamento);
                  setCiudad(user.ubicacion.ciudad);
                } else {
                  setDepartamento("");
                  setCiudad("");
                }
              }}
            >
              <Text style={styles.buttonTextWhite}>Cancelar</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[styles.modalButton, styles.confirmButton]}
              onPress={handleChangeUbicacion}
            >
              <Text style={styles.buttonTextWhite}>Guardar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* MODAL CAMBIAR CONTRASEÑA */}
      <Modal
        isVisible={isPasswordModal}
        onBackdropPress={() => setIsPasswordModal(false)}
        onBackButtonPress={() => setIsPasswordModal(false)}
        animationIn="slideInUp"
        animationOut="slideOutDown"
      >
        <View style={styles.modalContainer}>
          <Text style={styles.modalTitle}>Actualizar Contraseña</Text>
          
          <TextInput
            style={styles.input}
            placeholder="Contraseña actual"
            placeholderTextColor="#999"
            secureTextEntry
            value={oldPassword}
            onChangeText={setOldPassword}
          />
          
          <TextInput
            style={styles.input}
            placeholder="Nueva contraseña"
            placeholderTextColor="#999"
            secureTextEntry
            value={newPassword}
            onChangeText={setNewPassword}
          />
          
          <TextInput
            style={styles.input}
            placeholder="Confirmar nueva contraseña"
            placeholderTextColor="#999"
            secureTextEntry
            value={confirmPassword}
            onChangeText={setConfirmPassword}
          />

          <View style={styles.modalButtons}>
            <TouchableOpacity
              style={[styles.modalButton, styles.cancelButton]}
              onPress={() => {
                setIsPasswordModal(false);
                setOldPassword("");
                setNewPassword("");
                setConfirmPassword("");
              }}
            >
              <Text style={styles.buttonTextWhite}>Cancelar</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[styles.modalButton, styles.confirmButton]}
              onPress={handleChangePassword}
            >
              <Text style={styles.buttonTextWhite}>Guardar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* ALERTA */}
      <Modal
        isVisible={alert.visible}
        backdropOpacity={0.3}
        animationIn="zoomIn"
        animationOut="zoomOut"
        onBackdropPress={() => setAlert({ visible: false, type: "", message: "" })}
      >
        <View
          style={[styles.alertBox, alert.type === "success" ? styles.successBox : styles.errorBox]}
        >
          <MaterialCommunityIcons
            name={alert.type === "success" ? "check-circle" : "alert-circle"}
            size={40}
            color="#fff"
          />
          <Text style={styles.alertMsg}>{alert.message}</Text>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: "#fefefe",
    alignItems: "center",
    padding: 20,
  },
  loading: {
    fontSize: 16,
    color: "#666",
    marginTop: 50,
  },
  card: {
    width: "95%",
    alignItems: "center",
    backgroundColor: "#fff5f2",
    borderRadius: 20,
    padding: 20,
    marginVertical: 20,
    elevation: 4,
  },
  name: {
    fontSize: 24,
    fontWeight: "bold",
    marginTop: 10,
    color: "#333",
  },
  email: {
    fontSize: 16,
    color: "#555",
    marginTop: 4,
  },
  ubicacion: {
    fontSize: 14,
    marginTop: 8,
    color: "#444",
  },
  section: {
    width: "95%",
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 15,
    marginBottom: 20,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 12,
    color: "#ff7b54",
  },
  buttonGroup: {
    flexDirection: "row",
    justifyContent: "space-around",
    width: "100%",
    marginVertical: 10,
  },
  button: {
    backgroundColor: "#ff7b54",
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 10,
    margin: 5,
  },
  buttonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },
  option: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  optionText: {
    fontSize: 16,
    color: "#333",
    marginLeft: 12,
  },
  modalContainer: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 25,
    alignItems: "center",
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#ff7b54",
    marginBottom: 20,
  },
  input: {
    width: "100%",
    backgroundColor: "#f5f5f5",
    borderRadius: 12,
    padding: 15,
    fontSize: 16,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: "#ddd",
  },
  modalButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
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
  alertBox: {
    padding: 20,
    borderRadius: 16,
    alignItems: "center",
  },
  successBox: {
    backgroundColor: "#ff7b54",
  },
  errorBox: {
    backgroundColor: "#e53935",
  },
  alertMsg: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
    marginTop: 10,
    textAlign: "center",
  },
});
