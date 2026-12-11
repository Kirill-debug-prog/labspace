import { Injectable } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service.js'

@Injectable()
export class UsersService  {
    constructor(private readonly prisma: PrismaService) { }

    //Создание пользователя
    // Хешь пароля сохроняется в БД, но не возвращается клиенту
    async create(data: {
        email: string;
        name: string;
        passwordHash: string;
    }) {
        return this.prisma.user.create({
            data,
            select: {
                id: true,
                email: true,
                name: true,
                createdAt: true,
            }
        })
    }

    //Поиск пользователя по email
    //Здесь passwordHash  нужен для проверки пароля
    async findByEmailForAuth(email: string) {
        return this.prisma.user.findUnique({
            where: { email },
        });
    }

    // Получение публичнеоц информации о пользователе
    async findPublicById(id: string) {
        return this.prisma.user.findUnique({
            where: { id },
            select: {
                id: true,
                email: true,
                name: true,
                createdAt: true,
            }
        })
    }
}
