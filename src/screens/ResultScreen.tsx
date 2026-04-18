import React from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { Button } from "../components/Button";
import { PlayerCard } from "../components/PlayerCard";
import { useGame } from "../context/GameContext";
import { colors, radius, roleColor, roleEmoji } from "../theme";

export function ResultScreen() {
  const { room, you, nextRound, leaveRoom } = useGame();
  if (!room || !you || !room.lastResult) return null;

  const r = room.lastResult;
  const soldier = r.assignments.find((a) => a.role === "Soldier")!;
  const thief = r.assignments.find((a) => a.role === "Thief")!;
  const guessedName =
    r.assignments.find((a) => a.playerId === r.soldierGuessId)?.name ?? "no one";

  const isHost = room.hostId === you.id;
  const isFinished = room.phase === "finished";
  const lastRound = room.round >= room.maxRounds;

  return (
    <ScrollView contentContainerStyle={{ paddingBottom: 30 }}>
      <View style={[styles.banner, { borderColor: r.correct ? colors.green : colors.crimson }]}>
        <Text style={[styles.bannerTitle, { color: r.correct ? colors.green : colors.crimson }]}>
          {r.correct ? "🎯 Thief Caught!" : "💨 Thief Escaped!"}
        </Text>
        <Text style={styles.bannerSub}>
          {roleEmoji("Soldier")} {soldier.name} accused {guessedName}
          {r.correct ? "" : `. ${roleEmoji("Thief")} ${thief.name} was the thief.`}
        </Text>
      </View>

      <Text style={styles.section}>This Round</Text>
      {r.assignments.map((a) => {
        const player = room.players.find((p) => p.id === a.playerId);
        if (!player) return null;
        const scoreEntry = r.scores.find((s) => s.playerId === a.playerId);
        return (
          <PlayerCard
            key={a.playerId}
            player={{ ...player, role: a.role }}
            showRole
            highlighted={a.playerId === you.id}
            subtitle={`+${scoreEntry?.roundScore ?? 0} this round`}
          />
        );
      })}

      <View style={styles.footerBox}>
        <Text style={styles.footerLabel}>
          Round {r.round} of {room.maxRounds}
        </Text>
      </View>

      <View style={{ gap: 12, marginTop: 14 }}>
        {isFinished ? (
          <>
            <Text style={styles.finishedTitle}>🏆 Game Over</Text>
            {isHost && <Button title="Play Again" onPress={nextRound} />}
            <Button title="Leave" variant="ghost" onPress={leaveRoom} />
          </>
        ) : isHost ? (
          <Button title={lastRound ? "Show Final Standings" : "Next Round"} onPress={nextRound} />
        ) : (
          <Text style={styles.waiting}>Waiting for host…</Text>
        )}
        {!isFinished && <Button title="Leave Room" variant="ghost" onPress={leaveRoom} />}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  banner: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 2,
    padding: 18,
    marginBottom: 20,
    alignItems: "center",
  },
  bannerTitle: { fontSize: 24, fontWeight: "900" },
  bannerSub: { color: colors.textDim, fontSize: 13, textAlign: "center", marginTop: 6, lineHeight: 18 },
  section: {
    color: colors.textDim,
    fontSize: 12,
    letterSpacing: 2,
    fontWeight: "700",
    marginBottom: 10,
  },
  footerBox: { alignItems: "center", marginTop: 10 },
  footerLabel: { color: colors.textMute, fontSize: 12, letterSpacing: 2 },
  finishedTitle: {
    color: colors.gold,
    fontSize: 26,
    fontWeight: "900",
    textAlign: "center",
    marginBottom: 6,
  },
  waiting: { color: colors.textDim, textAlign: "center", paddingVertical: 10 },
});
