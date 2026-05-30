import path from "path";

export function getUploadDir(): string {
  if (process.env.UPLOAD_DIR) {
    return path.resolve(process.env.UPLOAD_DIR);
  }
  return path.join(process.cwd(), "..", "..", "uploads");
}

export function resumeStorageKey(applicationId: string): string {
  return path.join("applications", applicationId, "resume.pdf");
}

export function audioStorageKey(applicationId: string, ext = "webm"): string {
  const safeExt = ext.replace(/[^a-z0-9]/gi, "") || "webm";
  return path.join("applications", applicationId, `introduction.${safeExt}`);
}
