// "use client";

// import { Suspense, useState } from "react";
// import { useSearchParams } from "next/navigation";
// import {
//   Card,
//   CardContent,
//   CardDescription,
//   CardHeader,
//   CardTitle,
// } from "@/components/ui/card";
// import { Input } from "@/components/ui/input";
// import { Label } from "@/components/ui/label";
// import { Button } from "@/components/ui/button";
// import { Alert, AlertDescription } from "@/components/ui/alert";
// import { Separator } from "@/components/ui/separator";
// import { Loader2, FileText, CheckCircle2, Upload } from "lucide-react";

// // Only NEXT_PUBLIC_* variables are available in the browser.
// // If unset, this is "" and the request goes to /api/widget on the same origin.
// const HIREYOURWAY_ORIGIN = (
//   process.env.NEXT_PUBLIC_HIRE_YOUR_WAY ?? ""
// ).replace(/\/+$/, "");

// export default function EmbeddedFormPage() {
//   return (
//     <Suspense
//       fallback={
//         <div className="flex min-h-screen items-center justify-center">
//           <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
//         </div>
//       }
//     >
//       <EmbeddedForm />
//     </Suspense>
//   );
// }

// function EmbeddedForm() {
//   const searchParams = useSearchParams();

//   const widgetId = searchParams.get("widgetId");
//   const bridgeToken = searchParams.get("bridgeToken");
//   const parentOrigin = searchParams.get("parentOrigin");

//   const [submitting, setSubmitting] = useState(false);
//   const [submitted, setSubmitted] = useState(false);
//   const [error, setError] = useState<string | null>(null);
//   const [resumeFile, setResumeFile] = useState<File | null>(null);

//   function handleResumeChange(e: React.ChangeEvent<HTMLInputElement>) {
//     const file = e.target.files?.[0] ?? null;

//     if (!file) {
//       setResumeFile(null);
//       return;
//     }

//     // Client-side validation for better UX.
//     // Server-side validation is still required.
//     const isPdf =
//       file.type === "application/pdf" ||
//       file.name.toLowerCase().endsWith(".pdf");

//     if (!isPdf) {
//       setError("Please select a PDF file.");
//       e.target.value = "";
//       setResumeFile(null);
//       return;
//     }

//     setError(null);
//     setResumeFile(file);
//   }

//   async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
//     e.preventDefault();
//     setError(null);

//     if (!bridgeToken) {
//       setError("Missing authentication. Please restart the application.");
//       return;
//     }

//     if (!resumeFile) {
//       setError("Please upload your resume.");
//       return;
//     }

//     // Read the form before the inputs are disabled by the submitting state.
//     const formData = new FormData(e.currentTarget);

//     setSubmitting(true);

//     try {
//       const res = await fetch(`${HIREYOURWAY_ORIGIN}/api/formwidget`, {
//         method: "POST",
//         headers: {
//           Authorization: `Bearer ${bridgeToken}`,
//         },
//         body: formData,
//       });

//       let data: {
//         success?: boolean;
//         message?: string;
//       } = {};

//       try {
//         data = await res.json();
//       } catch {
//         data = {};
//       }

//       if (!res.ok || !data.success) {
//         setError(data.message ?? "Submission failed. Please try again.");
//         return;
//       }

//       setSubmitted(true);

//       // Notify only the expected parent origin.
//       if (parentOrigin) {
//         window.parent.postMessage(
//           { type: "HIRE_FLOW_SUBMITTED", widgetId },
//           parentOrigin,
//         );
//       } else {
//         console.warn("parentOrigin missing: parent page was not notified.");
//       }
//     } catch {
//       setError(
//         "Something went wrong. Please check your connection and try again.",
//       );
//     } finally {
//       setSubmitting(false);
//     }
//   }

//   if (submitted) {
//     return (
//       <div className="min-h-screen bg-muted/30 p-4 sm:p-6">
//         <div className="mx-auto flex min-h-[500px] max-w-md items-center justify-center">
//           <Card className="w-full shadow-sm">
//             <CardContent className="flex flex-col items-center px-6 py-12 text-center">
//               <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-green-100 text-green-600 dark:bg-green-950/40 dark:text-green-400">
//                 <CheckCircle2 className="h-8 w-8" />
//               </div>

//               <h2 className="text-xl font-semibold tracking-tight">
//                 Application submitted
//               </h2>

//               <p className="mt-2 max-w-sm text-sm text-muted-foreground">
//                 Thank you for applying. Your application has been received
//                 successfully.
//               </p>
//             </CardContent>
//           </Card>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="min-h-screen px-4 py-6 sm:px-6">
//       <div className="mx-auto max-w-xl">
//         <Card className="overflow-hidden border shadow-sm bg-transparent">
//           <CardHeader className="space-y-2 border-b bg-transparent">
//             <CardTitle className="text-xl font-semibold tracking-tight">
//               Apply for this position
//             </CardTitle>

//             <CardDescription>
//               Complete the form below to submit your application.
//             </CardDescription>
//           </CardHeader>

//           <CardContent className="p-6 sm:p-8 bg-transparent">
//             <form onSubmit={handleSubmit} className="space-y-6">
//               {/* Personal Information */}
//               <div className="space-y-1">
//                 <h3 className="text-sm font-semibold">Personal Information</h3>

//                 <p className="text-sm text-muted-foreground">
//                   Tell us a little about yourself.
//                 </p>
//               </div>

//               <div className="space-y-5">
//                 {/* Full Name */}
//                 <div className="space-y-2">
//                   <Label htmlFor="fullName">
//                     Full Name <span className="text-destructive">*</span>
//                   </Label>

//                   <Input
//                     id="fullName"
//                     name="fullName"
//                     placeholder="John Doe"
//                     autoComplete="name"
//                     required
//                     disabled={submitting}
//                   />
//                 </div>

//                 {/* Phone Number */}
//                 <div className="space-y-2">
//                   <Label htmlFor="phoneNumber">
//                     Phone Number <span className="text-destructive">*</span>
//                   </Label>

//                   <Input
//                     id="phoneNumber"
//                     name="phoneNumber"
//                     type="tel"
//                     placeholder="+91 98765 43210"
//                     autoComplete="tel"
//                     required
//                     disabled={submitting}
//                   />
//                 </div>
//               </div>

//               <Separator />

//               {/* Resume */}
//               <div className="space-y-4">
//                 <div className="space-y-1">
//                   <h3 className="text-sm font-semibold">Resume</h3>

//                   <p className="text-sm text-muted-foreground">
//                     Upload your latest resume in PDF format.
//                   </p>
//                 </div>

//                 <div
//                   className={`rounded-lg border border-dashed p-6 transition-colors ${
//                     resumeFile
//                       ? "border-primary/40 bg-primary/5"
//                       : "bg-muted/30"
//                   }`}
//                 >
//                   <div className="flex flex-col items-center justify-center text-center">
//                     <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-lg bg-background shadow-sm">
//                       {resumeFile ? (
//                         <CheckCircle2 className="h-6 w-6 text-green-600 dark:text-green-400" />
//                       ) : (
//                         <FileText className="h-6 w-6 text-muted-foreground" />
//                       )}
//                     </div>

//                     {resumeFile ? (
//                       <>
//                         <p className="max-w-full truncate px-4 text-sm font-medium">
//                           {resumeFile.name}
//                         </p>

//                         <p className="mt-1 text-xs text-muted-foreground">
//                           {(resumeFile.size / 1024 / 1024).toFixed(2)} MB
//                         </p>

//                         <Label
//                           htmlFor="resumeFile"
//                           className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-md border bg-background px-4 py-2 text-sm font-medium shadow-sm transition-colors hover:bg-accent hover:text-accent-foreground"
//                         >
//                           <Upload className="h-4 w-4" />
//                           Change PDF
//                         </Label>
//                       </>
//                     ) : (
//                       <>
//                         <p className="mb-1 text-sm font-medium">
//                           Upload your resume
//                         </p>

//                         <p className="mb-4 text-xs text-muted-foreground">
//                           PDF files only
//                         </p>

//                         <Label
//                           htmlFor="resumeFile"
//                           className="inline-flex cursor-pointer items-center gap-2 rounded-md border bg-background px-4 py-2 text-sm font-medium shadow-sm transition-colors hover:bg-accent hover:text-accent-foreground"
//                         >
//                           <Upload className="h-4 w-4" />
//                           Choose PDF
//                         </Label>
//                       </>
//                     )}

//                     <Input
//                       id="resumeFile"
//                       name="resumeFile"
//                       type="file"
//                       accept="application/pdf,.pdf"
//                       required
//                       disabled={submitting}
//                       className="sr-only"
//                       onChange={handleResumeChange}
//                     />
//                   </div>
//                 </div>
//               </div>

//               {/* Error */}
//               {error && (
//                 <Alert variant="destructive">
//                   <AlertDescription>{error}</AlertDescription>
//                 </Alert>
//               )}

//               {/* Submit */}
//               <Button
//                 type="submit"
//                 className="w-full"
//                 size="lg"
//                 disabled={submitting}
//               >
//                 {submitting ? (
//                   <>
//                     <Loader2 className="mr-2 h-4 w-4 animate-spin" />
//                     Submitting Application...
//                   </>
//                 ) : (
//                   "Submit Application"
//                 )}
//               </Button>

//               <p className="text-center text-xs text-muted-foreground">
//                 By submitting this application, you confirm that the information
//                 provided is accurate.
//               </p>
//             </form>
//           </CardContent>
//         </Card>
//       </div>
//     </div>
//   );
// }
"use client";

import { Suspense, useState } from "react";

import { useSearchParams } from "next/navigation";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { Input } from "@/components/ui/input";

import { Label } from "@/components/ui/label";

import { Button } from "@/components/ui/button";

import { Alert, AlertDescription } from "@/components/ui/alert";

import { Separator } from "@/components/ui/separator";
import { EMBED_SUBMITTED } from "@/lib/embed/events";

import { Loader2, FileText, CheckCircle2, Upload } from "lucide-react";

// Only NEXT_PUBLIC_* variables are available in the browser.

// If unset, this is "" and the request goes to /api/widget on the same origin.

const HIREYOURWAY_ORIGIN = (
  process.env.NEXT_PUBLIC_HIRE_YOUR_WAY ?? ""
).replace(/\/+$/, "");

export default function EmbeddedFormPage() {
  return (
    <Suspense
      fallback={
        <div className="flex w-full items-center justify-center bg-[#FBF8F3] p-6 sm:p-8">
          <Loader2 className="h-6 w-6 animate-spin text-[#5B4BFF]" />
        </div>
      }
    >
      <EmbeddedForm />
    </Suspense>
  );
}

function EmbeddedForm() {
  const searchParams = useSearchParams();

  const widgetId = searchParams.get("widgetId");

  const bridgeToken = searchParams.get("bridgeToken");


  const [submitting, setSubmitting] = useState(false);

  const [submitted, setSubmitted] = useState(false);

  const [error, setError] = useState<string | null>(null);

  const [resumeFile, setResumeFile] = useState<File | null>(null);

  function handleResumeChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] ?? null;

    if (!file) {
      setResumeFile(null);

      return;
    }

    // Client-side validation for better UX.

    // Server-side validation is still required.

    const isPdf =
      file.type === "application/pdf" ||
      file.name.toLowerCase().endsWith(".pdf");

    if (!isPdf) {
      setError("Please select a PDF file.");

      e.target.value = "";

      setResumeFile(null);

      return;
    }

    setError(null);

    setResumeFile(file);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setError(null);

    if (!bridgeToken) {
      setError("Missing authentication. Please restart the application.");

      return;
    }

    if (!resumeFile) {
      setError("Please upload your resume.");

      return;
    }

    // Read the form before the inputs are disabled by the submitting state.

    const formData = new FormData(e.currentTarget);

    setSubmitting(true);

    try {
      const res = await fetch(`${HIREYOURWAY_ORIGIN}/api/formwidget`, {
        method: "POST",

        headers: {
          Authorization: `Bearer ${bridgeToken}`,
        },

        body: formData,
      });

      let data: {
        success?: boolean;

        message?: string;
        parentOrigin?: string;
      } = {};

      try {
        data = await res.json();
      } catch {
        data = {};
      }

      if (!res.ok || !data.success) {
        setError(data.message ?? "Submission failed. Please try again.");

        return;
      }

      setSubmitted(true);

      // Notify only the expected parent origin.

      // The server returns the allowlisted origin it verified; the URL
      // parameter is not trusted as a message target.
      if (data.parentOrigin) {
        window.parent.postMessage(
          { type: EMBED_SUBMITTED, widgetId },
          data.parentOrigin,
        );
      } else {
        console.warn("parentOrigin missing: parent page was not notified.");
      }
    } catch {
      setError(
        "Something went wrong. Please check your connection and try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div className="w-full bg-[#FBF8F3] p-6 font-sans sm:p-8">
        <div className="mx-auto flex max-w-2xl items-center justify-center">
          <Card className="w-full rounded-3xl border border-[#E8E1D6] bg-[#FFFFFF] text-[#17142B] shadow-sm">
            <CardContent className="flex flex-col items-center px-6 py-12 text-center">
              <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-[#ECE9FF] text-[#5B4BFF]">
                <CheckCircle2 className="h-8 w-8" />
              </div>

              <h2 className="text-2xl font-bold tracking-tight text-[#17142B]">
                Application submitted
              </h2>

              <p className="mt-2 max-w-sm text-sm leading-relaxed text-[#6B6880]">
                Thank you for applying. Your application has been received
                successfully.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full bg-[#FBF8F3] p-6 font-sans sm:p-8">
      <div className="mx-auto max-w-2xl">
        <Card className="overflow-hidden rounded-3xl border border-[#E8E1D6] bg-[#FFFFFF] text-[#17142B] shadow-sm">
          <CardHeader className="flex flex-col gap-2 border-b border-[#E8E1D6] bg-[#FFFFFF] p-6 sm:p-8">
            <CardTitle className="text-2xl font-bold tracking-tight text-[#17142B] after:mt-3 after:block after:h-1 after:w-12 after:rounded-full after:bg-[#FF7A59] sm:text-3xl">
              Apply for this position
            </CardTitle>

            <CardDescription className="text-sm leading-relaxed text-[#6B6880]">
              Complete the form below to submit your application.
            </CardDescription>
          </CardHeader>

          <CardContent className="bg-[#FFFFFF] p-6 sm:p-8">
            <form onSubmit={handleSubmit} className="flex flex-col gap-6">
              {/* Personal Information */}

              <div className="flex flex-col gap-1">
                <h3 className="text-base font-semibold text-[#17142B]">
                  Personal Information
                </h3>

                <p className="text-sm leading-relaxed text-[#6B6880]">
                  Tell us a little about yourself.
                </p>
              </div>

              <div className="flex flex-col gap-5">
                {/* Full Name */}

                <div className="flex flex-col gap-2">
                  <Label
                    htmlFor="fullName"
                    className="text-sm font-medium text-[#17142B]"
                  >
                    Full Name <span className="text-[#E5484D]">*</span>
                  </Label>

                  <Input
                    id="fullName"
                    className="h-11 rounded-xl border border-[#E8E1D6] bg-[#FFFFFF] px-4 text-[#17142B] placeholder:text-[#6B6880] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B4BFF]"
                    name="fullName"
                    placeholder="John Doe"
                    autoComplete="name"
                    required
                    disabled={submitting}
                  />
                </div>

                {/* Phone Number */}

                <div className="flex flex-col gap-2">
                  <Label
                    htmlFor="phoneNumber"
                    className="text-sm font-medium text-[#17142B]"
                  >
                    Phone Number <span className="text-[#E5484D]">*</span>
                  </Label>

                  <Input
                    id="phoneNumber"
                    className="h-11 rounded-xl border border-[#E8E1D6] bg-[#FFFFFF] px-4 text-[#17142B] placeholder:text-[#6B6880] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B4BFF]"
                    name="phoneNumber"
                    type="tel"
                    placeholder="+91 98765 43210"
                    autoComplete="tel"
                    required
                    disabled={submitting}
                  />
                </div>
              </div>

              <Separator className="bg-[#E8E1D6]" />

              {/* Resume */}

              <div className="flex flex-col gap-4">
                <div className="flex flex-col gap-1">
                  <h3 className="text-base font-semibold text-[#17142B]">
                    Resume
                  </h3>

                  <p className="text-sm leading-relaxed text-[#6B6880]">
                    Upload your latest resume in PDF format.
                  </p>
                </div>

                <div
                  className={`rounded-3xl border border-dashed p-6 transition-colors ${
                    resumeFile
                      ? "border-[#5B4BFF] bg-[#ECE9FF]"
                      : "border-[#E8E1D6] bg-[#FBF8F3]"
                  }`}
                >
                  <div className="flex flex-col items-center justify-center text-center focus-within:[&>label]:ring-2 focus-within:[&>label]:ring-[#5B4BFF] focus-within:[&>label]:ring-offset-2">
                    <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#ECE9FF] text-[#5B4BFF]">
                      {resumeFile ? (
                        <CheckCircle2 className="h-6 w-6 text-[#5B4BFF]" />
                      ) : (
                        <FileText className="h-6 w-6 text-[#5B4BFF]" />
                      )}
                    </div>

                    {resumeFile ? (
                      <>
                        <p className="max-w-full truncate px-4 text-sm font-medium text-[#17142B]">
                          {resumeFile.name}
                        </p>

                        <p className="mt-1 text-sm text-[#6B6880]">
                          {(resumeFile.size / 1024 / 1024).toFixed(2)} MB
                        </p>

                        <Label
                          htmlFor="resumeFile"
                          className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#5B4BFF] bg-[#FFFFFF] px-5 py-2 text-sm font-medium text-[#5B4BFF] shadow-sm transition-colors hover:bg-[#ECE9FF]"
                        >
                          <Upload className="h-4 w-4" />
                          Change PDF
                        </Label>
                      </>
                    ) : (
                      <>
                        <p className="mb-1 text-sm font-medium text-[#17142B]">
                          Upload your resume
                        </p>

                        <p className="mb-4 text-sm text-[#6B6880]">
                          PDF files only
                        </p>

                        <Label
                          htmlFor="resumeFile"
                          className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#5B4BFF] bg-[#FFFFFF] px-5 py-2 text-sm font-medium text-[#5B4BFF] shadow-sm transition-colors hover:bg-[#ECE9FF]"
                        >
                          <Upload className="h-4 w-4" />
                          Choose PDF
                        </Label>
                      </>
                    )}

                    <Input
                      id="resumeFile"
                      name="resumeFile"
                      type="file"
                      accept="application/pdf,.pdf"
                      required
                      disabled={submitting}
                      className="sr-only"
                      onChange={handleResumeChange}
                    />
                  </div>
                </div>
              </div>

              {/* Error */}

              {error && (
                <Alert
                  variant="destructive"
                  className="rounded-2xl border border-[#F5C6C6] bg-[#FFF1F1] text-[#E5484D]"
                >
                  <AlertDescription className="text-[#E5484D]">
                    {error}
                  </AlertDescription>
                </Alert>
              )}

              {/* Submit */}

              <Button
                type="submit"
                className="w-full cursor-pointer rounded-full bg-[#5B4BFF] px-6 text-white shadow-[0_6px_16px_rgba(91,75,255,0.25)] transition duration-200 hover:bg-[#4A3BE6] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B4BFF] focus-visible:ring-offset-2 disabled:cursor-not-allowed"
                size="lg"
                disabled={submitting}
              >
                {submitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Submitting Application...
                  </>
                ) : (
                  "Submit Application"
                )}
              </Button>

              <p className="text-center text-sm leading-relaxed text-[#6B6880]">
                By submitting this application, you confirm that the information
                provided is accurate.
              </p>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
