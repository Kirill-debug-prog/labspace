
import {
    ConflictException,
    Injectable,
    UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as argon2 from 'argon2';

import { UsersService } from '../users/users.service.js';
import { RegisterDto } from './dto/register.dto.js';
import { LoginDto } from './dto/login.dto.js';

@Injectable()
export class AuthService {
    constructor(
        private readonly usersService: UsersService,
        private readonly jwtService: JwtService,
    ) { }

    // Регистрация нового пользователя.
    async register(dto: RegisterDto) {
        const email = dto.email.trim().toLowerCase();

        const existingUser =
            await this.usersService.findByEmailForAuth(email);

        if (existingUser) {
            throw new ConflictException(
                'Пользователь с таким email уже существует',
            );
        }

        // Хешируем пароль с использованием Argon2id.
        const passwordHash = await argon2.hash(dto.password, {
            type: argon2.argon2id,
        });

        const user = await this.usersService.create({
            email,
            name: dto.name,
            passwordHash,
        });

        const accessToken = await this.createToken(user.id);

        return {
            user,
            accessToken,
        };
    }

    // Авторизация существующего пользователя.
    async login(dto: LoginDto) {
        const email = dto.email.trim().toLowerCase();

        const user =
            await this.usersService.findByEmailForAuth(email);

        if (!user) {
            throw new UnauthorizedException('Неверный email или пароль');
        }

        const isPasswordValid = await argon2.verify(
            user.passwordHash,
            dto.password,
        );

        if (!isPasswordValid) {
            throw new UnauthorizedException('Неверный email или пароль');
        }

        const publicUser = await this.usersService.findPublicById(
            user.id,
        );

        if (!publicUser) {
            throw new UnauthorizedException();
        }

        const accessToken = await this.createToken(user.id);

        return {
            user: publicUser,
            accessToken,
        };
    }

    // Создание JWT.
    private async createToken(userId: string): Promise<string> {
        return this.jwtService.signAsync({
            sub: userId,
        });
    }

    async getCurrentUser(userId: string) {
        const user = await this.usersService.findPublicById(userId);

        if (!user) {
            throw new UnauthorizedException('Пользователь не найден');
        }

        return user;
    }
}
