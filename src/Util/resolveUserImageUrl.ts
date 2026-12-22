export const resolveUserImageUrl = (
  userImage: any,
  imageBaseUrl: string,
): string | null => {
  if (!userImage || typeof userImage !== "string") return null;
  const trimmed = userImage.trim();
  if (!trimmed || trimmed === "null" || trimmed === "undefined") return null;
  if (/^(https?:|blob:|data:)/i.test(trimmed)) {
    return trimmed;
  }
  const cleanBase = String(imageBaseUrl || "").replace(/\/+$/, "");
  const cleanPath = trimmed.replace(/^\/+/, "");
  return cleanBase ? `${cleanBase}/${cleanPath}` : cleanPath;
};
