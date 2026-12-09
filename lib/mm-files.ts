import { File, Paths } from "expo-file-system";
import * as LegacyFileSystem from "expo-file-system/legacy";
import * as Sharing from "expo-sharing";
import JSZip from "jszip";

export type ZipEntry = { name: string; content: string };

/** Write one Markdown file into the app cache. */
export function writeMarkdown(name: string, content: string): string {
  const file = new File(Paths.cache, name);
  if (file.exists) file.delete();
  file.create();
  file.write(content);
  return file.uri;
}

/** Create a real ZIP archive containing the manifest and every Markdown page. */
export async function writeZip(name: string, entries: ZipEntry[]): Promise<string> {
  const zip = new JSZip();
  for (const entry of entries) zip.file(entry.name, entry.content);
  const base64 = await zip.generateAsync({
    type: "base64",
    compression: "DEFLATE",
    compressionOptions: { level: 6 },
  });
  const uri = `${LegacyFileSystem.cacheDirectory}${name}`;
  await LegacyFileSystem.writeAsStringAsync(uri, base64, {
    encoding: LegacyFileSystem.EncodingType.Base64,
  });
  return uri;
}

/** Open the system share sheet for a file or archive. */
export async function shareFile(
  uri: string,
  title: string,
  mimeType = "text/markdown",
): Promise<void> {
  if (!(await Sharing.isAvailableAsync())) {
    throw new Error("Sharing is not available on this device");
  }
  await Sharing.shareAsync(uri, {
    mimeType,
    dialogTitle: title,
    UTI: mimeType === "application/zip" ? "public.zip-archive" : "net.daringfireball.markdown",
  });
}
