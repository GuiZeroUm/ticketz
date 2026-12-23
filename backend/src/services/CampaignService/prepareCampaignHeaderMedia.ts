import { spawn } from "child_process";
import { randomUUID } from "crypto";
import fs from "fs";
import path from "path";
import ffmpegPath from "@ffmpeg-installer/ffmpeg";
import mime from "mime-types";
import sharp from "sharp";
import AppError from "../../errors/AppError";
import { logger } from "../../utils/logger";

// Limites da Cloud API para cabecalho de template.
const IMAGE_LIMIT = 5 * 1024 * 1024;
const VIDEO_LIMIT = 16 * 1024 * 1024;
const TRANSCODE_TIMEOUT_MS = 5 * 60 * 1000;

export interface HeaderMedia {
  headerType: "IMAGE" | "VIDEO";
  mediaPath: string;
  mediaName: string;
  mimetype: string;
  content: Buffer;
}

const publicFile = (name: string): string => path.resolve("public", name);

const renamed = (name: string, extension: string): string =>
  `${path.basename(name, path.extname(name)) || "midia"}${extension}`;

const transcode = (input: string, output: string): Promise<void> =>
  new Promise((resolve, reject) => {
    const child = spawn(ffmpegPath.path, [
      "-y",
      "-i",
      input,
      "-vf",
      "scale='min(1280,iw)':-2",
      "-c:v",
      "libx264",
      "-preset",
      "veryfast",
      "-crf",
      "27",
      "-pix_fmt",
      "yuv420p",
      "-c:a",
      "aac",
      "-b:a",
      "96k",
      "-movflags",
      "+faststart",
      output
    ]);
    // Sem consumir o stderr o ffmpeg trava quando o buffer do pipe enche.
    child.stderr.resume();
    const timer = setTimeout(() => child.kill("SIGKILL"), TRANSCODE_TIMEOUT_MS);
    child.on("error", error => {
      clearTimeout(timer);
      reject(error);
    });
    child.on("close", code => {
      clearTimeout(timer);
      if (code === 0) resolve();
      else reject(new Error(`ffmpeg exited with ${code}`));
    });
  });

const prepareImage = async (
  mediaPath: string,
  mediaName: string,
  mimetype: string
): Promise<HeaderMedia> => {
  const original = fs.readFileSync(publicFile(mediaPath));

  if (
    ["image/jpeg", "image/png"].includes(mimetype) &&
    original.length <= IMAGE_LIMIT
  ) {
    return {
      headerType: "IMAGE",
      mediaPath,
      mediaName,
      mimetype,
      content: original
    };
  }

  // WEBP (o formato em que o WhatsApp Web salva fotos), HEIC, GIF ou arquivo
  // grande demais: a Meta so aceita JPG/PNG de ate 5 MB.
  const content = await sharp(original)
    .rotate()
    .resize({
      width: 1600,
      height: 1600,
      fit: "inside",
      withoutEnlargement: true
    })
    .flatten({ background: "#ffffff" })
    .jpeg({ quality: 88 })
    .toBuffer();

  if (content.length > IMAGE_LIMIT) {
    throw new AppError("ERR_CAMPAIGN_MEDIA_TOO_LARGE", 400);
  }

  const target = `${Date.now()}-${randomUUID()}.jpg`;
  fs.writeFileSync(publicFile(target), new Uint8Array(content));
  return {
    headerType: "IMAGE",
    mediaPath: target,
    mediaName: renamed(mediaName, ".jpg"),
    mimetype: "image/jpeg",
    content
  };
};

const prepareVideo = async (
  mediaPath: string,
  mediaName: string,
  mimetype: string
): Promise<HeaderMedia> => {
  const original = fs.readFileSync(publicFile(mediaPath));

  // "avc1" e a marca do H.264 dentro do MP4. Video de iPhone costuma ser HEVC,
  // que a Meta aceita no upload e depois nao entrega.
  if (
    mimetype === "video/mp4" &&
    original.length <= VIDEO_LIMIT &&
    original.includes("avc1")
  ) {
    return {
      headerType: "VIDEO",
      mediaPath,
      mediaName,
      mimetype,
      content: original
    };
  }

  const target = `${Date.now()}-${randomUUID()}.mp4`;
  await transcode(publicFile(mediaPath), publicFile(target));
  const content = fs.readFileSync(publicFile(target));

  if (content.length > VIDEO_LIMIT) {
    fs.unlinkSync(publicFile(target));
    throw new AppError("ERR_CAMPAIGN_MEDIA_TOO_LARGE", 400);
  }

  return {
    headerType: "VIDEO",
    mediaPath: target,
    mediaName: renamed(mediaName, ".mp4"),
    mimetype: "video/mp4",
    content
  };
};

// Deixa a midia da campanha no formato que a Meta aceita no cabecalho.
const prepareCampaignHeaderMedia = async (
  mediaPath: string,
  mediaName: string
): Promise<HeaderMedia> => {
  if (!fs.existsSync(publicFile(mediaPath))) {
    throw new AppError("ERR_CAMPAIGN_MEDIA_MISSING", 400);
  }

  const name = mediaName || mediaPath;
  const mimetype = mime.lookup(name) || mime.lookup(mediaPath) || "";

  try {
    if (mimetype.startsWith("image/")) {
      return await prepareImage(mediaPath, name, mimetype);
    }
    if (mimetype.startsWith("video/")) {
      return await prepareVideo(mediaPath, name, mimetype);
    }
  } catch (error) {
    if (error instanceof AppError) throw error;
    logger.warn(
      { message: (error as Error)?.message, mimetype },
      "Could not convert campaign media"
    );
    throw new AppError("ERR_CAMPAIGN_MEDIA_INVALID", 400);
  }

  throw new AppError("ERR_CAMPAIGN_MEDIA_INVALID", 400);
};

export default prepareCampaignHeaderMedia;
