"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@jobbersoft/database";
import { applicationStatusSchema } from "@jobbersoft/shared";

export async function updateApplicationStatus(formData: FormData) {
  const id = formData.get("id");
  const parsed = applicationStatusSchema.safeParse({
    status: formData.get("status"),
  });

  if (typeof id !== "string" || !parsed.success) {
    return;
  }

  await prisma.application.update({
    where: { id },
    data: { status: parsed.data.status },
  });

  revalidatePath("/applications");
  revalidatePath(`/applications/${id}`);
}
