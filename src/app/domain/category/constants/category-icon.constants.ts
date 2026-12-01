// keep in sync with CATEGORY_ICON_MAX_LENGTH in the frontend lib/category-icons
export const CATEGORY_ICON_MAX_LENGTH = 255;

// accepts "pack:IconName", "image:https://...", or an old bare key / emoji saved before icon libraries
export const CATEGORY_ICON_PATTERN =
  /^(?:[a-z0-9]{2,10}:[A-Za-z0-9]{1,60}|image:https?:\/\/\S+|[^:\s]{1,50})$/u;

export const CATEGORY_ICON_FORMAT_MESSAGE =
  'icon must be "pack:IconName", "image:<url>" or a legacy icon key';
