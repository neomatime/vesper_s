import { type INestApplication, VersioningType } from '@nestjs/common';
import { API_PREFIX, API_VERSION } from '@vesper-s/shared-types';

/**
 * Applies HTTP conventions shared by the running server and the e2e tests:
 * every route is served under `/api/v{n}/…` (URI versioning, default v1).
 */
export function configureApp(app: INestApplication, corsOrigins: string[]): INestApplication {
  app.setGlobalPrefix(API_PREFIX);
  app.enableVersioning({ type: VersioningType.URI, defaultVersion: API_VERSION });
  app.enableCors({ origin: corsOrigins, credentials: true });
  app.enableShutdownHooks();
  return app;
}
