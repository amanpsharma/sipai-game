import React, { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { PlayerCard } from "../components/PlayerCard";
import { Button } from "../components/Button";
import { useGame } from "../context/GameContext";
import { colors } from "../theme";

export function SoldierPhase() {
  const { you, room, soldierPick } = useGame();
  const [pick, setPick] = useState<string | null>(null);
  const [remaining, setRemaining] = useState<number | null>(null);

  useEffect(() => {
    if (!room?.soldierDeadline) {
      setRemaining(null);
      return;
    }
    const tick = () => {
      const ms = Math.max(0, room.soldierDeadline! - Date.now());
      setRemaining(Math.ceil(ms / 1000));
    };
    tick();
    const id = setInterval(tick, 250);
    return () => clearInterval(id);
  }, [room?.soldierDeadline]);

  if (!you || !room) return null;
  const isSoldier = you.role === "Soldier";
  const suspects = room.players.filter((p) => p.id !== you.id);

  if (!isSoldier) {
    return (
      <View style={styles.wrap}>
        <Text style={styles.emoji}>🗡️</Text>
        <Text style={styles.title}>The Soldier Decides</Text>
        <Text style={styles.msg}>
          The Soldier is choosing who to catch. {remaining !== null ? `${remaining}s left.` : ""}
        </Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <View style={styles.headerBox}>
        <Text style={styles.emoji}>🗡️</Text>
        <Text style={styles.title}>Catch the Thief</Text>
        <Text style={styles.msg}>Pick wisely — or swap scores with the Thief.</Text>
        {remaining !== null && (
          <Text
            style={[
              styles.timer,
              remaining <= 5 && { color: colors.crimson },
            ]}
          >
            ⏱ {remaining}s
          </Text>
        )}
      </View>

      <View style={{ flex: 1 }}>
        {suspects.map((p) => (
          <PlayerCard
            key={p.id}
            player={p}
            selected={pick === p.id}
            onPress={() => setPick(p.id)}
          />
        ))}
      </View>

      <Button
        title={pick ? `Accuse ${suspects.find((s) => s.id === pick)?.name}` : "Select a suspect"}
        disabled={!pick}
        onPress={() => pick && soldierPick(pick)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 20 },
  headerBox: { alignItems: "center", marginBottom: 18 },
  emoji: { fontSize: 56 },
  title: { color: colors.gold, fontSize: 24, fontWeight: "900", marginTop: 6 },
  msg: { color: colors.textDim, fontSize: 14, textAlign: "center", marginTop: 6 },
  timer: {
    color: colors.gold,
    fontSize: 20,
    fontWeight: "900",
    marginTop: 10,
    letterSpacing: 1,
  },
});
