import * as LocalAuthentication from 'expo-local-authentication';

export const authenticate = async () => {
  const compatible = await LocalAuthentication.hasHardwareAsync();

  if (!compatible) return false;

  const result = await LocalAuthentication.authenticateAsync({
    promptMessage: 'Autenticarse con huella',
  });

  return result.success;
};