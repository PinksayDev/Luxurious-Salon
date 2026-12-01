import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import { AppModule } from './app.module';
import { AppConfig } from './config/app-config.service';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  const config = app.get(AppConfig);

  // Every route starts with /api (e.g. /api/health), matching the frontend's /api forwarding.
  app.setGlobalPrefix('api');

  // Number of proxies in front of the server, so rate limits see each visitor's real IP.
  // Locally 1; on Render behind Vercel's /api forwarding, 2 (see docs/environment-variables.md).
  app.set('trust proxy', config.trustProxyHops);

  // Standard security headers, and reading of the admin login cookie.
  app.use(helmet());
  app.use(cookieParser());

  // Only the website addresses listed in CORS_ORIGINS may call this API from a browser.
  app.enableCors({ origin: config.corsOrigins, credentials: true });

  // Validation, response format, error format and rate limiting are set up in AppModule.
  app.enableShutdownHooks();

  // Render provides PORT automatically; 3002 is the local development port.
  await app.listen(config.port, '0.0.0.0');
}

void bootstrap();
