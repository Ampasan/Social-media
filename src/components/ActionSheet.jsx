import { Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AppIcon from "./AppIcon";
import { colors, spacing } from "../constants/theme";

export default function ActionSheet({
  visible,
  onClose,
  items = [],
  iconSize = 26,
  itemMinHeight = 68,
  title,
  description,
}) {
  const insets = useSafeAreaInsets();
  const safeItems = items.filter(Boolean);

  return (
    <Modal
      transparent
      visible={visible}
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, spacing.lg) }]}>
          {title || description ? (
            <View style={styles.header}>
              {title ? <Text style={styles.title}>{title}</Text> : null}
              {description ? <Text style={styles.description}>{description}</Text> : null}
            </View>
          ) : null}
          {safeItems.map((item) => (
            <Pressable
              key={item.key || item.title}
              onPress={item.onPress}
              disabled={item.disabled}
              style={({ pressed }) => [
                styles.item,
                { minHeight: item.minHeight || itemMinHeight },
                pressed && styles.itemPressed,
                item.disabled && styles.disabled,
              ]}
            >
              <AppIcon
                name={item.icon}
                size={item.iconSize || iconSize}
                color={item.danger ? colors.danger : colors.textMuted}
              />
              <Text style={[styles.itemText, item.danger && styles.dangerText]}>{item.title}</Text>
            </Pressable>
          ))}
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.35)",
  },
  sheet: {
    backgroundColor: colors.surface,
    paddingTop: spacing.md,
  },
  header: {
    gap: spacing.xs,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
  },
  title: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "900",
  },
  description: {
    color: colors.textMuted,
    fontSize: 13,
    lineHeight: 19,
  },
  item: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.lg,
    paddingHorizontal: spacing.lg,
  },
  itemPressed: {
    backgroundColor: colors.surfaceMuted,
  },
  itemText: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "600",
  },
  dangerText: {
    color: colors.danger,
  },
  disabled: {
    opacity: 0.5,
  },
});
