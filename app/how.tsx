import React from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { Screen } from "../src/components/Screen";
import { colors, radius, roleColor, roleEmoji } from "../src/theme";

const ROLES = [
  { role: "King", pts: 1000, desc: "Starts the round. The crown always keeps its points." },
  { role: "Minister", pts: 800, desc: "Passes the order to the Soldier." },
  { role: "Soldier", pts: 500, desc: "Must identify the Thief among the other players." },
  { role: "Thief", pts: 0, desc: "Hope the Soldier picks wrong." },
];

export default function HowScreen() {
  return (
    <Screen>
      <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
        <Text style={styles.title}>How to Play</Text>
        <Text style={styles.p}>
          4 players are secretly assigned one role each. Each role is worth points. At the end of the
          round, if the Soldier catches the Thief — points stand. If not, the Soldier and Thief swap
          point values.
        </Text>

        <Text style={styles.h}>Roles</Text>
        {ROLES.map((r) => (
          <View key={r.role} style={[styles.card, { borderColor: roleColor(r.role) }]}>
            <Text style={[styles.roleTitle, { color: roleColor(r.role) }]}>
              {roleEmoji(r.role)}  {r.role}  ·  {r.pts} pts
            </Text>
            <Text style={styles.roleDesc}>{r.desc}</Text>
          </View>
        ))}

        <Text style={styles.h}>Flow</Text>
        <Text style={styles.p}>1. King taps “Catch the thief!”</Text>
        <Text style={styles.p}>2. Minister relays the order.</Text>
        <Text style={styles.p}>3. Soldier picks who they think is the Thief.</Text>
        <Text style={styles.p}>4. Reveal & score. Next round, roles reshuffle.</Text>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { color: colors.gold, fontSize: 26, fontWeight: "900", marginBottom: 8 },
  h: { color: colors.goldSoft, fontSize: 18, fontWeight: "800", marginTop: 18, marginBottom: 8 },
  p: { color: colors.text, fontSize: 14, lineHeight: 20, marginBottom: 6 },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 2,
    padding: 14,
    marginBottom: 10,
  },
  roleTitle: { fontSize: 16, fontWeight: "800", marginBottom: 4 },
  roleDesc: { color: colors.textDim, fontSize: 13, lineHeight: 18 },
});
