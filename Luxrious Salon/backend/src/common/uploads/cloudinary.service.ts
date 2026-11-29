import { Injectable, Logger, ServiceUnavailableException } from '@nestjs/common';
import { v2 as cloudinary, type UploadApiResponse } from 'cloudinary';
import { AppConfig } from '../../config/app-config.service';

export interface UploadedImage {
  url: string;
  publicId: string;
  width: number;
  height: number;
}

/**
 * Stores photos in Cloudinary (Render's disk is wiped on every deploy, so photos can't live there).
 * If Cloudinary isn't configured yet, uploads return a clear "not configured" message.
 */
@Injectable()
export class CloudinaryService {
  private readonly logger = new Logger(CloudinaryService.name);

  constructor(private readonly config: AppConfig) {
    if (config.cloudinary) {
      cloudinary.config({
        cloud_name: config.cloudinary.cloudName,
        api_key: config.cloudinary.apiKey,
        api_secret: config.cloudinary.apiSecret,
        secure: true,
      });
    }
  }

  get isConfigured(): boolean {
    return this.config.cloudinary !== null;
  }

  async upload(file: Express.Multer.File, subfolder: 'services' | 'gallery'): Promise<UploadedImage> {
    const settings = this.config.cloudinary;
    if (!settings) {
      throw new ServiceUnavailableException('Photo uploads are not set up yet (Cloudinary settings are missing).');
    }

    const result = await new Promise<UploadApiResponse>((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: `${settings.folder}/${subfolder}`,
          resource_type: 'image',
          allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
          unique_filename: true,
          overwrite: false,
        },
        (error, response) => (error || !response ? reject(error ?? new Error('Empty Cloudinary response')) : resolve(response)),
      );
      stream.end(file.buffer);
    }).catch((error: unknown) => {
      this.logger.error(`Cloudinary upload failed: ${error instanceof Error ? error.message : String(error)}`);
      throw new ServiceUnavailableException('The photo could not be uploaded. Please try again.');
    });

    return { url: result.secure_url, publicId: result.public_id, width: result.width, height: result.height };
  }

  /** Deletes a photo from Cloudinary. Failures are logged but never block the admin's action. */
  async remove(publicId: string | null | undefined): Promise<void> {
    if (!publicId || !this.isConfigured) return;
    try {
      await cloudinary.uploader.destroy(publicId, { resource_type: 'image' });
    } catch (error) {
      this.logger.warn(`Could not delete Cloudinary image ${publicId}: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
}
