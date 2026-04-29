import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

const KEY = "biometric_enabled";

function webGet() {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(KEY);
}

function webSet(value) {
  if (typeof window !== "undefined") {
    window.localStorage.setItem(KEY, value);
  }
}

function webRemove() {
  if (typeof window !== "undefined") {
    window.localStorage.removeItem(KEY);
  }
}

export const enableBiometric = async () => {
  if (Platform.OS === "web") {
    webSet("true");
    return;
  }
  await SecureStore.setItemAsync(KEY, "true");
};

export const disableBiometric = async () => {
  if (Platform.OS === "web") {
    webRemove();
    return;
  }
  await SecureStore.deleteItemAsync(KEY);
};

export const isBiometricEnabled = async () => {
  if (Platform.OS === "web") {
    return webGet() === "true";
  }
  const value = await SecureStore.getItemAsync(KEY);
  return value === "true";
};
