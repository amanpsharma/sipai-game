export const colors = {
  bg: "#1a0b2e",
  bgElev: "#261544",
  card: "#2e1a55",
  border: "#3d2670",
  gold: "#f5c542",
  goldSoft: "#ffd76a",
  purple: "#8a5cf6",
  purpleDeep: "#6437d4",
  crimson: "#d43c5a",
  green: "#38c172",
  text: "#f5ecd7",
  textDim: "#b8a8d9",
  textMute: "#8773a8",
  white: "#ffffff",
  black: "#0b0519",
};

export const roleColor = (role: string | null | undefined) => {
  switch (role) {
    case "King":
      return colors.gold;
    case "Minister":
      return colors.purple;
    case "Soldier":
      return colors.green;
    case "Thief":
      return colors.crimson;
    default:
      return colors.textDim;
  }
};

export const roleEmoji = (role: string | null | undefined) => {
  switch (role) {
    case "King":
      return "👑";
    case "Minister":
      return "🎩";
    case "Soldier":
      return "🗡️";
    case "Thief":
      return "🦝";
    default:
      return "❓";
  }
};

export const radius = {
  sm: 8,
  md: 14,
  lg: 20,
  xl: 28,
};
