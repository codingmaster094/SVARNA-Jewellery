import { badRequest, handleApiError, ok } from "@/lib/api-response";
import { requireUser } from "@/lib/auth";
import { addressSchema } from "@/lib/validators/auth";

export async function GET() {
  try {
    const user = await requireUser();
    return ok({ addresses: user.addresses });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const body = await request.json();
    const parsed = addressSchema.parse(body);

    if (parsed.isDefault || user.addresses.length === 0) {
      user.addresses.forEach((addr) => {
        addr.isDefault = false;
      });
      parsed.isDefault = true;
    }

    user.addresses.push(parsed);
    await user.save();

    return ok({ addresses: user.addresses }, "Address added");
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(request: Request) {
  try {
    const user = await requireUser();
    const body = (await request.json()) as { id?: string };
    if (!body.id) return badRequest("Address ID is required");

    let found = false;
    user.addresses.forEach((addr) => {
      if (addr._id?.toString() === body.id) {
        addr.isDefault = true;
        found = true;
      } else {
        addr.isDefault = false;
      }
    });

    if (!found) return badRequest("Address not found");
    await user.save();

    return ok({ addresses: user.addresses }, "Default address updated");
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(request: Request) {
  try {
    const user = await requireUser();
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) return badRequest("Address ID is required");

    user.addresses = user.addresses.filter(
      (addr) => addr._id?.toString() !== id
    );
    await user.save();

    return ok({ addresses: user.addresses }, "Address removed");
  } catch (err) {
    return handleApiError(err);
  }
}
