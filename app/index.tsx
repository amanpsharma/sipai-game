import { useRouter } from "expo-router";
import React, { useEffect } from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";
import { Button } from "../src/components/Button";
import { Screen } from "../src/components/Screen";
import { useGame } from "../src/context/GameContext";
import { colors, radius } from "../src/theme";

export default function HomeScreen() {
  const router = useRouter();
  const { name, setName, connected, room } = useGame();

  useEffect(() => {
    if (room) router.replace("/room");
  }, [room]);

  const canContinue = name.trim().length >= 2;

  return (
    <Screen>
      <View style={styles.hero}>
        <Text style={styles.crown}>👑</Text>
        <Text style={styles.title}>Raja Mantri</Text>
        <Text style={styles.subtitle}>Sipahi • Chor</Text>
        <Text style={styles.tag}>The classic four-role bluff. Catch the thief, earn the crown.</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>Your name</Text>
        <TextInput
          placeholder="Enter your name"
          placeholderTextColor={colors.textMute}
          value={name}
          onChangeText={setName}
          maxLength={16}
          autoCapitalize="words"
          style={styles.input}
        />
        <Text style={styles.hint}>
          {connected ? "Connected to server" : "Connecting…"}
        </Text>
      </View>

      <View style={{ gap: 12 }}>
        <Button
          title="Play"
          onPress={() => router.push("/lobby")}
          disabled={!canContinue || !connected}
        />
        <Button
          title="How to Play"
          variant="ghost"
          onPress={() => router.push("/how")}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: "center", marginTop: 24, marginBottom: 28 },
  crown: { fontSize: 56 },
  title: {
    color: colors.gold,
    fontSize: 36,
    fontWeight: "900",
    letterSpacing: 1,
    marginTop: 8,
  },
  subtitle: { color: colors.textDim, fontSize: 16, fontWeight: "600", marginTop: 2 },
  tag: {
    color: colors.text,
    fontSize: 13,
    textAlign: "center",
    marginTop: 14,
    paddingHorizontal: 20,
    lineHeight: 19,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1.5,
    borderColor: colors.border,
    padding: 18,
    marginBottom: 24,
  },
  label: { color: colors.textDim, fontSize: 13, marginBottom: 8, fontWeight: "700", letterSpacing: 0.5 },
  input: {
    backgroundColor: colors.bgElev,
    color: colors.text,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 14,
    paddingVertical: 14,
    fontSize: 17,
  },
  hint: { color: colors.textMute, fontSize: 12, marginTop: 10 },
});
