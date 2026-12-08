import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module.js';
import { User } from './user.entity.js';
import { UsersController } from './users.controller.js';

@Module({ imports: [TypeOrmModule.forFeature([User]), AuthModule], controllers: [UsersController] })
export class UsersModule {}
