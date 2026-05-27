const DEFAULT_BRIGHTNESS = 0;
const DEFAULT_CONTRAST = 1;

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function getNumber(value, fallback) {
  const numericValue = Number(value);
  return Number.isFinite(numericValue) ? numericValue : fallback;
}

export function getImageFilterValues(imageFilter) {
  return {
    brightness: clamp(getNumber(imageFilter?.brightness, DEFAULT_BRIGHTNESS), -0.35, 0.35),
    contrast: clamp(getNumber(imageFilter?.contrast, DEFAULT_CONTRAST), 0.6, 1.6),
  };
}

export function createImageFilterStyle(imageFilter) {
  const { brightness, contrast } = getImageFilterValues(imageFilter);

  if (brightness === DEFAULT_BRIGHTNESS && contrast === DEFAULT_CONTRAST) {
    return null;
  }

  return {
    filter: [{ brightness: clamp(1 + brightness, 0, 2) }, { contrast }],
  };
}

export function getPostImageFilterStyle(post) {
  return createImageFilterStyle(post?.imageFilter);
}
