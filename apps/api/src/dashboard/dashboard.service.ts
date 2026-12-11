import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class DashboardService {
    constructor(private readonly prisma: PrismaService) { }

    async getSummary(userId: string) {
        const experimentFilter = {
            project: {
                ownerId: userId,
            },
        };

        const [
            projectsCount,
            experimentsCount,
            completedExperimentsCount,
            activeExperimentsCount,
            recentProjects,
        ] = await Promise.all([
            this.prisma.project.count({
                where: { ownerId: userId },
            }),

            this.prisma.experiment.count({
                where: experimentFilter,
            }),

            this.prisma.experiment.count({
                where: {
                    ...experimentFilter,
                    status: 'Completed',
                },
            }),

            this.prisma.experiment.count({
                where: {
                    ...experimentFilter,
                    status: {
                        in: ['Queued', 'Running'],
                    },
                },
            }),

            this.prisma.project.findMany({
                where: { ownerId: userId },
                orderBy: { updatedAt: 'desc' },
                take: 5,
                include: {
                    _count: {
                        select: { experiments: true },
                    },
                },
            }),
        ]);

        return {
            projectsCount,
            experimentsCount,
            completedExperimentsCount,
            activeExperimentsCount,
            recentProjects,
        };
    }
}