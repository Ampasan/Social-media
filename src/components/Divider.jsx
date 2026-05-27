import { StyleSheet, View } from "react-native";
import { colors } from "../constants/theme";

export default function Divider({ inset = 0 }) {
  return <View style={[styles.divider, { marginLeft: inset }]} />;
}

const styles = StyleSheet.create({
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.border,
  },
});
