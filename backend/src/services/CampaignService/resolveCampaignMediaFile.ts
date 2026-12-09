import path from "path";

// Formato gerado pelo upload: <Date.now()>-<randomUUID()><extname>
const MEDIA_FILE_NAME =
  /^\d{13}-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}(\.[A-Za-z0-9_+-]{1,16})?$/i;

// Devolve o caminho absoluto da mídia gravada na campanha, ou null quando o
// nome não segue o formato do upload ou sai da pasta public.
const resolveCampaignMediaFile = (mediaPath: unknown): string | null => {
  if (typeof mediaPath !== "string" || !mediaPath) return null;
  if (
    mediaPath.includes("/") ||
    mediaPath.includes("\\") ||
    mediaPath.includes("..") ||
    mediaPath.includes("\0")
  ) {
    return null;
  }
  if (!MEDIA_FILE_NAME.test(mediaPath)) return null;

  const publicDir = path.resolve("public");
  const filePath = path.resolve(publicDir, mediaPath);
  if (!filePath.startsWith(publicDir + path.sep)) return null;

  return filePath;
};

export default resolveCampaignMediaFile;
