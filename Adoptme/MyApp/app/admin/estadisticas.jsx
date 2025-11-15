import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
  Dimensions,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { api } from "../../services/api";

const { width } = Dimensions.get("window");

export default function Estadisticas() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);

  useEffect(() => {
    cargarEstadisticas();
  }, []);

  const cargarEstadisticas = async () => {
    try {
      setLoading(true);
      const token = await AsyncStorage.getItem("token");

      
      const { data: kpis } = await api.get("/dashboard/kpis", {
        headers: { Authorization: `Bearer ${token}` },
      });

      
      const { data: usuarios } = await api.get("/auth/usuarios", {
        headers: { Authorization: `Bearer ${token}` },
      });

      setStats({
        totalPublicaciones: kpis.totalPublicaciones,
        totalAdoptadas: kpis.totalAdoptadas,
        totalDisponibles: kpis.totalPublicaciones - kpis.totalAdoptadas,
        totalUsuarios: usuarios.length,
        porTipo: kpis.porTipo,
        porGenero: kpis.porGenero,
      });
    } catch (error) {
      console.error("Error cargando estadísticas:", error);
      Alert.alert("Error", "No se pudieron cargar las estadísticas");
    } finally {
      setLoading(false);
    }
  };

  
  const calcularPorcentaje = (valor, total) => {
    return total > 0 ? ((valor / total) * 100).toFixed(1) : 0;
  };

  if (loading) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <ActivityIndicator size="large" color="#ff7b54" />
        <Text style={styles.loadingText}>Cargando estadísticas...</Text>
      </View>
    );
  }

  const totalMascotas = stats.totalPublicaciones;
  const perros = stats.porTipo?.find((t) => t.tipo === "perro")?.total || 0;
  const gatos = stats.porTipo?.find((t) => t.tipo === "gato")?.total || 0;
  const otros = stats.porTipo?.find((t) => t.tipo === "otro")?.total || 0;

  const machos = stats.porGenero?.find((g) => g.genero === "macho")?.total || 0;
  const hembras = stats.porGenero?.find((g) => g.genero === "hembra")?.total || 0;

  return (
    <ScrollView style={styles.container}>
      {/* Resumen General */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>📊 Resumen General</Text>
        <View style={styles.statsGrid}>
          <View style={[styles.statCard, styles.orangeCard]}>
            <MaterialCommunityIcons name="paw" size={32} color="#fff" />
            <Text style={styles.statNumber}>{stats.totalPublicaciones}</Text>
            <Text style={styles.statLabel}>Total Publicaciones</Text>
          </View>

          <View style={[styles.statCard, styles.greenCard]}>
            <MaterialCommunityIcons name="heart" size={32} color="#fff" />
            <Text style={styles.statNumber}>{stats.totalAdoptadas}</Text>
            <Text style={styles.statLabel}>Adoptadas</Text>
          </View>

          <View style={[styles.statCard, styles.blueCard]}>
            <MaterialCommunityIcons name="clock-outline" size={32} color="#fff" />
            <Text style={styles.statNumber}>{stats.totalDisponibles}</Text>
            <Text style={styles.statLabel}>Disponibles</Text>
          </View>

          <View style={[styles.statCard, styles.purpleCard]}>
            <MaterialCommunityIcons name="account-group" size={32} color="#fff" />
            <Text style={styles.statNumber}>{stats.totalUsuarios}</Text>
            <Text style={styles.statLabel}>Usuarios</Text>
          </View>
        </View>
      </View>

      {/* Gráfico de Barras - Por Tipo */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>📊 Publicaciones por Tipo</Text>
        <View style={styles.chartContainer}>
          <View style={styles.barChart}>
            <View style={styles.barRow}>
              <View style={styles.barLabelContainer}>
                <MaterialCommunityIcons name="dog" size={24} color="#ff7b54" />
                <Text style={styles.barLabel}>Perros</Text>
              </View>
              <View style={styles.barContainer}>
                <View
                  style={[
                    styles.bar,
                    styles.orangeBar,
                    {
                      width: `${calcularPorcentaje(perros, totalMascotas)}%`,
                    },
                  ]}
                />
                <Text style={styles.barValue}>{perros}</Text>
              </View>
            </View>

            <View style={styles.barRow}>
              <View style={styles.barLabelContainer}>
                <MaterialCommunityIcons name="cat" size={24} color="#2196f3" />
                <Text style={styles.barLabel}>Gatos</Text>
              </View>
              <View style={styles.barContainer}>
                <View
                  style={[
                    styles.bar,
                    styles.blueBar,
                    {
                      width: `${calcularPorcentaje(gatos, totalMascotas)}%`,
                    },
                  ]}
                />
                <Text style={styles.barValue}>{gatos}</Text>
              </View>
            </View>

            <View style={styles.barRow}>
              <View style={styles.barLabelContainer}>
                <MaterialCommunityIcons name="turtle" size={24} color="#9c27b0" />
                <Text style={styles.barLabel}>Otros</Text>
              </View>
              <View style={styles.barContainer}>
                <View
                  style={[
                    styles.bar,
                    styles.purpleBar,
                    {
                      width: `${calcularPorcentaje(otros, totalMascotas)}%`,
                    },
                  ]}
                />
                <Text style={styles.barValue}>{otros}</Text>
              </View>
            </View>
          </View>
        </View>
      </View>

      {/* Gráfico de Pastel - Estado de Adopción */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>🥧 Estado de Adopción</Text>
        <View style={styles.pieChartContainer}>
          <View style={styles.pieChart}>
            <View style={styles.pieSlice}>
              <View style={[styles.pieColor, styles.greenPie]} />
              <Text style={styles.pieLabel}>
                Adoptadas ({calcularPorcentaje(stats.totalAdoptadas, totalMascotas)}%)
              </Text>
              <Text style={styles.pieValue}>{stats.totalAdoptadas}</Text>
            </View>

            <View style={styles.pieSlice}>
              <View style={[styles.pieColor, styles.orangePie]} />
              <Text style={styles.pieLabel}>
                Disponibles ({calcularPorcentaje(stats.totalDisponibles, totalMascotas)}%)
              </Text>
              <Text style={styles.pieValue}>{stats.totalDisponibles}</Text>
            </View>
          </View>
        </View>
      </View>

      {/* Gráfico de Barras - Por Género */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>📊 Distribución por Género</Text>
        <View style={styles.chartContainer}>
          <View style={styles.barChart}>
            <View style={styles.barRow}>
              <View style={styles.barLabelContainer}>
                <MaterialCommunityIcons name="gender-male" size={24} color="#2196f3" />
                <Text style={styles.barLabel}>Machos</Text>
              </View>
              <View style={styles.barContainer}>
                <View
                  style={[
                    styles.bar,
                    styles.blueBar,
                    {
                      width: `${calcularPorcentaje(machos, totalMascotas)}%`,
                    },
                  ]}
                />
                <Text style={styles.barValue}>{machos}</Text>
              </View>
            </View>

            <View style={styles.barRow}>
              <View style={styles.barLabelContainer}>
                <MaterialCommunityIcons name="gender-female" size={24} color="#e91e63" />
                <Text style={styles.barLabel}>Hembras</Text>
              </View>
              <View style={styles.barContainer}>
                <View
                  style={[
                    styles.bar,
                    styles.pinkBar,
                    {
                      width: `${calcularPorcentaje(hembras, totalMascotas)}%`,
                    },
                  ]}
                />
                <Text style={styles.barValue}>{hembras}</Text>
              </View>
            </View>
          </View>
        </View>
      </View>

      {/* Gráfico de Pastel - Distribución de Usuarios */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>🥧 Proporción Usuarios/Publicaciones</Text>
        <View style={styles.pieChartContainer}>
          <View style={styles.pieChart}>
            <View style={styles.pieSlice}>
              <View style={[styles.pieColor, styles.purplePie]} />
              <Text style={styles.pieLabel}>Usuarios Totales</Text>
              <Text style={styles.pieValue}>{stats.totalUsuarios}</Text>
            </View>

            <View style={styles.pieSlice}>
              <View style={[styles.pieColor, styles.orangePie]} />
              <Text style={styles.pieLabel}>Publicaciones por Usuario</Text>
              <Text style={styles.pieValue}>
                {(totalMascotas / stats.totalUsuarios).toFixed(1)}
              </Text>
            </View>
          </View>
        </View>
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
  section: {
    padding: 16,
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 16,
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  statCard: {
    width: "48%",
    padding: 20,
    borderRadius: 16,
    alignItems: "center",
    marginBottom: 12,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
  },
  orangeCard: {
    backgroundColor: "#ff7b54",
  },
  greenCard: {
    backgroundColor: "#4caf50",
  },
  blueCard: {
    backgroundColor: "#2196f3",
  },
  purpleCard: {
    backgroundColor: "#9c27b0",
  },
  statNumber: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#fff",
    marginTop: 8,
  },
  statLabel: {
    fontSize: 12,
    color: "#fff",
    marginTop: 4,
    textAlign: "center",
  },
  chartContainer: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  barChart: {
    gap: 16,
  },
  barRow: {
    marginBottom: 12,
  },
  barLabelContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  barLabel: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    marginLeft: 8,
  },
  barContainer: {
    flexDirection: "row",
    alignItems: "center",
    height: 32,
  },
  bar: {
    height: "100%",
    borderRadius: 8,
    minWidth: 40,
  },
  orangeBar: {
    backgroundColor: "#ff7b54",
  },
  blueBar: {
    backgroundColor: "#2196f3",
  },
  purpleBar: {
    backgroundColor: "#9c27b0",
  },
  pinkBar: {
    backgroundColor: "#e91e63",
  },
  barValue: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
    marginLeft: 10,
  },
  pieChartContainer: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  pieChart: {
    gap: 16,
  },
  pieSlice: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  pieColor: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 16,
  },
  greenPie: {
    backgroundColor: "#4caf50",
  },
  orangePie: {
    backgroundColor: "#ff7b54",
  },
  purplePie: {
    backgroundColor: "#9c27b0",
  },
  pieLabel: {
    flex: 1,
    fontSize: 14,
    color: "#666",
  },
  pieValue: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
  },
});
