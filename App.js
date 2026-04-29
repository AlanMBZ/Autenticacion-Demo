import { useEffect, useState } from "react";
import { View, Text, Button, StyleSheet } from "react-native";
import { getAuth } from "firebase/auth";
import { app } from "./src/firebaseConfig";
import { authenticate } from "./src/utils/biometric";
import { isBiometricEnabled, enableBiometric } from "./src/utils/storage";

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const auth = getAuth(app);

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(async (usr) => {
      if (usr) {
        const bioEnabled = await isBiometricEnabled();

        if (bioEnabled) {
          const ok = await authenticate();
          if (!ok) {
            setLoading(false);
            return;
          }
        }

        setUser(usr);
      } else {
        setUser(null);
      }

      setLoading(false);
    });

    return unsubscribe;
  }, [auth]);

  // 🔄 Loading
  if (loading) {
    return (
      <View style={styles.container}>
        <Text>Cargando...</Text>
      </View>
    );
  }

  // 🔐 NO autenticado
  if (!user) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>No autenticado</Text>
        <Text>Aquí irá el botón de Google</Text>
      </View>
    );
  }

  // ✅ Usuario autenticado
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Bienvenido</Text>
      <Text>{user.email}</Text>

      <Button title="Activar huella" onPress={enableBiometric} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: 20,
    marginBottom: 10,
  },
});