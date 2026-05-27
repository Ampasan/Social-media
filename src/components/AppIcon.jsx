import Ionicons from "expo/node_modules/@expo/vector-icons/Ionicons";

export default function AppIcon({ name, size = 22, color = "#1C1E21", style }) {
  return <Ionicons name={name} size={size} color={color} style={style} />;
}
