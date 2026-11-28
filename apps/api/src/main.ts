import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { configureApp } from './common/configure-app.js';
import type { Env } from './config/env.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const config = app.get<ConfigService<Env, true>>(ConfigService);

  configureApp(app, config.get('API_CORS_ORIGINS', { infer: true }));

  const port = config.get('API_PORT', { infer: true });
  await app.listen(port);
  Logger.log(`VESPER S API listening on http://localhost:${port}/api/v1`, 'Bootstrap');
}

await bootstrap();
