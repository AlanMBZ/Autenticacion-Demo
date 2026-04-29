import { useEffect, useState } from "react";
import { View, Text, Button, StyleSheet, Platform } from "react-native";
import { getAuth, signOut, User } from "firebase/auth";
import app from "../../src/firebaseConfig";
import { useGoogleAuth } from "../../src/auth/googleAuth";
import { authenticate } from "../../src/utils/biometric";
import { isBiometricEnabled, enableBiometric } from "../../src/utils/storage";

export default function HomeScreen() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const auth = getAuth(app);

  const { promptAsync } = useGoogleAuth();

  const handleSignOut = () => {
    signOut(auth).catch(() => {});
  };

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(async (usr) => {
      if (usr) {
        const bioEnabled =
          Platform.OS !== "web" && (await isBiometricEnabled());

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
        <Text style={styles.bodyText}>Cargando...</Text>
      </View>
    );
  }

  if (!user) {
    return (
      <View style={styles.container}>
        <Text style={styles.bodyText}>No autenticado</Text>
        <View style={styles.actionSpacer} />
        <Button title="Iniciar con Google" onPress={() => promptAsync()} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Bienvenido</Text>
      <Text style={styles.email}>{user.email}</Text>

      <View style={styles.actions}>
        {Platform.OS !== "web" ? (
          <Button title="Activar huella" onPress={enableBiometric} />
        ) : null}
        <Button title="Cerrar sesión" onPress={handleSignOut} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#000000",
    paddingHorizontal: 24,
  },
  title: {
    color: "#ffffff",
    fontSize: 32,
    fontWeight: "700",
    marginBottom: 12,
    textAlign: "center",
  },
  email: {
    color: "#ffffff",
    fontSize: 22,
    fontWeight: "500",
    textAlign: "center",
    opacity: 0.95,
  },
  bodyText: {
    color: "#ffffff",
    fontSize: 22,
    fontWeight: "600",
    textAlign: "center",
  },
  actions: {
    marginTop: 28,
    alignItems: "center",
    width: "100%",
    maxWidth: 280,
    gap: 12,
  },
  actionSpacer: {
    height: 20,
  },
});