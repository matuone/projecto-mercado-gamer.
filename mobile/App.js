import { StatusBar } from "expo-status-bar";
import { StyleSheet, Text, View, Pressable, ScrollView, TextInput } from "react-native";
import { useState } from "react";
import { API_BASE_URL } from "./src/config/api";
import { registerForPushNotifications } from "./src/services/pushNotifications";

export default function App() {
  const [pushToken, setPushToken] = useState("");
  const [status, setStatus] = useState("Listo para configurar alertas.");
  const [targetUsd, setTargetUsd] = useState("30");

  async function handleRegisterPush() {
    try {
      setStatus("Pidiendo permiso de notificaciones...");
      const token = await registerForPushNotifications();
      setPushToken(token);
      setStatus("Push token listo. Copialo al crear la vigilancia en el backend.");
    } catch (error) {
      setStatus(error.message);
    }
  }

  async function handleTestSteam() {
    try {
      setStatus("Consultando Steam (USD, edición estándar)...");
      const res = await fetch(`${API_BASE_URL}/api/steam/price/1245620`);
      const json = await res.json();
      const steam = json.data;
      setStatus(
        `Steam: ${steam.priceFormatted} (${steam.status}) — ${steam.message || "OK"}`
      );
    } catch (error) {
      setStatus(`Error de red: ${error.message}. ¿Backend encendido? ¿IP correcta?`);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Mercado Gamer</Text>
      <Text style={styles.subtitle}>
        Precios en USD · edición estándar · alertas push (una vez por cambio)
      </Text>

      <Text style={styles.label}>Precio objetivo (USD)</Text>
      <TextInput
        style={styles.input}
        keyboardType="decimal-pad"
        value={targetUsd}
        onChangeText={setTargetUsd}
        placeholder="30"
        placeholderTextColor="#666"
      />

      <Pressable style={styles.button} onPress={handleRegisterPush}>
        <Text style={styles.buttonText}>Activar notificaciones push</Text>
      </Pressable>

      <Pressable style={[styles.button, styles.secondary]} onPress={handleTestSteam}>
        <Text style={styles.buttonText}>Probar Steam USD</Text>
      </Pressable>

      <Text style={styles.status}>{status}</Text>

      {pushToken ? (
        <Text style={styles.token} selectable>
          Expo Push Token:{"\n"}
          {pushToken}
        </Text>
      ) : null}

      <StatusBar style="light" />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: "#1a1a2e",
    padding: 24,
    paddingTop: 56,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#eee",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    color: "#a0a0b0",
    marginBottom: 24,
  },
  label: {
    color: "#ccc",
    marginBottom: 6,
  },
  input: {
    backgroundColor: "#2a2a40",
    color: "#fff",
    borderRadius: 10,
    padding: 12,
    marginBottom: 16,
  },
  button: {
    backgroundColor: "#6c5ce7",
    padding: 14,
    borderRadius: 12,
    marginBottom: 12,
  },
  secondary: {
    backgroundColor: "#0984e3",
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
    textAlign: "center",
  },
  status: {
    color: "#dfe6e9",
    marginTop: 16,
    lineHeight: 22,
  },
  token: {
    color: "#81ecec",
    marginTop: 16,
    fontSize: 12,
  },
});
