import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { Button } from "../components/Button";
import { useGame } from "../context/GameContext";
import { colors, roleColor } from "../theme";

export function KingPhase() {
  const { you, kingCommand } = useGame();
  if (!you) return null;
  const isKing = you.role === "King";

  return (
    <View style={styles.wrap}>
      <Text style={styles.emoji}>👑</Text>
      <Text style={[styles.title, { color: roleColor("King") }]}>The King’s Court</Text>
      {isKing ? (
        <>
          <Text style={styles.msg}>
            Your Majesty, a thief lurks among us. Command the soldier to catch them.
          </Text>
          <Button title="Catch the thief!" onPress={kingCommand} style={{ marginTop: 24 }} />
        </>
      ) : (
        <Text style={styles.msg}>Waiting for the King to give the command…</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 20 },
  emoji: { fontSize: 72 },
  title: { fontSize: 28, fontWeight: "900", marginTop: 12, letterSpacing: 1 },
  msg: { color: colors.text, fontSize: 16, textAlign: "center", marginTop: 16, lineHeight: 22 },
});
