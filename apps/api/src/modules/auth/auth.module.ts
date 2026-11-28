import { Module } from '@nestjs/common';

/**
 * Sign-in, sign-up, email verification, password reset and Google / Apple sign-in. Issues sessions consumed by web and mobile.
 *
 * Module boundary only. Controllers, services and persistence are added when this
 * capability is implemented — see docs/Architecture.md and docs/API-Contracts.md.
 */
@Module({})
export class AuthModule {}
