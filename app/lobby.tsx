import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import { ActivityIndicator, Alert, StyleSheet, Text, TextInput, View } from "react-native";
import { Button } from "../src/components/Button";
import { Screen } from "../src/components/Screen";
import { useGame } from "../src/context/GameContext";
import { colors, radius } from "../src/theme";

export default function LobbyScreen() {
  const router = useRouter();
  const {
    connected,
    room,
    createRoom,
    joinRoom,
    enterMatchmaking,
    cancelMatchmaking,
    matchmaking,
    queuePosition,
    errorMessage,
    clearError,
  } = useGame();

  const [mode, setMode] = useState<"menu" | "join">("menu");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (room) router.replace("/room");
  }, [room]);

  useEffect(() => {
    if (errorMessage) {
      Alert.alert("Heads up", errorMessage, [{ text: "OK", onPress: clearError }]);
    }
  }, [errorMessage]);

  const handleCreate = async () => {
    setBusy(true);
    await createRoom();
    setBusy(false);
  };

  const handleJoin = async () => {
    if (code.trim().length < 4) return;
    setBusy(true);
    await joinRoom(code);
    setBusy(false);
  };

  if (matchmaking) {
    return (
      <Screen>
        <View style={styles.centerBlock}>
          <ActivityIndicator size="large" color={colors.gold} />
          <Text style={styles.bigTitle}>Finding players…</Text>
          <Text style={styles.sub}>
            {queuePosition ? `You are #${queuePosition} in queue` : "Waiting for 4 players"}
          </Text>
        </View>
        <Button title="Cancel" variant="ghost" onPress={cancelMatchmaking} />
      </Screen>
    );
  }

  return (
    <Screen>
      <View style={styles.hero}>
        <Text style={styles.heroTitle}>Join the Court</Text>
        <Text style={styles.heroSub}>
          {connected ? "● Online" : "○ Connecting…"}
        </Text>
      </View>

      {mode === "menu" ? (
        <View style={{ gap: 14 }}>
          <ActionCard
            emoji="🎲"
            title="Quick Match"
            desc="Auto-match with 3 other players"
            onPress={enterMatchmaking}
            disabled={!connected}
          />
          <ActionCard
            emoji="🏰"
            title="Create Private Room"
            desc="Invite friends with a 5-letter code"
            onPress={handleCreate}
            disabled={!connected || busy}
            loading={busy}
          />
          <ActionCard
            emoji="🔑"
            title="Join with Code"
            desc="Enter a room code from a friend"
            onPress={() => setMode("join")}
            disabled={!connected}
          />
        </View>
      ) : (
        <View style={{ gap: 14 }}>
          <View style={styles.card}>
            <Text style={styles.label}>Room code</Text>
            <TextInput
              placeholder="ABCDE"
              placeholderTextColor={colors.textMute}
              value={code}
              onChangeText={(t) => setCode(t.toUpperCase().slice(0, 6))}
              autoCapitalize="characters"
              maxLength={6}
              style={styles.input}
            />
          </View>
          <Button title="Join Room" onPress={handleJoin} loading={busy} disabled={code.length < 4} />
          <Button title="Back" variant="ghost" onPress={() => setMode("menu")} />
        </View>
      )}
    </Screen>
  );
}

function ActionCard({
  emoji,
  title,
  desc,
  onPress,
  disabled,
  loading,
}: {
  emoji: string;
  title: string;
  desc: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
}) {
  return (
    <View style={[styles.card, disabled && { opacity: 0.55 }]}>
      <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 14 }}>
        <Text style={{ fontSize: 32, marginRight: 12 }}>{emoji}</Text>
        <View style={{ flex: 1 }}>
          <Text style={styles.cardTitle}>{title}</Text>
          <Text style={styles.cardDesc}>{desc}</Text>
        </View>
      </View>
      <Button title={loading ? "..." : "Go"} onPress={onPress} disabled={disabled} loading={loading} />
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: "center", marginVertical: 18 },
  heroTitle: { color: colors.gold, fontSize: 28, fontWeight: "900" },
  heroSub: { color: colors.textDim, fontSize: 13, marginTop: 4 },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1.5,
    borderColor: colors.border,
    padding: 16,
  },
  cardTitle: { color: colors.text, fontSize: 18, fontWeight: "800" },
  cardDesc: { color: colors.textDim, fontSize: 13, marginTop: 2 },
  label: {
    color: colors.textDim,
    fontSize: 12,
    marginBottom: 8,
    letterSpacing: 1,
    fontWeight: "700",
  },
  input: {
    backgroundColor: colors.bgElev,
    color: colors.gold,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 14,
    paddingVertical: 16,
    fontSize: 26,
    fontWeight: "900",
    textAlign: "center",
    letterSpacing: 8,
  },
  centerBlock: { flex: 1, alignItems: "center", justifyContent: "center", gap: 14 },
  bigTitle: { color: colors.gold, fontSize: 24, fontWeight: "800" },
  sub: { color: colors.textDim, fontSize: 14 },
});
