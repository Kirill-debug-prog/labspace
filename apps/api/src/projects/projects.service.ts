
import {
    BadRequestException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';
import { CreateProjectDto } from './dto/create-project.dto.js';
import { UpdateProjectDto } from './dto/update-project.dto.js';

@Injectable()
export class ProjectsService {
    constructor(private readonly prisma: PrismaService) { }

    // Получение всех проектов текущего пользователя.
    async findAll(userId: string) {
        return this.prisma.project.findMany({
            where: { ownerId: userId },
            orderBy: { updatedAt: 'desc' },
            include: {
                _count: {
                    select: { experiments: true },
                },
            },
        });
    }

    // Создание проекта.
    async create(userId: string, dto: CreateProjectDto) {
        return this.prisma.project.create({
            data: {
                name: dto.name,
                description: dto.description ?? '',
                ownerId: userId,
            },
            include: {
                _count: {
                    select: { experiments: true },
                },
            },
        });
    }

    // Получение одного проекта.
    async findOne(userId: string, projectId: string) {
        const project = await this.prisma.project.findFirst({
            where: {
                id: projectId,
                ownerId: userId,
            },
            include: {
                experiments: {
                    orderBy: { createdAt: 'desc' },
                },
                _count: {
                    select: { experiments: true },
                },
            },
        });

        if (!project) {
            throw new NotFoundException('Проект не найден');
        }

        return project;
    }

    // Редактирование проекта.
    async update(
        userId: string,
        projectId: string,
        dto: UpdateProjectDto,
    ) {
        if (
            dto.name === undefined &&
            dto.description === undefined
        ) {
            throw new BadRequestException(
                'Укажите данные для обновления проекта',
            );
        }

        await this.findOne(userId, projectId);

        return this.prisma.project.update({
            where: { id: projectId },
            data: {
                ...(dto.name !== undefined && { name: dto.name }),
                ...(dto.description !== undefined && {
                    description: dto.description,
                }),
            },
            include: {
                _count: {
                    select: { experiments: true },
                },
            },
        });
    }

    // Удаление проекта.
    async remove(userId: string, projectId: string) {
        await this.findOne(userId, projectId);

        await this.prisma.project.delete({
            where: { id: projectId },
        });

        return {
            message: 'Проект успешно удалён',
        };
    }
}
