import "server-only";
import cloudinary from "@/lib/uploadResume/cloudinary";

const LIFETIME_SECONDS = 5 * 60;

export interface ResumeAsset {
  publicId: string;
  /** "upload" is the public delivery type used before resumes became private. */
  type: "upload" | "private" | "authenticated";
}

/**
 * Identifies the stored file. The delivery type comes from the stored URL; so
 * does the public id for old rows. For raw files the public id keeps the
 * extension: it is everything after the signature and version segments.
 */
export function resumeAsset(
  resumeUrl: string,
  resumePublicId: string | null,
): ResumeAsset | null {
  const url = URL.parse(resumeUrl);
  const path = url?.hostname === "res.cloudinary.com" ? url.pathname : "";
  const match = path.match(
    /\/raw\/(upload|private|authenticated)\/(?:s--[^/]+--\/)?(?:v\d+\/)?(.+)$/,
  );
  if (!match) return null;

  return {
    publicId: resumePublicId ?? decodeURIComponent(match[2]!),
    type: match[1] as ResumeAsset["type"],
  };
}

/** False only when Cloudinary says the file is gone. */
export async function resumeExists({ publicId, type }: ResumeAsset) {
  try {
    await cloudinary.api.resource(publicId, { resource_type: "raw", type });
    return true;
  } catch (error) {
    const code = (error as { error?: { http_code?: number } }).error?.http_code;
    if (code === 404) return false;
    // This API is rate limited. Do not block viewing when the check fails.
    console.warn("[resume] could not check the stored file", code);
    return true;
  }
}

/** A signed download link that stops working after five minutes. */
export function signedResumeUrl({ publicId, type }: ResumeAsset): string {
  return cloudinary.utils.private_download_url(publicId, "", {
    resource_type: "raw",
    type,
    expires_at: Math.floor(Date.now() / 1000) + LIFETIME_SECONDS,
  });
}
