"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@jobbersoft/database";
import { jobFormSchema, slugify } from "@jobbersoft/shared";

export type JobActionState = {
  errors?: Record<string, string>;
  message?: string;
};

function parseJobForm(formData: FormData) {
  return jobFormSchema.safeParse({
    title: formData.get("title"),
    slug: formData.get("slug") || slugify(String(formData.get("title") ?? "")),
    department: formData.get("department"),
    location: formData.get("location"),
    employmentType: formData.get("employmentType"),
    descriptionMd: formData.get("descriptionMd"),
    status: formData.get("status"),
  });
}

export async function createJob(
  _prev: JobActionState,
  formData: FormData,
): Promise<JobActionState> {
  const parsed = parseJobForm(formData);
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    parsed.error.issues.forEach((i) => {
      const k = i.path[0];
      if (typeof k === "string") errors[k] = i.message;
    });
    return { errors };
  }

  const data = parsed.data;
  const existing = await prisma.job.findUnique({ where: { slug: data.slug } });
  if (existing) {
    return { errors: { slug: "This slug is already in use" } };
  }

  await prisma.job.create({
    data: {
      ...data,
      publishedAt: data.status === "OPEN" ? new Date() : null,
    },
  });

  revalidatePath("/jobs");
  redirect("/jobs");
}

export async function updateJob(
  id: string,
  _prev: JobActionState,
  formData: FormData,
): Promise<JobActionState> {
  const parsed = parseJobForm(formData);
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    parsed.error.issues.forEach((i) => {
      const k = i.path[0];
      if (typeof k === "string") errors[k] = i.message;
    });
    return { errors };
  }

  const data = parsed.data;
  const existing = await prisma.job.findFirst({
    where: { slug: data.slug, NOT: { id } },
  });
  if (existing) {
    return { errors: { slug: "This slug is already in use" } };
  }

  const current = await prisma.job.findUnique({ where: { id } });
  let publishedAt = current?.publishedAt ?? null;
  if (data.status === "OPEN" && !publishedAt) {
    publishedAt = new Date();
  }

  await prisma.job.update({
    where: { id },
    data: { ...data, publishedAt },
  });

  revalidatePath("/jobs");
  revalidatePath(`/jobs/${id}/edit`);
  redirect("/jobs");
}

export async function deleteJob(id: string) {
  await prisma.job.delete({ where: { id } });
  revalidatePath("/jobs");
  redirect("/jobs");
}
