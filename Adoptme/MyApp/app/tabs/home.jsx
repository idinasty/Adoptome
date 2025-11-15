import React, { useState } from "react";
import {
  ScrollView,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
  Dimensions,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import Carousel from "react-native-reanimated-carousel";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";

const { width } = Dimensions.get("window");

const mascotas = [
  {
    id: "1",
    nombre: "Max",
    edad: "2 años",
    raza: "Labrador",
    img: require("../../imagenes/perro1.jpeg"),
  },
  {
    id: "2",
    nombre: "Luna",
    edad: "1 año",
    raza: "Siames",
    img: require("../../imagenes/gato1.jpeg"),
  },
  {
    id: "3",
    nombre: "Rocky",
    edad: "3 años",
    raza: "Pastor Alemán",
    img: require("../../imagenes/perro2.jpeg"),
  },
  {
    id: "4",
    nombre: "Mia",
    edad: "8 meses",
    raza: "Persa",
    img: require("../../imagenes/gato2.jpeg"),
  },
];


const consejos = [
  "💡 Vacunar y desparasitar a tu mascota es esencial para su salud y la de tu familia.",
  "🥎 Jugar con tu mascota refuerza el vínculo y evita el estrés.",
  "🥕 Una buena alimentación garantiza energía y longevidad.",
  "🚿 Bañar y cepillar regularmente previene enfermedades de la piel.",
  "❤️ Adoptar es salvar una vida y ganar un amigo fiel.",
];

export default function Home() {
  const [index, setIndex] = useState(0);
  const router = useRouter();

  
  const [consejoIndex, setConsejoIndex] = useState(0);
  const [forward, setForward] = useState(true);

  const siguienteConsejo = () => {
    if (forward) {
      if (consejoIndex < consejos.length - 1) {
        setConsejoIndex(consejoIndex + 1);
      } else {
        setForward(false);
        setConsejoIndex(consejoIndex - 1);
      }
    } else {
      if (consejoIndex > 0) {
        setConsejoIndex(consejoIndex - 1);
      } else {
        setForward(true);
        setConsejoIndex(consejoIndex + 1);
      }
    }
  };

  const renderItem = ({ item }) => (
    <View style={styles.cardMascota}>
      <Image source={item.img} style={styles.mascotaImg} />
      <LinearGradient
        colors={["transparent", "rgba(0,0,0,0.8)"]}
        style={styles.gradient}
      >
        <Text style={styles.mascotaNombre}>{item.nombre}</Text>
        <Text style={styles.detalle}>Edad: {item.edad}</Text>
        <Text style={styles.detalle}>Raza: {item.raza}</Text>
        <TouchableOpacity style={styles.adoptarBtn}>
          <Text style={styles.adoptarTxt}>Adoptar</Text>
        </TouchableOpacity>
      </LinearGradient>
    </View>
  );

  return (
    <ScrollView contentContainerStyle={styles.scrollContainer}>
      <View style={styles.container}>
        <Text style={styles.title}>Bienvenido a AdoptMe</Text>

        
        <View style={styles.buttonRow}>
          <TouchableOpacity
            style={styles.card}
            onPress={() => router.push("/tabs/adopciones/adoptar")}
          >
            <MaterialCommunityIcons name="paw" size={38} color="#fff" />
            <Text style={styles.cardText}>Adoptar</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.card}
            onPress={() => router.push("/tabs/adopciones/adopcion")}
          >
            <MaterialCommunityIcons name="dog-service" size={38} color="#fff" />
            <Text style={styles.cardText}>Dar en adopción</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.card}
            onPress={() => router.push("/tabs/adopciones/misAdopciones")}
          >
            <MaterialCommunityIcons name="heart" size={38} color="#fff" />
            <Text style={styles.cardText}>Mis adopciones</Text>
          </TouchableOpacity>
        </View>

        
        <View style={styles.carouselContainer}>
          <Carousel
            loop
            width={width * 0.9}
            height={280}
            autoPlay
            data={mascotas}
            scrollAnimationDuration={1000}
            onSnapToItem={(i) => setIndex(i)}
            renderItem={renderItem}
            mode="parallax"
            modeConfig={{
              parallaxScrollingScale: 0.92,
              parallaxScrollingOffset: 50,
            }}
          />
        </View>

        
        <View style={styles.dots}>
          {mascotas.map((_, i) => (
            <View
              key={i}
              style={[
                styles.dot,
                { backgroundColor: i === index ? "#ff7b54" : "#ddd" },
              ]}
            />
          ))}
        </View>

       
        <View style={styles.categorias}>
          <Text style={styles.sectionTitle}>Categorías</Text>
          <View style={styles.categoriaRow}>
            <TouchableOpacity style={styles.categoriaChip}>
              <MaterialCommunityIcons name="dog" size={22} color="#ff7b54" />
              <Text style={styles.categoriaText}>Perros</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.categoriaChip}>
              <MaterialCommunityIcons name="cat" size={22} color="#ff7b54" />
              <Text style={styles.categoriaText}>Gatos</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.categoriaChip}>
              <MaterialCommunityIcons name="rabbit" size={22} color="#ff7b54" />
              <Text style={styles.categoriaText}>Otros</Text>
            </TouchableOpacity>
          </View>
        </View>

        
        <View style={styles.tips}>
          <Text style={styles.sectionTitle}>Consejo del día</Text>
          <Text style={styles.tipText}>{consejos[consejoIndex]}</Text>
          <TouchableOpacity style={styles.tipBtn} onPress={siguienteConsejo}>
            <MaterialCommunityIcons
              name={forward ? "chevron-right" : "chevron-left"}
              size={24}
              color="#fff"
            />
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollContainer: {
    flexGrow: 1,
    backgroundColor: "#fff",
    paddingBottom: 20,
  },
  container: {
    flex: 1,
    backgroundColor: "#fff",
    paddingTop: 50,
    alignItems: "center",
  },
  title: {
    fontSize: 30,
    fontWeight: "bold",
    marginBottom: 25,
    color: "#333",
  },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    width: "90%",
    marginBottom: 20,
  },
  card: {
    flex: 1,
    backgroundColor: "#ff7b54",
    marginHorizontal: 6,
    paddingVertical: 25,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
    elevation: 5,
  },
  cardText: {
    marginTop: 8,
    color: "#fff",
    fontSize: 14,
    fontWeight: "bold",
  },
  carouselContainer: {
    marginTop: 20,
    height: 300,
    justifyContent: "center",
    alignItems: "center",
  },
  cardMascota: {
    borderRadius: 20,
    overflow: "hidden",
    backgroundColor: "#fff",
    elevation: 5,
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 3 },
    shadowRadius: 4,
  },
  mascotaImg: {
    width: width * 0.9,
    height: 280,
    borderRadius: 20,
  },
  gradient: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: 15,
  },
  mascotaNombre: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#fff",
  },
  detalle: {
    color: "#f1f1f1",
    fontSize: 14,
    marginTop: 2,
  },
  adoptarBtn: {
    marginTop: 10,
    backgroundColor: "#ff7b54",
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 12,
    alignSelf: "flex-start",
  },
  adoptarTxt: {
    color: "#fff",
    fontWeight: "bold",
  },
  dots: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 12,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginHorizontal: 5,
  },
  categorias: {
    width: "90%",
    marginTop: 25,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 10,
  },
  categoriaRow: {
    flexDirection: "row",
    justifyContent: "space-around",
  },
  categoriaChip: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#ff7b54",
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: "#fff",
    elevation: 2,
  },
  categoriaText: {
    marginLeft: 6,
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
  },
  tips: {
    width: "90%",
    marginTop: 25,
    backgroundColor: "#fff5f2",
    padding: 15,
    borderRadius: 12,
    borderLeftWidth: 5,
    borderLeftColor: "#ff7b54",
    alignItems: "center",
  },
  tipText: {
    fontSize: 14,
    color: "#444",
    textAlign: "center",
    marginBottom: 10,
  },
  tipBtn: {
    backgroundColor: "#ff7b54",
    padding: 8,
    borderRadius: 30,
  },
});
