import { NextRequest, NextResponse } from "next/server";
import { uploadResume } from "@/lib/uploadResume/file";
import getApplicatonData from "@/utils/getApplicationData";
import resumeValidation from "@/utils/resumeValidation";
import { ApiError } from "@/lib/error/files";
import deleteResume from "@/utils/deleteResume";
import { verifyBridgeToken } from "@/lib/candidatesession/file";
import { prisma } from "@/lib/prisma";
import { requireOpenApplication } from "@/lib/embed/application";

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

    // Only the Redis session decides what is applied to; the request body
    // supplies the applicant's details and resume, nothing else.
    const verified = { ...session, candidateId: session.candidateId };
    const { candidateId, companyId, jobId } = verified;

    // Fail before uploading if the job or widget has been switched off.
    await requireOpenApplication(prisma, verified);

    const formData = await req.formData();
    const parsed = getApplicatonData(formData);

    const verifiedResume = resumeValidation(parsed.resumeFile);
    const upload = await uploadResume(verifiedResume);

    try {
      await prisma.$transaction(async (tx) => {
        // Checked again: the upload took time.
        const widgetPk = await requireOpenApplication(tx, verified);
        await tx.candidate.update({
          where: { id: candidateId },
          data: { phone: parsed.phoneNumber, name: parsed.fullName },
        });
        await tx.application.create({
          data: {
            candidateId,
            companyId,
            widgetId: widgetPk,
            jobId,
            resumeUrl: upload.secure_url,
            resumePublicUrl: upload.url,
            resumePublicId: upload.public_id,
            resumeFileName: verifiedResume.name.slice(-200),
          },
        });
      });

      // Re-enable when the queue is ready (assign the result to
      // `const application = await tx.application.create(...)` above first):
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
      {
        success: true,
        message: "Application submitted successfully",
        parentOrigin: session.parentOrigin,
      },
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
