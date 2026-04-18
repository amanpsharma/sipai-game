import { useRouter } from "expo-router";
import React, { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import { Screen } from "../src/components/Screen";
import { useGame } from "../src/context/GameContext";
import { KingPhase } from "../src/screens/KingPhase";
import { MinisterPhase } from "../src/screens/MinisterPhase";
import { ResultScreen } from "../src/screens/ResultScreen";
import { RevealRole } from "../src/screens/RevealRole";
import { SoldierPhase } from "../src/screens/SoldierPhase";
import { WaitingRoom } from "../src/screens/WaitingRoom";
import { colors } from "../src/theme";

export default function RoomScreen() {
  const router = useRouter();
  const { room } = useGame();

  useEffect(() => {
    if (!room) router.replace("/");
  }, [room]);

  if (!room) {
    return (
      <Screen>
        <View style={styles.center}>
          <Text style={styles.leaving}>Leaving room…</Text>
        </View>
      </Screen>
    );
  }

  return (
    <Screen>
      {room.phase === "lobby" && <WaitingRoom />}
      {room.phase === "reveal" && <RevealRole />}
      {room.phase === "king" && <KingPhase />}
      {room.phase === "minister" && <MinisterPhase />}
      {room.phase === "soldier" && <SoldierPhase />}
      {(room.phase === "result" || room.phase === "finished") && <ResultScreen />}
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  leaving: { color: colors.textDim, fontSize: 14 },
});
