import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ImageBackground,
  Image,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
} from "react-native-reanimated";
import { useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { api, setAuthToken } from "../services/api"; 

export default function Login() {
  const router = useRouter();
  const [isFlipped, setIsFlipped] = useState(false);
  const rotate = useSharedValue(0);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [welcomeName, setWelcomeName] = useState("");
  const opacity = useSharedValue(0);

  useEffect(() => {
    if (welcomeName) {
      opacity.value = withTiming(1, { duration: 600 });
    }
  }, [welcomeName]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: withTiming(opacity.value ? 0 : -20) }],
  }));

  const flipCard = () => {
    const to = isFlipped ? 0 : 180;
    rotate.value = withTiming(to, { duration: 600 });
    setIsFlipped(!isFlipped);
    setName("");
    setEmail("");
    setPassword("");
  };

  // REGISTRO - llama a /auth/register
  const handleRegister = async () => {
    if (!name || !email || !password) {
      Alert.alert("Error", "Por favor complete todos los campos");
      return;
    }
    try {
      await api.post("/auth/register", {
        email,
        password,
        displayName: name,
      });
      Alert.alert("Registro exitoso", "Ahora puede iniciar sesión");
      flipCard();
    } catch (error) {
      const msg =
        error?.response?.data?.error ||
        "No se pudo registrar. Intente nuevamente.";
      Alert.alert("Error", msg);
    }
  };

  // LOGIN - llama a /auth/login
  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert("Error", "Ingrese correo y contraseña");
      return;
    }
    try {
      const { data } = await api.post("/auth/login", { email, password });
      await AsyncStorage.setItem("token", data.token); 
      setAuthToken(data.token); 

      const nombre =
        data?.user?.displayName ||
        data?.user?.display_name ||
        data?.user?.email ||
        "";

      setWelcomeName(nombre);

      setTimeout(() => {
        
        if (data.user.rol_id === 1) {
          router.replace("/admin/dashboard"); 
        } else {
          router.replace("/tabs/home"); 
        }
      }, 1500);
    } catch (error) {
      const msg =
        error?.response?.data?.error || "Usuario o contraseña incorrectos";
      Alert.alert("Error", msg);
    }
  };

  const frontStyle = useAnimatedStyle(() => ({
    transform: [{ perspective: 1000 }, { rotateY: `${rotate.value}deg` }],
    backfaceVisibility: "hidden",
  }));

  const backStyle = useAnimatedStyle(() => ({
    transform: [{ perspective: 1000 }, { rotateY: `${rotate.value + 180}deg` }],
    backfaceVisibility: "hidden",
  }));

  return (
    <ImageBackground
      source={require("../imagenes/fondologin.jpeg")}
      style={styles.bg}
    >
      <View style={styles.cardContainer}>
        {/* --- LOGIN --- */}
        <Animated.View
          style={[styles.card, frontStyle]}
          pointerEvents={isFlipped ? "none" : "auto"}
        >
          <View style={styles.header}>
            <Image
              source={require("../imagenes/adoptmelogo.png")}
              style={styles.logo}
              resizeMode="contain"
            />
          </View>

          {welcomeName ? (
            <Animated.View style={[styles.welcomeBox, animatedStyle]}>
              <Ionicons name="hand-left-outline" size={26} color="#ff7b54" />
              <View>
                <Text style={styles.welcomeTitle}>¡Bienvenido!</Text>
                <Text style={styles.welcomeSubtitle}>
                  Hola, {welcomeName} 👋
                </Text>
              </View>
            </Animated.View>
          ) : null}

          <Text style={styles.title}>Iniciar Sesión</Text>

          <TextInput
            placeholder="Correo"
            placeholderTextColor="#999"
            style={styles.input}
            value={email}
            onChangeText={setEmail}
          />
          <TextInput
            placeholder="Contraseña"
            placeholderTextColor="#999"
            secureTextEntry
            style={styles.input}
            value={password}
            onChangeText={setPassword}
          />

          <TouchableOpacity style={styles.button} onPress={handleLogin}>
            <Text style={styles.buttonText}>Entrar</Text>
          </TouchableOpacity>

          <View style={styles.socials}>
            <Ionicons name="logo-google" size={32} color="#EA4335" />
            <Ionicons name="logo-apple" size={32} color="#000" />
          </View>

          <TouchableOpacity onPress={flipCard}>
            <Text style={styles.link}>
              ¿No tienes cuenta?{" "}
              <Text style={styles.linkBold}>Regístrate</Text>
            </Text>
          </TouchableOpacity>
        </Animated.View>

        {/* --- REGISTRO --- */}
        <Animated.View
          style={[styles.card, backStyle]}
          pointerEvents={isFlipped ? "auto" : "none"}
        >
          <Text style={styles.title}>Registro</Text>

          <TextInput
            placeholder="Nombre"
            placeholderTextColor="#999"
            style={styles.input}
            value={name}
            onChangeText={setName}
          />
          <TextInput
            placeholder="Correo"
            placeholderTextColor="#999"
            style={styles.input}
            value={email}
            onChangeText={setEmail}
          />
          <TextInput
            placeholder="Contraseña"
            placeholderTextColor="#999"
            secureTextEntry
            style={styles.input}
            value={password}
            onChangeText={setPassword}
          />

          <TouchableOpacity style={styles.button} onPress={handleRegister}>
            <Text style={styles.buttonText}>Registrarse</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={flipCard}>
            <Text style={styles.link}>
              ⬅ Volver a{" "}
              <Text style={styles.linkBold}>Iniciar Sesión</Text>
            </Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </ImageBackground>
  );
}

const CARD_WIDTH = 320;
const CARD_HEIGHT = 440;

const styles = StyleSheet.create({
  bg: {
    flex: 1,
    resizeMode: "cover",
    alignItems: "center",
    justifyContent: "center",
  },
  header: {
    alignItems: "center",
    marginBottom: 20,
  },
  cardContainer: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    position: "relative",
  },
  card: {
    position: "absolute",
    width: "100%",
    height: "100%",
    padding: 22,
    backgroundColor: "rgba(255,255,255,0.95)",
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    elevation: 6,
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 6,
  },
  title: {
    fontSize: 22,
    marginBottom: 20,
    fontWeight: "bold",
    color: "#ff7b54",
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
  socials: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    columnGap: 20,
    marginVertical: 16,
  },
  link: {
    color: "#666",
    marginTop: 8,
    fontSize: 14,
  },
  linkBold: {
    color: "#ff7b54",
    fontWeight: "bold",
  },
  logo: {
    width: 180,
    height: 80,
  },
  welcomeBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff5f2",
    borderRadius: 16,
    padding: 12,
    marginBottom: 14,
    elevation: 3,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
  },
  welcomeTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#ff7b54",
    marginLeft: 8,
  },
  welcomeSubtitle: {
    fontSize: 15,
    color: "#444",
    marginLeft: 8,
  },
});