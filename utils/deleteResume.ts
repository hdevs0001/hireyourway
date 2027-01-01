import cloudinary from "@/lib/uploadResume/cloudinary";

export default async function deleteResume(publicId: string) {
  const result = await cloudinary.uploader.destroy(publicId, {
    resource_type: "raw",
    type: "private",
  });

  if (result.result !== "ok") {
    throw new Error(
      `Failed to delete resume from Cloudinary: ${result.result}`,
    );
  }

  return result;
}
