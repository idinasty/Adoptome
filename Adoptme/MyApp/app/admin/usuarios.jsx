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
  ScrollView,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Modal from "react-native-modal";
import { Picker } from "@react-native-picker/picker";
import { api } from "../../services/api";

export default function Usuarios() {
  const [usuarios, setUsuarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedUser, setSelectedUser] = useState(null);
  
  
  const [isRoleModalVisible, setIsRoleModalVisible] = useState(false);
  const [isCreateModalVisible, setIsCreateModalVisible] = useState(false);
  const [isEditModalVisible, setIsEditModalVisible] = useState(false);

  
  const [newEmail, setNewEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newDisplayName, setNewDisplayName] = useState("");
  const [newRolId, setNewRolId] = useState(2);

  
  const [editEmail, setEditEmail] = useState("");
  const [editPassword, setEditPassword] = useState("");
  const [editDisplayName, setEditDisplayName] = useState("");

  useEffect(() => {
    cargarUsuarios();
  }, []);

  const cargarUsuarios = async () => {
    try {
      setLoading(true);
      const token = await AsyncStorage.getItem("token");
      
      const { data } = await api.get("/auth/usuarios", {
        headers: { Authorization: `Bearer ${token}` },
      });

      setUsuarios(data);
    } catch (error) {
      console.error("Error cargando usuarios:", error);
      Alert.alert("Error", "No se pudieron cargar los usuarios");
    } finally {
      setLoading(false);
    }
  };

  const crearUsuario = async () => {
    if (!newEmail || !newPassword || !newDisplayName) {
      Alert.alert("Error", "Complete todos los campos");
      return;
    }

    if (newPassword.length < 6) {
      Alert.alert("Error", "La contraseña debe tener al menos 6 caracteres");
      return;
    }

    try {
      const token = await AsyncStorage.getItem("token");
      
      await api.post(
        "/auth/usuarios/crear",
        {
          email: newEmail,
          password: newPassword,
          displayName: newDisplayName,
          rol_id: newRolId,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      Alert.alert("Éxito", "Usuario creado correctamente");
      setIsCreateModalVisible(false);
      setNewEmail("");
      setNewPassword("");
      setNewDisplayName("");
      setNewRolId(2);
      cargarUsuarios();
    } catch (error) {
      console.error("Error creando usuario:", error);
      const errorMsg = error.response?.data?.error || "No se pudo crear el usuario";
      Alert.alert("Error", errorMsg);
    }
  };

  const abrirModalEdicion = (user) => {
    setSelectedUser(user);
    setEditEmail(user.email);
    setEditDisplayName(user.display_name || "");
    setEditPassword("");
    setIsEditModalVisible(true);
  };

  const editarUsuario = async () => {
    if (!editEmail || !editDisplayName) {
      Alert.alert("Error", "Complete email y nombre");
      return;
    }

    if (editPassword && editPassword.length < 6) {
      Alert.alert("Error", "La contraseña debe tener al menos 6 caracteres");
      return;
    }

    try {
      const token = await AsyncStorage.getItem("token");
      
      const dataToUpdate = {
        email: editEmail,
        displayName: editDisplayName,
      };

      
      if (editPassword) {
        dataToUpdate.password = editPassword;
      }

      await api.put(
        `/auth/usuarios/${selectedUser.id}/editar`,
        dataToUpdate,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      Alert.alert("Éxito", "Usuario actualizado correctamente");
      setIsEditModalVisible(false);
      cargarUsuarios();
    } catch (error) {
      console.error("Error editando usuario:", error);
      const errorMsg = error.response?.data?.error || "No se pudo actualizar el usuario";
      Alert.alert("Error", errorMsg);
    }
  };

  const cambiarRol = async (userId, nuevoRolId) => {
    try {
      const token = await AsyncStorage.getItem("token");
      
      await api.put(
        `/auth/usuarios/${userId}/rol`,
        { rol_id: nuevoRolId },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      Alert.alert("Éxito", "Rol actualizado correctamente");
      setIsRoleModalVisible(false);
      cargarUsuarios();
    } catch (error) {
      console.error("Error cambiando rol:", error);
      Alert.alert("Error", "No se pudo cambiar el rol");
    }
  };

  const eliminarUsuario = async (userId, userName) => {
    Alert.alert(
      "Confirmar eliminación",
      `¿Estás seguro de eliminar a ${userName}?`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Eliminar",
          style: "destructive",
          onPress: async () => {
            try {
              const token = await AsyncStorage.getItem("token");
              
              await api.delete(`/auth/usuarios/${userId}`, {
                headers: { Authorization: `Bearer ${token}` },
              });

              Alert.alert("Éxito", "Usuario eliminado correctamente");
              cargarUsuarios();
            } catch (error) {
              console.error("Error eliminando usuario:", error);
              Alert.alert("Error", "No se pudo eliminar el usuario");
            }
          },
        },
      ]
    );
  };

  const filteredUsuarios = usuarios.filter(
    (u) =>
      u.display_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const renderUsuario = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.userInfo}>
        <View style={styles.avatarContainer}>
          <MaterialCommunityIcons
            name={item.rol_id === 1 ? "shield-crown" : "account"}
            size={32}
            color={item.rol_id === 1 ? "#ff7b54" : "#666"}
          />
        </View>
        <View style={styles.textContainer}>
          <Text style={styles.userName}>
            {item.display_name || "Sin nombre"}
          </Text>
          <Text style={styles.userEmail}>{item.email}</Text>
          <Text
            style={[
              styles.userRole,
              item.rol_id === 1 ? styles.adminBadge : styles.userBadge,
            ]}
          >
            {item.rol_id === 1 ? "👑 Administrador" : "👤 Usuario"}
          </Text>
          {item.departamento && item.ciudad && (
            <Text style={styles.ubicacion}>
              📍 {item.departamento}, {item.ciudad}
            </Text>
          )}
        </View>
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
          onPress={() => {
            setSelectedUser(item);
            setIsRoleModalVisible(true);
          }}
        >
          <MaterialCommunityIcons name="shield-account" size={24} color="#2196f3" />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => eliminarUsuario(item.id, item.display_name || item.email)}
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
        <Text style={styles.loadingText}>Cargando usuarios...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Botón crear usuario */}
      <TouchableOpacity
        style={styles.createButton}
        onPress={() => setIsCreateModalVisible(true)}
      >
        <MaterialCommunityIcons name="account-plus" size={24} color="#fff" />
        <Text style={styles.createButtonText}>Crear Usuario</Text>
      </TouchableOpacity>

      {/* Buscador */}
      <View style={styles.searchContainer}>
        <MaterialCommunityIcons name="magnify" size={24} color="#999" />
        <TextInput
          style={styles.searchInput}
          placeholder="Buscar por nombre o email"
          placeholderTextColor="#999"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      <Text style={styles.subtitle}>
        {filteredUsuarios.length} {filteredUsuarios.length === 1 ? "usuario" : "usuarios"}
      </Text>

      <FlatList
        data={filteredUsuarios}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderUsuario}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <MaterialCommunityIcons name="account-off" size={80} color="#ccc" />
            <Text style={styles.emptyText}>No se encontraron usuarios</Text>
          </View>
        }
      />

      {/* Modal para CREAR usuario */}
      <Modal
        isVisible={isCreateModalVisible}
        onBackdropPress={() => setIsCreateModalVisible(false)}
        onBackButtonPress={() => setIsCreateModalVisible(false)}
        animationIn="slideInUp"
        animationOut="slideOutDown"
      >
        <ScrollView>
          <View style={styles.modalContainer}>
            <MaterialCommunityIcons name="account-plus" size={48} color="#ff7b54" />
            <Text style={styles.modalTitle}>Crear Usuario</Text>

            <TextInput
              style={styles.input}
              placeholder="Nombre completo"
              placeholderTextColor="#999"
              value={newDisplayName}
              onChangeText={setNewDisplayName}
            />

            <TextInput
              style={styles.input}
              placeholder="Correo electrónico"
              placeholderTextColor="#999"
              keyboardType="email-address"
              autoCapitalize="none"
              value={newEmail}
              onChangeText={setNewEmail}
            />

            <TextInput
              style={styles.input}
              placeholder="Contraseña (mínimo 6 caracteres)"
              placeholderTextColor="#999"
              secureTextEntry
              value={newPassword}
              onChangeText={setNewPassword}
            />

            <View style={styles.pickerContainer}>
              <Text style={styles.pickerLabel}>Rol:</Text>
              <Picker
                selectedValue={newRolId}
                onValueChange={(v) => setNewRolId(v)}
                style={styles.picker}
              >
                <Picker.Item label="👤 Usuario Normal" value={2} />
                <Picker.Item label="👑 Administrador" value={1} />
              </Picker>
            </View>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => {
                  setIsCreateModalVisible(false);
                  setNewEmail("");
                  setNewPassword("");
                  setNewDisplayName("");
                  setNewRolId(2);
                }}
              >
                <Text style={styles.buttonTextWhite}>Cancelar</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.modalButton, styles.confirmButton]}
                onPress={crearUsuario}
              >
                <Text style={styles.buttonTextWhite}>Crear</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </Modal>

      {/* Modal para EDITAR usuario */}
      <Modal
        isVisible={isEditModalVisible}
        onBackdropPress={() => setIsEditModalVisible(false)}
        onBackButtonPress={() => setIsEditModalVisible(false)}
        animationIn="slideInUp"
        animationOut="slideOutDown"
      >
        <ScrollView>
          <View style={styles.modalContainer}>
            <MaterialCommunityIcons name="account-edit" size={48} color="#ff7b54" />
            <Text style={styles.modalTitle}>Editar Usuario</Text>
            <Text style={styles.modalSubtitle}>
              {selectedUser?.display_name || selectedUser?.email}
            </Text>

            <TextInput
              style={styles.input}
              placeholder="Nombre completo"
              placeholderTextColor="#999"
              value={editDisplayName}
              onChangeText={setEditDisplayName}
            />

            <TextInput
              style={styles.input}
              placeholder="Correo electrónico"
              placeholderTextColor="#999"
              keyboardType="email-address"
              autoCapitalize="none"
              value={editEmail}
              onChangeText={setEditEmail}
            />

            <TextInput
              style={styles.input}
              placeholder="Nueva contraseña (dejar vacío para no cambiar)"
              placeholderTextColor="#999"
              secureTextEntry
              value={editPassword}
              onChangeText={setEditPassword}
            />

            <Text style={styles.hint}>
              💡 Dejar contraseña vacía si no deseas cambiarla
            </Text>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setIsEditModalVisible(false)}
              >
                <Text style={styles.buttonTextWhite}>Cancelar</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.modalButton, styles.confirmButton]}
                onPress={editarUsuario}
              >
                <Text style={styles.buttonTextWhite}>Guardar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </Modal>

      {/* Modal para CAMBIAR ROL */}
      <Modal
        isVisible={isRoleModalVisible}
        onBackdropPress={() => setIsRoleModalVisible(false)}
        onBackButtonPress={() => setIsRoleModalVisible(false)}
        animationIn="slideInUp"
        animationOut="slideOutDown"
      >
        <View style={styles.modalContainer}>
          <Text style={styles.modalTitle}>Cambiar Rol</Text>
          <Text style={styles.modalSubtitle}>
            {selectedUser?.display_name || selectedUser?.email}
          </Text>

          <TouchableOpacity
            style={[styles.roleOption, selectedUser?.rol_id === 1 && styles.roleSelected]}
            onPress={() => cambiarRol(selectedUser?.id, 1)}
          >
            <MaterialCommunityIcons name="shield-crown" size={28} color="#ff7b54" />
            <Text style={styles.roleText}>Administrador</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.roleOption, selectedUser?.rol_id === 2 && styles.roleSelected]}
            onPress={() => cambiarRol(selectedUser?.id, 2)}
          >
            <MaterialCommunityIcons name="account" size={28} color="#666" />
            <Text style={styles.roleText}>Usuario Normal</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.cancelButton}
            onPress={() => setIsRoleModalVisible(false)}
          >
            <Text style={styles.cancelButtonText}>Cancelar</Text>
          </TouchableOpacity>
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
  createButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#ff7b54",
    padding: 14,
    borderRadius: 12,
    marginBottom: 16,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  createButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
    marginLeft: 8,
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
    padding: 16,
    marginBottom: 12,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  userInfo: {
    flex: 1,
    flexDirection: "row",
  },
  avatarContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "#fff5f2",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  textContainer: {
    flex: 1,
  },
  userName: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
  },
  userEmail: {
    fontSize: 14,
    color: "#666",
    marginTop: 2,
  },
  userRole: {
    fontSize: 12,
    fontWeight: "600",
    marginTop: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    alignSelf: "flex-start",
  },
  adminBadge: {
    backgroundColor: "#fff5f2",
    color: "#ff7b54",
  },
  userBadge: {
    backgroundColor: "#f0f0f0",
    color: "#666",
  },
  ubicacion: {
    fontSize: 12,
    color: "#999",
    marginTop: 4,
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
    alignItems: "center",
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#ff7b54",
    textAlign: "center",
    marginTop: 12,
    marginBottom: 8,
  },
  modalSubtitle: {
    fontSize: 14,
    color: "#666",
    textAlign: "center",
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
  pickerContainer: {
    width: "100%",
    marginBottom: 15,
  },
  pickerLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#444",
    marginBottom: 8,
  },
  picker: {
    backgroundColor: "#f5f5f5",
    borderRadius: 12,
  },
  hint: {
    fontSize: 12,
    color: "#999",
    fontStyle: "italic",
    marginBottom: 15,
    textAlign: "center",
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
    padding: 14,
    borderRadius: 12,
    marginTop: 10,
    width: "100%",
  },
  confirmButton: {
    backgroundColor: "#ff7b54",
  },
  buttonTextWhite: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },
  cancelButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
    textAlign: "center",
  },
  roleOption: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 12,
    backgroundColor: "#f5f5f5",
    marginBottom: 12,
    width: "100%",
  },
  roleSelected: {
    backgroundColor: "#fff5f2",
    borderWidth: 2,
    borderColor: "#ff7b54",
  },
  roleText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    marginLeft: 12,
  },
});