import { NextRequest, NextResponse } from "next/server";
import { uploadResume } from "@/lib/uploadResume/file";
import getApplicatonData from "@/utils/getApplicationData";
import resumeValidation from "@/utils/resumeValidation";
import { ApiError } from "@/lib/error/files";
import deleteResume from "@/utils/deleteResume";
import { verifyBridgeToken } from "@/lib/candidatesession/file";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const authHeader = req.headers.get("authorization");
    const token = authHeader?.replace(/^Bearer\s+/i, "").trim();
    if (!token) {
      throw new ApiError(401, "Not authenticated");
    }

    const session = await verifyBridgeToken(token);
    if (!session || !session.candidateId) {
      throw new ApiError(401, "Invalid or expired authentication");
    }

    // session.widgetId is the INTERNAL Widget.id
    const { candidateId, companyId, widgetId, jobId } = session;
    const widget = await prisma.widget.findFirst({
      where: { widgetId, companyId }, // search the public ID, within this company
      select: { id: true, isActive: true },
    });

    if (!widget || !widget.isActive) {
      throw new ApiError(404, "Widget no longer available");
    }
    const formData = await req.formData();
    const parsed = getApplicatonData(formData);

    const verifiedResume = resumeValidation(parsed.resumeFile);
    const upload = await uploadResume(verifiedResume);

    try {
      await prisma.candidate.update({
        where: { id: candidateId },
        data: { phone: parsed.phoneNumber, name: parsed.fullName },
      });

      await prisma.application.create({
        data: {
          candidateId,
          companyId,
          widgetId: widget.id,
          jobId,
          resumeUrl: upload.secure_url,
          resumePublicUrl: upload.url,
        },
      });

      // Re-enable when the queue is ready (assign the result to
      // `const application = await prisma.application.create(...)` above first):
      // await resumeQueue.add("process-resume", {
      //   applicationId: application.id,
      //   candidateId,
      //   resumeUrl: application.resumeUrl,
      //   companyId,
      // });
    } catch (error) {
      try {
        await deleteResume(upload.public_id);
      } catch (deleteError) {
        console.error("Failed to delete orphaned resume:", deleteError);
      }
      throw error;
    }

    return NextResponse.json(
      { success: true, message: "Application submitted successfully" },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof ApiError) {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: error.status },
      );
    }
    console.error(error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 },
    );
  }
}
