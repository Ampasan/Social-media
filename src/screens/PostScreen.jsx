import { useCallback, useMemo, useRef, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { usePosts } from "../context/PostsContext";
import { useImagePicker } from "../hooks/useImagePicker";
import { createImageFilterStyle, getImageFilterValues } from "../utils/imageFilters";
import { persistPostImageAsync } from "../utils/mediaCache";
import { schedulePostCreatedNotificationAsync } from "../utils/notifications";
import { spacing } from "../constants/theme";
import PostDraftPrompt from "./post/PostDraftPrompt";
import PostForm from "./post/PostForm";
import { usePostDraftGuard } from "./post/usePostDraftGuard";

export default function PostScreen({ route, navigation }) {
  const insets = useSafeAreaInsets();
  const { addPost } = usePosts();
  const scrollRef = useRef(null);
  const { image, error, isPicking, setImage, pickFromGallery, pickFromCamera } = useImagePicker();
  const [brightness, setBrightness] = useState(0);
  const [contrast, setContrast] = useState(1);
  const [caption, setCaption] = useState("");
  const [status, setStatus] = useState(null);
  const postId = route?.params?.postId;
  const existingPost = route?.params?.post;
  const previewImageUri = image?.uri || existingPost?.imageUrl;

  useFocusEffect(
    useCallback(() => {
      scrollRef.current?.scrollTo({ y: 0, animated: false });
    }, []),
  );

  const filterInfo = useMemo(() => {
    const imageFilter = getImageFilterValues({ brightness, contrast });

    return {
      imageFilter,
      imageFilterStyle: createImageFilterStyle(imageFilter),
      brightnessLabel: `${Math.round(imageFilter.brightness * 100)}%`,
      contrastLabel: `${Math.round(imageFilter.contrast * 100)}%`,
    };
  }, [brightness, contrast]);

  const {
    draftPromptVisible,
    closeDraftPrompt,
    saveDraftAndLeave,
    discardDraftAndLeave,
    resetPostForm,
  } = usePostDraftGuard({
    route,
    navigation,
    image,
    setImage,
    caption,
    setCaption,
    imageFilter: filterInfo.imageFilter,
    setBrightness,
    setContrast,
    setStatus,
    scrollRef,
  });

  const publishPost = async () => {
    const cleanCaption = caption.trim();

    if (!image?.uri) {
      setStatus("Pilih gambar dari galeri atau kamera terlebih dahulu.");
      return;
    }

    if (!cleanCaption) {
      setStatus("Caption wajib diisi sebelum post.");
      return;
    }

    const newPostId = `local-${Date.now()}`;
    const imageUri = await persistPostImageAsync(image.uri, newPostId);

    addPost({
      id: newPostId,
      imageUri,
      caption: cleanCaption,
      imageFilter: filterInfo.imageFilter,
      createdAt: new Date().toISOString(),
      location: "PaceNook",
      likes: 0,
      comments: [],
    });

    try {
      await schedulePostCreatedNotificationAsync();
    } catch (notificationError) {
      setStatus(`Post berhasil dibuat. Notifikasi gagal: ${notificationError.message}`);
    }

    resetPostForm();
    navigation.navigate("Home");
  };

  const resetFilter = () => {
    setBrightness(0);
    setContrast(1);
  };

  return (
    <>
      <PostForm
        scrollRef={scrollRef}
        topPadding={insets.top + spacing.md}
        postId={postId}
        previewImageUri={previewImageUri}
        filterInfo={filterInfo}
        caption={caption}
        onCaptionChange={setCaption}
        error={error}
        status={status}
        isPicking={isPicking}
        onPickGallery={pickFromGallery}
        onPickCamera={pickFromCamera}
        onBrightnessChange={setBrightness}
        onContrastChange={setContrast}
        onResetFilter={resetFilter}
        onPublish={publishPost}
      />

      <PostDraftPrompt
        visible={draftPromptVisible}
        onClose={closeDraftPrompt}
        onSaveDraft={saveDraftAndLeave}
        onDiscardDraft={discardDraftAndLeave}
      />
    </>
  );
}
