import * as SecureStore from 'expo-secure-store';

export const enableBiometric = async () => {
  await SecureStore.setItemAsync("biometric_enabled", "true");
};

export const disableBiometric = async () => {
  await SecureStore.deleteItemAsync("biometric_enabled");
};

export const isBiometricEnabled = async () => {
  const value = await SecureStore.getItemAsync("biometric_enabled");
  return value === "true";
};