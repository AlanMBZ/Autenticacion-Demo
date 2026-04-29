import * as Google from "expo-auth-session/providers/google";
import { makeRedirectUri } from "expo-auth-session";
import Constants from "expo-constants";
import { useCallback, useEffect } from "react";
import { getAuth, signInWithCredential, GoogleAuthProvider } from "firebase/auth";
import app from "../firebaseConfig";

/** Cliente OAuth tipo "Web" (Google Cloud / Firebase). */
const WEB_CLIENT_ID =
  "371489041116-g2e22c40b77ieitfpiul67o4ggthcrut.apps.googleusercontent.com";

/**
 * Cliente OAuth tipo "Android" (mismo proyecto; package com.auth.app + SHA-1 en Google Cloud).
 * Si falla el login en Android, crea ese cliente y define EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID o sustituye aquí.
 */
const ANDROID_CLIENT_ID =
  typeof process !== "undefined" && process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID
    ? process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID
    : WEB_CLIENT_ID;

/**
 * Cliente OAuth tipo "iOS" (Bundle ID com.auth.app en Google Cloud). Opcional en dev.
 */
const IOS_CLIENT_ID =
  typeof process !== "undefined" && process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID
    ? process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID
    : WEB_CLIENT_ID;

/**
 * Segundo argumento de useIdTokenAuthRequest → merge en makeRedirectUri (solo aplica donde no gana `native:`).
 * En Android/iOS bare/standalone el proveedor usa `com.auth.app:/oauthredirect` (ver Google.js del paquete).
 * En web: origen actual + `/oauth` (registra http://localhost:PUERTO/oauth en el cliente Web).
 * `preferLocalhost`: en Expo Go reemplaza la IP del packager por `localhost` (p. ej. exp://localhost:8081/--/oauth).
 * En un teléfono físico con Metro por LAN, si el callback no vuelve a la app, quita esto o usa development build.
 */
const redirectUriOptions = {
  scheme: "authapp",
  path: "oauth",
  preferLocalhost: true,
};

const nativeOAuthRedirectBase =
  Constants.expoConfig?.android?.package ??
  Constants.expoConfig?.ios?.bundleIdentifier ??
  "com.auth.app";

/** Misma lógica que el proveedor Google (útil para logs / comprobar URI en Google Cloud). */
export function getGoogleRedirectUri() {
  return makeRedirectUri({
    native: `${nativeOAuthRedirectBase}:/oauthredirect`,
    ...redirectUriOptions,
  });
}

export const useGoogleAuth = () => {
  const [request, response, promptAsync] = Google.useIdTokenAuthRequest(
    {
      webClientId: WEB_CLIENT_ID,
      androidClientId: ANDROID_CLIENT_ID,
      iosClientId: IOS_CLIENT_ID,
    },
    redirectUriOptions
  );

  useEffect(() => {
    const auth = getAuth(app);

    if (response?.type === "success") {
      const idToken = response.params.id_token;
      if (!idToken) return;

      const credential = GoogleAuthProvider.credential(idToken);
      signInWithCredential(auth, credential);
    }
  }, [response]);

  const promptGoogle = useCallback(async () => {
    if (__DEV__ && request?.url) {
      try {
        const ru = new URL(request.url).searchParams.get("redirect_uri");
        console.info(
          "[GoogleAuth] redirect_uri (registrar en Google Cloud si mismatch):",
          ru ? decodeURIComponent(ru) : getGoogleRedirectUri()
        );
      } catch {
        console.info("[GoogleAuth] redirect_uri:", getGoogleRedirectUri());
      }
    }
    return promptAsync();
  }, [request?.url, promptAsync]);

  return { promptAsync: promptGoogle };
};
