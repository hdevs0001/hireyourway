import "server-only";
import cloudinary from "@/lib/uploadResume/cloudinary";

const LIFETIME_SECONDS = 5 * 60;

/**
 * A signed, expiring download link for a stored resume, or null when the stored
 * URL is not a raw Cloudinary upload. For raw files the public id keeps the
 * extension, so it is everything after the version segment.
 */
export function signedResumeUrl(resumeUrl: string): string | null {
  const url = URL.parse(resumeUrl);
  const path = url?.hostname === "res.cloudinary.com" ? url.pathname : "";
  const publicId = path.match(/\/raw\/upload\/(?:v\d+\/)?(.+)$/)?.[1];
  if (!publicId) return null;

  return cloudinary.utils.private_download_url(decodeURIComponent(publicId), "", {
    resource_type: "raw",
    type: "upload",
    expires_at: Math.floor(Date.now() / 1000) + LIFETIME_SECONDS,
  });
}
