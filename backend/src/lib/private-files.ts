import ImageKit, { toFile } from "@imagekit/nodejs";
import { getEnv } from "../config/env";
import { Buffer } from "node:buffer";
import { createHmac } from "node:crypto";

const ENV = getEnv();
const client = new ImageKit({ privateKey: ENV.IMAGEKIT_PRIVATE_KEY });

type DetectedImage = { mime: string; ext: string };

// check the real bytes, not the header the browser claims
export const detectImage = (buffer: Buffer): DetectedImage | null => {
  if (
    buffer.length > 12 &&
    buffer[0] === 0xff &&
    buffer[1] === 0xd8 &&
    buffer[2] === 0xff
  ) {
    return { mime: "image/jpeg", ext: "jpg" };
  }
  if (
    buffer.length > 8 &&
    buffer
      .subarray(0, 8)
      .equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))
  ) {
    return { mime: "image/png", ext: "png" };
  }
  if (
    buffer.length > 12 &&
    buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
    buffer.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return { mime: "image/webp", ext: "webp" };
  }
  return null;
};

export const uploadPrivateFile = async (
  buffer: Buffer,
  fileName: string,
  mime: string,
) => {
  const result = await client.files.upload({
    file: await toFile(buffer, fileName, { type: mime }),
    fileName: fileName,
    folder: "/order-docs",
    useUniqueFileName: true,
    isPrivateFile: true,
  });
  if (!result.fileId || !result.filePath) {
    throw new Error("ImageKit upload failed");
  }
  return { fileId: result.fileId, filePath: result.filePath };
};

// a link that stops working after `expiresInSeconds`
export const signedFileUrl = (filePath: string, expiresInSeconds = 3600) => {
  const endpoint = `${ENV.IMAGEKIT_URL_ENDPOINT.replace(/\/+$/, "")}/`;
  const relative = filePath.replace(/^\/+/, "");
  const expires = Math.floor(Date.now() / 1000) + expiresInSeconds;
  const signature = createHmac("sha1", ENV.IMAGEKIT_PRIVATE_KEY)
    .update(`${relative}${expires}`)
    .digest("hex");
  return `${endpoint}${relative}?ik-t=${expires}&ik-s=${signature}`;
};
