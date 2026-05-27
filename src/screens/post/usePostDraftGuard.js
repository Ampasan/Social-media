import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { BackHandler } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import {
  clearPostDraft,
  EMPTY_DRAFT_SIGNATURE,
  getDraftSignature,
  loadPostDraft,
  savePostDraft,
} from "./postDraft";

export function usePostDraftGuard({
  route,
  navigation,
  image,
  setImage,
  caption,
  setCaption,
  imageFilter,
  setBrightness,
  setContrast,
  setStatus,
  scrollRef,
}) {
  const [draftPromptVisible, setDraftPromptVisible] = useState(false);
  const [pendingExitRouteName, setPendingExitRouteName] = useState(null);
  const [savedDraftSignature, setSavedDraftSignature] = useState(EMPTY_DRAFT_SIGNATURE);
  const handledDraftPromptRequestRef = useRef(null);
  const hasPostDraftRef = useRef(false);

  const currentDraftSignature = useMemo(
    () => getDraftSignature({ image, caption, imageFilter }),
    [caption, image, imageFilter],
  );
  const hasPostDraft = currentDraftSignature !== savedDraftSignature;

  useEffect(() => {
    hasPostDraftRef.current = hasPostDraft;
    navigation.setParams({ hasPostDraft });
  }, [hasPostDraft, navigation]);

  useEffect(() => {
    let isMounted = true;

    async function loadSavedDraft() {
      try {
        const savedDraft = await loadPostDraft();

        if (!isMounted || !savedDraft || hasPostDraftRef.current) {
          return;
        }

        if (savedDraft.draftImage) {
          setImage(savedDraft.draftImage);
        }

        setCaption(String(savedDraft.draft?.caption || ""));
        setBrightness(savedDraft.draftFilter.brightness);
        setContrast(savedDraft.draftFilter.contrast);
        setSavedDraftSignature(savedDraft.draftSignature);
        setStatus("Draft post dimuat.");
      } catch {
        if (isMounted) {
          setStatus(null);
        }
      }
    }

    loadSavedDraft();

    return () => {
      isMounted = false;
    };
  }, [setCaption, setBrightness, setContrast, setImage, setStatus]);

  const resetPostForm = useCallback(() => {
    setImage(null);
    setCaption("");
    setStatus(null);
    setBrightness(0);
    setContrast(1);
    setSavedDraftSignature(EMPTY_DRAFT_SIGNATURE);
    navigation.setParams({ hasPostDraft: false });
    clearPostDraft().catch(() => {});
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  }, [navigation, scrollRef, setCaption, setBrightness, setContrast, setImage, setStatus]);

  const closeDraftPrompt = useCallback(() => {
    setDraftPromptVisible(false);
    setPendingExitRouteName(null);
    navigation.setParams({
      draftPromptRequestId: undefined,
      pendingRouteName: undefined,
    });
  }, [navigation]);

  const openDraftPrompt = useCallback((nextRouteName = "Home") => {
    setPendingExitRouteName(nextRouteName);
    setDraftPromptVisible(true);
  }, []);

  const leavePostScreen = useCallback(() => {
    const nextRouteName = pendingExitRouteName || "Home";
    closeDraftPrompt();
    navigation.navigate(nextRouteName);
  }, [closeDraftPrompt, navigation, pendingExitRouteName]);

  const saveDraftAndLeave = useCallback(async () => {
    try {
      const savedDraft = await savePostDraft({ image, caption, imageFilter });

      if (savedDraft.draftImage) {
        setImage(savedDraft.draftImage);
      }

      setSavedDraftSignature(savedDraft.draftSignature);
      navigation.setParams({ hasPostDraft: false });
    } catch {
      setStatus("Draft gagal disimpan.");
      closeDraftPrompt();
      return;
    }

    leavePostScreen();
  }, [
    caption,
    closeDraftPrompt,
    image,
    imageFilter,
    leavePostScreen,
    navigation,
    setImage,
    setStatus,
  ]);

  const discardDraftAndLeave = useCallback(async () => {
    await clearPostDraft().catch(() => {});
    setImage(null);
    setCaption("");
    setStatus(null);
    setBrightness(0);
    setContrast(1);
    setSavedDraftSignature(EMPTY_DRAFT_SIGNATURE);
    navigation.setParams({ hasPostDraft: false });
    leavePostScreen();
  }, [
    leavePostScreen,
    navigation,
    setCaption,
    setBrightness,
    setContrast,
    setImage,
    setStatus,
  ]);

  useEffect(() => {
    const requestId = route?.params?.draftPromptRequestId;

    if (!requestId || handledDraftPromptRequestRef.current === requestId) {
      return;
    }

    handledDraftPromptRequestRef.current = requestId;
    openDraftPrompt(route?.params?.pendingRouteName || "Home");
  }, [openDraftPrompt, route?.params?.draftPromptRequestId, route?.params?.pendingRouteName]);

  useFocusEffect(
    useCallback(() => {
      const backSubscription = BackHandler.addEventListener("hardwareBackPress", () => {
        if (!hasPostDraftRef.current) {
          return false;
        }

        openDraftPrompt("Home");
        return true;
      });

      return () => backSubscription.remove();
    }, [openDraftPrompt]),
  );

  return {
    draftPromptVisible,
    closeDraftPrompt,
    saveDraftAndLeave,
    discardDraftAndLeave,
    resetPostForm,
  };
}
