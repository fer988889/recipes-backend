import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

interface SerperImageResult {
  imageUrl?: string;
}

interface SerperImageResponse {
  images?: SerperImageResult[];
}

@Injectable()
export class SerperImageService {
  private readonly logger = new Logger(SerperImageService.name);
  private readonly apiKey: string;
  private readonly serperApiUrl = 'https://google.serper.dev/images';
  private readonly FALLBACK_IMAGE_URL =
    'https://images.unsplash.com/photo-1606326608606-aa0b62935f2b?q=80&w=2070&auto=format&fit=crop';

  constructor(private readonly configService: ConfigService) {
    this.apiKey = this.configService.getOrThrow<string>('SERPER_API_KEY');
  }

  async fetchImageForTopic(query: string): Promise<string> {
    try {
      const response = await fetch(this.serperApiUrl, {
        method: 'POST',
        headers: {
          'X-API-KEY': this.apiKey,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          q: query,
          num: 1,
        }),
      });

      if (!response.ok) {
        if (response.status === 429) {
          this.logger.warn(
            'Serper API rate limit exceeded. Using fallback image.',
          );
        } else {
          this.logger.error(
            `Serper API Error: ${response.status} ${response.statusText}`,
          );
        }
        return this.FALLBACK_IMAGE_URL;
      }

      const data = (await response.json()) as SerperImageResponse;

      const imageUrl = data.images?.[0]?.imageUrl;
      if (imageUrl) return imageUrl;

      this.logger.warn(
        `No images found for query: ${query}. Using fallback image.`,
      );
      return this.FALLBACK_IMAGE_URL;
    } catch (error: unknown) {
      this.logger.error(
        `Error fetching image from Serper API: ${error instanceof Error ? error.message : 'unknown error'}`,
      );
      return this.FALLBACK_IMAGE_URL;
    }
  }
}
