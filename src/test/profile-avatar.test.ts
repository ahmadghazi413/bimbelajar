import { describe, expect, it } from "vitest";
import { isProfilePhotoAllowed, PROFILE_PHOTO_MAX_BYTES } from "@/lib/profile-avatar";

describe("profile photo upload rules", () => {
  it("accepts JPEG, PNG, and WebP files up to 3 MB", () => {
    expect(isProfilePhotoAllowed({ type: "image/jpeg", size: PROFILE_PHOTO_MAX_BYTES })).toBe(true);
    expect(isProfilePhotoAllowed({ type: "image/png", size: 1024 })).toBe(true);
    expect(isProfilePhotoAllowed({ type: "image/webp", size: 1024 })).toBe(true);
  });

  it("rejects unsupported image types", () => {
    expect(isProfilePhotoAllowed({ type: "image/gif", size: 1024 })).toBe(false);
  });

  it("rejects files larger than 3 MB", () => {
    expect(isProfilePhotoAllowed({ type: "image/jpeg", size: PROFILE_PHOTO_MAX_BYTES + 1 })).toBe(false);
  });
});