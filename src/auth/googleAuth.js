import * as AuthSession from 'expo-auth-session';
import { useEffect } from 'react';
import { getAuth, signInWithCredential, GoogleAuthProvider } from "firebase/auth";
import app from "../firebaseConfig";

const discovery = {
  authorizationEndpoint: "https://accounts.google.com/o/oauth2/v2/auth",
  tokenEndpoint: "https://oauth2.googleapis.com/token",
};

export const useGoogleAuth = () => {
  const [, response, promptAsync] = AuthSession.useAuthRequest(
    {
      clientId: "371489041116-g2e22c40b77ieitfpiul67o4ggthcrut.apps.googleusercontent.com",
      scopes: ["openid", "profile", "email"],
      redirectUri: AuthSession.makeRedirectUri({
        useProxy: true,
      }),
    },
    discovery
  );

  useEffect(() => {
    const auth = getAuth(app);

    if (response?.type === "success") {
      const { id_token } = response.params;

      const credential = GoogleAuthProvider.credential(id_token);
      signInWithCredential(auth, credential);
    }
  }, [response]);

  return { promptAsync };
};