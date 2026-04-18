import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, radius, roleColor, roleEmoji } from "../theme";
import { PublicPlayer } from "../types";

interface Props {
  player: PublicPlayer;
  showRole?: boolean;
  highlighted?: boolean;
  selected?: boolean;
  dim?: boolean;
  subtitle?: string;
  badge?: string;
  onPress?: () => void;
}

export function PlayerCard({
  player,
  showRole,
  highlighted,
  selected,
  dim,
  subtitle,
  badge,
  onPress,
}: Props) {
  const role = showRole ? player.role : undefined;
  const ringColor = selected
    ? colors.gold
    : highlighted
    ? roleColor(role)
    : colors.border;

  return (
    <Pressable
      disabled={!onPress}
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        { borderColor: ringColor, opacity: dim ? 0.5 : 1 },
        selected && { backgroundColor: "#3a215f" },
        pressed && onPress && { transform: [{ scale: 0.98 }] },
      ]}
    >
      <View style={styles.row}>
        <View style={[styles.avatar, { backgroundColor: roleColor(role) + "22", borderColor: roleColor(role) }]}>
          <Text style={styles.avatarText}>{role ? roleEmoji(role) : player.name.slice(0, 1).toUpperCase()}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.name} numberOfLines={1}>
            {player.name}
            {!player.connected && <Text style={styles.offline}>  (offline)</Text>}
          </Text>
          {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
          {role ? (
            <Text style={[styles.role, { color: roleColor(role) }]}>
              {roleEmoji(role)} {role}
            </Text>
          ) : null}
        </View>
        <View style={styles.rightCol}>
          {badge ? (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{badge}</Text>
            </View>
          ) : null}
          <Text style={styles.score}>{player.totalScore}</Text>
          <Text style={styles.scoreLabel}>pts</Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 2,
    padding: 14,
    marginBottom: 10,
  },
  row: { flexDirection: "row", alignItems: "center", gap: 12 },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: { fontSize: 22, color: colors.text },
  name: { color: colors.text, fontSize: 17, fontWeight: "700" },
  offline: { color: colors.textMute, fontWeight: "500", fontSize: 12 },
  subtitle: { color: colors.textDim, fontSize: 13, marginTop: 2 },
  role: { fontSize: 13, fontWeight: "700", marginTop: 4, letterSpacing: 0.3 },
  rightCol: { alignItems: "flex-end" },
  score: { color: colors.gold, fontSize: 20, fontWeight: "800" },
  scoreLabel: { color: colors.textMute, fontSize: 11 },
  badge: {
    backgroundColor: colors.gold,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    marginBottom: 4,
  },
  badgeText: { color: colors.black, fontSize: 10, fontWeight: "800", letterSpacing: 0.5 },
});
