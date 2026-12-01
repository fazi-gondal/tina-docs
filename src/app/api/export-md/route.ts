import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { type NextRequest, NextResponse } from "next/server";

const isDev = process.env.NODE_ENV === "development";
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

export async function POST(req: NextRequest) {
  const { content, filename } = await req.json();

  // Use /tmp instead of /public for vercel
  const dir = path.resolve(isDev ? "public" : "/tmp", "exports");
  if (typeof filename !== "string" || filename.length === 0) {
    return NextResponse.json({ error: "Invalid filename" }, { status: 400 });
  }

  const filePath = path.resolve(dir, filename);
  const relativePath = path.relative(dir, filePath);
  if (
    relativePath === "" ||
    relativePath === ".." ||
    relativePath.startsWith(`..${path.sep}`) ||
    path.isAbsolute(relativePath)
  ) {
    return NextResponse.json({ error: "Invalid filename" }, { status: 400 });
  }

  // Ensure all parent directories exist
  await mkdir(path.dirname(filePath), { recursive: true });

  await writeFile(filePath, content, "utf8");
  return NextResponse.json({ url: `${basePath}/api/exports/${filename}` });
}
