import Constants from "expo-constants";
import { Platform } from "react-native";

function guessLanHost(): string | null {
  const hostUri =
    (Constants.expoConfig as any)?.hostUri ??
    (Constants.manifest2 as any)?.extra?.expoGo?.debuggerHost ??
    (Constants as any).linkingUri;
  if (typeof hostUri === "string") {
    const host = hostUri.split(":")[0].replace(/^exp:\/\//, "").replace(/^https?:\/\//, "");
    if (host) return host;
  }
  return null;
}

export function getServerUrl(): string {
  const fromEnv = (process.env.EXPO_PUBLIC_SERVER_URL ?? "").trim();
  if (fromEnv) return fromEnv;
  const lan = guessLanHost();
  if (lan) return `http://${lan}:4000`;
  if (Platform.OS === "android") return "http://10.0.2.2:4000";
  return "http://localhost:4000";
}
