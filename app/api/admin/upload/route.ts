import { badRequest, handleApiError, ok } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth";
import {
  isCloudinaryConfigured,
  uploadBufferToCloudinary,
} from "@/lib/cloudinary";

export async function POST(request: Request) {
  try {
    await requireAdmin();

    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    if (!file) {
      return badRequest("No file provided.");
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    if (isCloudinaryConfigured()) {
      if (file.size > 10 * 1024 * 1024) {
        return badRequest("File must be smaller than 10 MB.");
      }
      const url = await uploadBufferToCloudinary(buffer, "svarna/products");
      return ok({ url, storage: "cloudinary" }, "Uploaded to Cloudinary");
    }

    // Read-only / serverless-safe fallback when Cloudinary env keys are not yet configured
    if (file.size > 1.5 * 1024 * 1024) {
      return badRequest(
        "Cloudinary is not configured. Please use an image under 1.5 MB or configure CLOUDINARY_* keys."
      );
    }

    const mime = file.type || "image/jpeg";
    const base64 = buffer.toString("base64");
    const dataUrl = `data:${mime};base64,${base64}`;

    return ok(
      { url: dataUrl, storage: "inline" },
      "Image attached! (Add CLOUDINARY_* keys in .env.local / Vercel for CDN hosting)"
    );
  } catch (err) {
    return handleApiError(err);
  }
}
