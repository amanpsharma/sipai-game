import React, { useEffect, useRef } from "react";
import { Animated, StyleSheet, Text, View } from "react-native";
import { useGame } from "../context/GameContext";
import { colors, radius, roleColor, roleEmoji } from "../theme";

export function RevealRole() {
  const { you, room } = useGame();
  const scale = useRef(new Animated.Value(0.6)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scale, { toValue: 1, useNativeDriver: true, friction: 5 }),
      Animated.timing(opacity, { toValue: 1, duration: 400, useNativeDriver: true }),
    ]).start();
  }, []);

  if (!you || !you.role || !room) return null;
  const color = roleColor(you.role);

  return (
    <View style={styles.wrap}>
      <Text style={styles.round}>Round {room.round}</Text>
      <Text style={styles.prefix}>You are the…</Text>
      <Animated.View style={[styles.card, { borderColor: color, transform: [{ scale }], opacity }]}>
        <Text style={styles.emoji}>{roleEmoji(you.role)}</Text>
        <Text style={[styles.role, { color }]}>{you.role}</Text>
      </Animated.View>
      <Text style={styles.hint}>Keep it secret. The court is watching.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, alignItems: "center", justifyContent: "center", gap: 14 },
  round: {
    color: colors.textMute,
    fontSize: 12,
    letterSpacing: 4,
    fontWeight: "800",
    textTransform: "uppercase",
  },
  prefix: { color: colors.textDim, fontSize: 16 },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.xl,
    borderWidth: 3,
    paddingVertical: 44,
    paddingHorizontal: 60,
    alignItems: "center",
    marginVertical: 12,
  },
  emoji: { fontSize: 82 },
  role: { fontSize: 36, fontWeight: "900", marginTop: 10, letterSpacing: 2 },
  hint: { color: colors.textMute, fontSize: 13, marginTop: 12 },
});
