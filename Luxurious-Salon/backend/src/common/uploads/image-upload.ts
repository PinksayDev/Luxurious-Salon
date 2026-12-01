import { BadRequestException } from '@nestjs/common';
import type { MulterOptions } from '@nestjs/platform-express/multer/interfaces/multer-options.interface';
import { ALLOWED_IMAGE_TYPES, MAX_UPLOAD_BYTES } from '../constants';

/**
 * Upload limits for photo uploads: one file, max 5 MB, JPEG/PNG/WebP only.
 * Files are kept in memory (never written to the server's disk) and sent straight to Cloudinary.
 */
export const imageUploadOptions: MulterOptions = {
  limits: { fileSize: MAX_UPLOAD_BYTES, files: 1, fields: 10 },
  fileFilter: (_req, file, callback) => {
    if ((ALLOWED_IMAGE_TYPES as readonly string[]).includes(file.mimetype)) return callback(null, true);
    callback(new BadRequestException('Please upload a JPEG, PNG or WebP image.'), false);
  },
};

/**
 * Checks the file's actual content, not just its name or claimed type —
 * a renamed .exe or script will not pass.
 */
export function assertRealImage(file: Express.Multer.File | undefined): asserts file is Express.Multer.File {
  if (!file) throw new BadRequestException('Please choose an image to upload.');
  const bytes = file.buffer;
  const isJpeg = bytes.length > 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  const isPng = bytes.length > 8 && bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  const isWebp = bytes.length > 12 && bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP';
  if (!isJpeg && !isPng && !isWebp) {
    throw new BadRequestException('This file is not a valid JPEG, PNG or WebP image.');
  }
}
