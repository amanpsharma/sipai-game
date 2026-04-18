import * as Clipboard from "expo-clipboard";
import React from "react";
import { Alert, ScrollView, Share, StyleSheet, Text, View } from "react-native";
import { Button } from "../components/Button";
import { PlayerCard } from "../components/PlayerCard";
import { useGame } from "../context/GameContext";
import { colors, radius } from "../theme";

export function WaitingRoom() {
  const { room, you, startGame, leaveRoom } = useGame();
  if (!room || !you) return null;

  const isHost = room.hostId === you.id;
  const ready = room.players.length === 4;

  const copyCode = async () => {
    try {
      await Clipboard.setStringAsync(room.code);
      Alert.alert("Copied", `Room code ${room.code} copied to clipboard`);
    } catch {}
  };

  const shareCode = async () => {
    try {
      await Share.share({ message: `Join my Raja Mantri room! Code: ${room.code}` });
    } catch {}
  };

  return (
    <ScrollView contentContainerStyle={{ paddingBottom: 30 }}>
      <View style={styles.codeBox}>
        <Text style={styles.codeLabel}>ROOM CODE</Text>
        <Text style={styles.code}>{room.code}</Text>
        <View style={{ flexDirection: "row", gap: 10, marginTop: 10 }}>
          <Button title="Copy" variant="ghost" onPress={copyCode} style={{ flex: 1 }} />
          <Button title="Share" variant="secondary" onPress={shareCode} style={{ flex: 1 }} />
        </View>
      </View>

      <Text style={styles.section}>
        Players · {room.players.length} / 4
      </Text>
      {room.players.map((p) => (
        <PlayerCard
          key={p.id}
          player={p}
          subtitle={p.id === room.hostId ? "Host" : p.id === you.id ? "You" : undefined}
          badge={p.id === room.hostId ? "HOST" : undefined}
          highlighted={p.id === you.id}
        />
      ))}
      {Array.from({ length: Math.max(0, 4 - room.players.length) }).map((_, i) => (
        <View key={`empty-${i}`} style={styles.emptySlot}>
          <Text style={styles.emptyText}>Waiting for player…</Text>
        </View>
      ))}

      <View style={{ gap: 12, marginTop: 20 }}>
        {isHost ? (
          <Button
            title={ready ? "Start Game" : `Need ${4 - room.players.length} more`}
            onPress={startGame}
            disabled={!ready}
          />
        ) : (
          <Text style={styles.waiting}>
            {ready ? "Waiting for host to start…" : "Waiting for more players…"}
          </Text>
        )}
        <Button title="Leave Room" variant="ghost" onPress={leaveRoom} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  codeBox: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1.5,
    borderColor: colors.gold,
    padding: 18,
    alignItems: "center",
    marginBottom: 20,
  },
  codeLabel: { color: colors.textMute, fontSize: 11, letterSpacing: 3, fontWeight: "700" },
  code: {
    color: colors.gold,
    fontSize: 44,
    fontWeight: "900",
    letterSpacing: 12,
    marginTop: 4,
  },
  section: {
    color: colors.textDim,
    fontSize: 13,
    fontWeight: "700",
    letterSpacing: 1,
    marginBottom: 10,
  },
  emptySlot: {
    backgroundColor: colors.bgElev,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    borderStyle: "dashed",
    padding: 18,
    alignItems: "center",
    marginBottom: 10,
  },
  emptyText: { color: colors.textMute, fontSize: 13 },
  waiting: { color: colors.textDim, textAlign: "center", fontSize: 14, paddingVertical: 10 },
});
