import {
    Injectable,
    NotFoundException,
    BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateExperimentDto } from './dto/create-experiment.dto.js';
import { UpdateExperimentDto } from './dto/update-experiment.dto.js';

@Injectable()
export class ExperimentsService {
    constructor(private readonly prisma: PrismaService) { }

    // Получение всех экспериментов проекта
    async findAll(userId: string, projectId: string) {
        const project = await this.prisma.project.findFirst({
            where: {
                id: projectId,
                ownerId: userId,
            },
        });

        if (!project) {
            throw new NotFoundException('Проект не найден');
        }

        return this.prisma.experiment.findMany({
            where: { projectId },
            orderBy: { createdAt: 'desc' },
        });
    }

    // Создание эксперимента
    async create(
        userId: string,
        projectId: string,
        dto: CreateExperimentDto,
    ) {
        const project = await this.prisma.project.findFirst({
            where: {
                id: projectId,
                ownerId: userId,
            },
        });

        if (!project) {
            throw new NotFoundException('Проект не найден');
        }

        return this.prisma.experiment.create({
            data: {
                name: dto.name.trim(),
                description: dto.description?.trim() ?? '',
                status: dto.status ?? 'Draft',
                parameters: dto.parameters ?? undefined,
                projectId,
            },
        });
    }

    // Получение одного эксперимента
    async findOne(userId: string, experimentId: string) {
        const experiment = await this.prisma.experiment.findFirst({
            where: {
                id: experimentId,
                project: {
                    ownerId: userId,
                },
            },
        });

        if (!experiment) {
            throw new NotFoundException('Эксперимент не найден');
        }

        return experiment;
    }

    // Редактирование эксперимента
    async update(
        userId: string,
        experimentId: string,
        dto: UpdateExperimentDto,
    ) {
        if (
            dto.name === undefined &&
            dto.description === undefined &&
            dto.status === undefined &&
            dto.parameters === undefined
        ) {
            throw new BadRequestException('Не переданы данные для обновления');
        }

        await this.findOne(userId, experimentId);

        return this.prisma.experiment.update({
            where: { id: experimentId },
            data: {
                ...(dto.name !== undefined && { name: dto.name.trim() }),
                ...(dto.description !== undefined && {
                    description: dto.description.trim(),
                }),
                ...(dto.status !== undefined && { status: dto.status }),
                ...(dto.parameters !== undefined && {
                    parameters: dto.parameters,
                }),
            },
        });
    }

    // Удаление эксперимента
    async remove(userId: string, experimentId: string) {
        await this.findOne(userId, experimentId);

        return this.prisma.experiment.delete({
            where: { id: experimentId },
        });
    }
}