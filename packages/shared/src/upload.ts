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
