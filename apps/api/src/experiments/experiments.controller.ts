import {
    Controller,
    Get,
    Post,
    Patch,
    Delete,
    Body,
    Param,
    UseGuards,
    ParseUUIDPipe,
} from '@nestjs/common';

import { ExperimentsService } from './experiments.service.js';
import { CreateExperimentDto } from './dto/create-experiment.dto.js';
import { UpdateExperimentDto } from './dto/update-experiment.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import type { JwtPayload } from '../auth/interfaces/jwt-payload.interface.js';

@Controller()
@UseGuards(JwtAuthGuard)
export class ExperimentsController {
    constructor(private readonly experimentsService: ExperimentsService) { }

    @Get('projects/:projectId/experiments')
    findAll(
        @CurrentUser() user: JwtPayload,
        @Param('projectId', ParseUUIDPipe) projectId: string,
    ) {
        return this.experimentsService.findAll(user.sub, projectId);
    }

    @Post('projects/:projectId/experiments')
    create(
        @CurrentUser() user: JwtPayload,
        @Param('projectId', ParseUUIDPipe) projectId: string,
        @Body() dto: CreateExperimentDto,
    ) {
        return this.experimentsService.create(user.sub, projectId, dto);
    }

    @Get('experiments/:id')
    findOne(
        @CurrentUser() user: JwtPayload,
        @Param('id', ParseUUIDPipe) id: string,
    ) {
        return this.experimentsService.findOne(user.sub, id);
    }

    @Patch('experiments/:id')
    update(
        @CurrentUser() user: JwtPayload,
        @Param('id', ParseUUIDPipe) id: string,
        @Body() dto: UpdateExperimentDto,
    ) {
        return this.experimentsService.update(user.sub, id, dto);
    }

    @Delete('experiments/:id')
    remove(
        @CurrentUser() user: JwtPayload,
        @Param('id', ParseUUIDPipe) id: string,
    ) {
        return this.experimentsService.remove(user.sub, id);
    }
}