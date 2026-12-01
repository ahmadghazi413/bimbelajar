export const PROFILE_PHOTO_MAX_BYTES = 3 * 1024 * 1024;
export const PROFILE_PHOTO_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;

export function isProfilePhotoAllowed(file: { type: string; size: number }) {
  return PROFILE_PHOTO_MIME_TYPES.some((type) => type === file.type) && file.size <= PROFILE_PHOTO_MAX_BYTES;
}