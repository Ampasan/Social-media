import ActionSheet from "../../components/ActionSheet";

export default function PostDraftPrompt({
  visible,
  onClose,
  onSaveDraft,
  onDiscardDraft,
}) {
  return (
    <ActionSheet
      visible={visible}
      onClose={onClose}
      title="Simpan draft post?"
      description="Kamu punya post yang belum dipublikasikan. Simpan untuk dilanjutkan nanti atau hapus draft."
      items={[
        {
          icon: "save-outline",
          title: "Simpan draft post",
          onPress: onSaveDraft,
        },
        {
          icon: "trash-outline",
          title: "Hapus draft",
          danger: true,
          onPress: onDiscardDraft,
        },
      ]}
    />
  );
}
