import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { Button } from "../components/Button";
import { useGame } from "../context/GameContext";
import { colors, roleColor } from "../theme";

export function MinisterPhase() {
  const { you, ministerPass } = useGame();
  if (!you) return null;
  const isMinister = you.role === "Minister";

  return (
    <View style={styles.wrap}>
      <Text style={styles.emoji}>🎩</Text>
      <Text style={[styles.title, { color: roleColor("Minister") }]}>The Minister Relays</Text>
      {isMinister ? (
        <>
          <Text style={styles.msg}>
            The King has spoken. Pass the royal order on to the Soldier.
          </Text>
          <Button
            title="Order the Soldier"
            variant="secondary"
            onPress={ministerPass}
            style={{ marginTop: 24 }}
          />
        </>
      ) : (
        <Text style={styles.msg}>Waiting for the Minister to relay the order…</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 20 },
  emoji: { fontSize: 72 },
  title: { fontSize: 26, fontWeight: "900", marginTop: 12, letterSpacing: 1 },
  msg: { color: colors.text, fontSize: 16, textAlign: "center", marginTop: 16, lineHeight: 22 },
});
