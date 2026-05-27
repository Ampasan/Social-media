import AsyncStorage from "@react-native-async-storage/async-storage";
import { getImageFilterValues } from "../../utils/imageFilters";
import { persistPostImageAsync } from "../../utils/mediaCache";

export const POST_DRAFT_STORAGE_KEY = "pacenook:post-draft";
export const EMPTY_DRAFT_SIGNATURE = JSON.stringify({
  imageUri: null,
  caption: "",
  brightness: 0,
  contrast: 1,
});

export function getDraftSignature({ image, caption, imageFilter }) {
  const safeFilter = getImageFilterValues(imageFilter);

  return JSON.stringify({
    imageUri: image?.uri || null,
    caption: String(caption || ""),
    brightness: safeFilter.brightness,
    contrast: safeFilter.contrast,
  });
}

export async function loadPostDraft() {
  const storedDraft = await AsyncStorage.getItem(POST_DRAFT_STORAGE_KEY);

  if (!storedDraft) {
    return null;
  }

  const draft = JSON.parse(storedDraft);
  const draftFilter = getImageFilterValues(draft?.imageFilter || draft);
  const draftImage = draft?.image?.uri ? draft.image : null;

  return {
    draft,
    draftImage,
    draftFilter,
    draftSignature: getDraftSignature({
      image: draftImage,
      caption: draft?.caption,
      imageFilter: draftFilter,
    }),
  };
}

export async function savePostDraft({ image, caption, imageFilter }) {
  const draftId = `draft-${Date.now()}`;
  const draftImage = image?.uri
    ? { ...image, uri: await persistPostImageAsync(image.uri, draftId) }
    : null;
  const draftPayload = {
    image: draftImage,
    caption,
    imageFilter,
    savedAt: new Date().toISOString(),
  };

  await AsyncStorage.setItem(POST_DRAFT_STORAGE_KEY, JSON.stringify(draftPayload));

  return {
    draftImage,
    draftSignature: getDraftSignature(draftPayload),
  };
}

export function clearPostDraft() {
  return AsyncStorage.removeItem(POST_DRAFT_STORAGE_KEY);
}
