import { readFile } from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@jobbersoft/database";
import { getUploadDir } from "@jobbersoft/shared";

type Props = { params: Promise<{ id: string }> };

function contentTypeForPath(filePath: string): string {
  const ext = path.extname(filePath).toLowerCase();
  switch (ext) {
    case ".ogg":
      return "audio/ogg";
    case ".m4a":
    case ".mp4":
      return "audio/mp4";
    case ".mp3":
      return "audio/mpeg";
    case ".wav":
      return "audio/wav";
    default:
      return "audio/webm";
  }
}

export async function GET(_request: Request, { params }: Props) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const application = await prisma.application.findUnique({ where: { id } });

  if (!application?.audioRecordingPath) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  try {
    const fullPath = path.join(getUploadDir(), application.audioRecordingPath);
    const buffer = await readFile(fullPath);
    const filename = path.basename(application.audioRecordingPath);

    return new NextResponse(buffer, {
      headers: {
        "Content-Type": contentTypeForPath(application.audioRecordingPath),
        "Content-Disposition": `inline; filename="${application.firstName}-${application.lastName}-${filename}"`,
      },
    });
  } catch {
    return NextResponse.json({ error: "File not found" }, { status: 404 });
  }
}
