import { Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import AppIcon from "../../components/AppIcon";
import Button from "../../components/Button";
import { colors, radius, spacing } from "../../constants/theme";

function StepButton({ icon, onPress }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.stepButton, pressed && styles.pressed]}>
      <AppIcon name={icon} size={20} color={colors.primary} />
    </Pressable>
  );
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

export default function PostForm({
  scrollRef,
  topPadding,
  postId,
  previewImageUri,
  filterInfo,
  caption,
  onCaptionChange,
  error,
  status,
  isPicking,
  onPickGallery,
  onPickCamera,
  onBrightnessChange,
  onContrastChange,
  onResetFilter,
  onPublish,
}) {
  return (
    <ScrollView
      ref={scrollRef}
      style={styles.screen}
      contentContainerStyle={[styles.content, { paddingTop: topPadding }]}
    >
      <View style={styles.header}>
        <Text style={styles.title}>{postId ? `Post ${postId}` : "Buat Post"}</Text>
        <Text style={styles.subtitle}>
          Ambil foto dari Media Library atau kamera, tulis caption manual, lalu tekan Post.
        </Text>
      </View>

      <View style={styles.sourceActions}>
        <Button
          title="Media Library"
          icon="images-outline"
          loading={isPicking}
          onPress={onPickGallery}
          style={styles.sourceButton}
        />
        <Button
          title="Camera"
          icon="camera-outline"
          loading={isPicking}
          variant="secondary"
          onPress={onPickCamera}
          style={styles.sourceButton}
        />
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <View style={styles.previewPanel}>
        {previewImageUri ? (
          <View style={styles.previewWrap}>
            <View style={[styles.filterLayer, filterInfo.imageFilterStyle]}>
              <Image
                source={{ uri: previewImageUri }}
                resizeMode="cover"
                style={styles.previewImage}
              />
            </View>
          </View>
        ) : (
          <View style={styles.emptyPreview}>
            <AppIcon name="image-outline" size={52} color={colors.textMuted} />
            <Text style={styles.emptyText}>Foto post akan muncul di sini.</Text>
          </View>
        )}
      </View>

      <View style={styles.captionBox}>
        <Text style={styles.controlLabel}>Caption</Text>
        <TextInput
          value={caption}
          onChangeText={onCaptionChange}
          placeholder="Tulis caption post..."
          placeholderTextColor={colors.textMuted}
          style={styles.captionInput}
          multiline
        />
      </View>

      <View style={styles.controls}>
        <View style={styles.controlRow}>
          <View>
            <Text style={styles.controlLabel}>Brightness</Text>
            <Text style={styles.controlValue}>{filterInfo.brightnessLabel}</Text>
          </View>
          <View style={styles.stepper}>
            <StepButton icon="remove" onPress={() => onBrightnessChange((value) => clamp(value - 0.05, -0.35, 0.35))} />
            <StepButton icon="add" onPress={() => onBrightnessChange((value) => clamp(value + 0.05, -0.35, 0.35))} />
          </View>
        </View>

        <View style={styles.controlRow}>
          <View>
            <Text style={styles.controlLabel}>Contrast</Text>
            <Text style={styles.controlValue}>{filterInfo.contrastLabel}</Text>
          </View>
          <View style={styles.stepper}>
            <StepButton icon="remove" onPress={() => onContrastChange((value) => clamp(value - 0.1, 0.6, 1.6))} />
            <StepButton icon="add" onPress={() => onContrastChange((value) => clamp(value + 0.1, 0.6, 1.6))} />
          </View>
        </View>
      </View>

      <View style={styles.actions}>
        <Button title="Reset Filter" icon="refresh" variant="secondary" onPress={onResetFilter} />
        <Button title="Post" icon="send-outline" onPress={onPublish} />
      </View>

      {status ? <Text style={styles.status}>{status}</Text> : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  header: {
    gap: spacing.xs,
  },
  title: {
    color: colors.text,
    fontSize: 24,
    fontWeight: "900",
  },
  subtitle: {
    color: colors.textMuted,
    lineHeight: 20,
  },
  sourceActions: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  sourceButton: {
    flex: 1,
  },
  error: {
    color: colors.danger,
    fontWeight: "700",
  },
  previewPanel: {
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: "hidden",
  },
  previewWrap: {
    width: "100%",
    aspectRatio: 4 / 5,
    backgroundColor: colors.surfaceMuted,
  },
  previewImage: {
    width: "100%",
    height: "100%",
  },
  filterLayer: {
    width: "100%",
    height: "100%",
  },
  emptyPreview: {
    height: 320,
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.md,
  },
  emptyText: {
    color: colors.textMuted,
    fontWeight: "700",
  },
  captionBox: {
    padding: spacing.lg,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.sm,
  },
  captionInput: {
    minHeight: 88,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    color: colors.text,
    backgroundColor: colors.surfaceMuted,
    textAlignVertical: "top",
  },
  controls: {
    borderRadius: radius.md,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  controlRow: {
    minHeight: 72,
    paddingHorizontal: spacing.lg,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  controlLabel: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: "800",
    textTransform: "uppercase",
  },
  controlValue: {
    color: colors.text,
    marginTop: 3,
    fontWeight: "800",
  },
  stepper: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  stepButton: {
    width: 42,
    height: 42,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.border,
  },
  actions: {
    gap: spacing.sm,
  },
  status: {
    color: colors.primary,
    fontWeight: "700",
    lineHeight: 20,
  },
  pressed: {
    opacity: 0.7,
  },
});
