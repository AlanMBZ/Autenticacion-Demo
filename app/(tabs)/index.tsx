import { useEffect, useState } from "react";
import { View, Text, Button, StyleSheet } from "react-native";
import { getAuth, User } from "firebase/auth";
import app from "../../src/firebaseConfig";
import { useGoogleAuth } from "../../src/auth/googleAuth";
import { authenticate } from "../../src/utils/biometric";
import { isBiometricEnabled, enableBiometric } from "../../src/utils/storage";

export default function HomeScreen() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const auth = getAuth(app);

  const { promptAsync } = useGoogleAuth();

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

  if (loading) {
    return (
      <View style={styles.container}>
        <Text>Cargando...</Text>
      </View>
    );
  }

  if (!user) {
    return (
      <View style={styles.container}>
        <Text>No autenticado</Text>
        <Button title="Iniciar con Google" onPress={() => promptAsync()} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text>Bienvenido</Text>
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
});