import { ActivityIndicator, Pressable, StyleSheet, Text } from "react-native";
import AppIcon from "./AppIcon";
import { colors, spacing, radius } from "../constants/theme";

const variantStyles = {
  primary: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
    text: "#FFFFFF",
  },
  secondary: {
    backgroundColor: colors.surfaceMuted,
    borderColor: colors.border,
    text: colors.text,
  },
  ghost: {
    backgroundColor: "transparent",
    borderColor: "transparent",
    text: colors.primary,
  },
  danger: {
    backgroundColor: colors.danger,
    borderColor: colors.danger,
    text: "#FFFFFF",
  },
};

export default function Button({
  title,
  onPress,
  icon,
  variant = "primary",
  disabled = false,
  loading = false,
  style,
}) {
  const current = variantStyles[variant] || variantStyles.primary;

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: current.backgroundColor,
          borderColor: current.borderColor,
          opacity: disabled ? 0.55 : pressed ? 0.86 : 1,
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={current.text} />
      ) : (
        <>
          {icon ? <AppIcon name={icon} size={18} color={current.text} /> : null}
          <Text style={[styles.text, { color: current.text }]} numberOfLines={1}>
            {title}
          </Text>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 42,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.md,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: spacing.sm,
  },
  text: {
    fontSize: 14,
    fontWeight: "700",
  },
});
