
import {
    CanActivate,
    ExecutionContext,
    Injectable,
    UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { Request } from 'express';

import { JwtPayload } from '../interfaces/jwt-payload.interface.js';

type AuthenticatedRequest = Request & {
    cookies?: Record<string, string>;
    user?: JwtPayload;
};

@Injectable()
export class JwtAuthGuard implements CanActivate {
    constructor(private readonly jwtService: JwtService) { }

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const request =
            context.switchToHttp().getRequest<AuthenticatedRequest>();

        const cookieToken = request.cookies?.['labspace_access_token'];

        const authorization = request.headers.authorization;
        const bearerToken = authorization?.match(/^Bearer\s+(.+)$/i)?.[1];

        const token = cookieToken ?? bearerToken;

        if (!token) {
            throw new UnauthorizedException('Требуется авторизация');
        }

        let payload: JwtPayload;

        try {
            payload = await this.jwtService.verifyAsync<JwtPayload>(token);
        } catch {
            throw new UnauthorizedException(
                'Недействительный или просроченный токен',
            );
        }

        if (!payload.sub) {
            throw new UnauthorizedException('Некорректный токен');
        }

        request.user = payload;

        return true;
    }
}
