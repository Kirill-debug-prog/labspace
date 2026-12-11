
import {
    Body,
    Controller,
    Delete,
    Get,
    Param,
    ParseUUIDPipe,
    Patch,
    Post,
    UseGuards,
} from '@nestjs/common';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import type { JwtPayload } from '../auth/interfaces/jwt-payload.interface.js';

import { ProjectsService } from './projects.service.js';
import { CreateProjectDto } from './dto/create-project.dto.js';
import { UpdateProjectDto } from './dto/update-project.dto.js';

@Controller('projects')
@UseGuards(JwtAuthGuard)
export class ProjectsController {
    constructor(
        private readonly projectsService: ProjectsService,
    ) { }

    @Get()
    findAll(@CurrentUser() user: JwtPayload) {
        return this.projectsService.findAll(user.sub);
    }

    @Post()
    create(
        @CurrentUser() user: JwtPayload,
        @Body() dto: CreateProjectDto,
    ) {
        return this.projectsService.create(user.sub, dto);
    }

    @Get(':id')
    findOne(
        @CurrentUser() user: JwtPayload,
        @Param('id', ParseUUIDPipe) id: string,
    ) {
        return this.projectsService.findOne(user.sub, id);
    }

    @Patch(':id')
    update(
        @CurrentUser() user: JwtPayload,
        @Param('id', ParseUUIDPipe) id: string,
        @Body() dto: UpdateProjectDto,
    ) {
        return this.projectsService.update(user.sub, id, dto);
    }

    @Delete(':id')
    remove(
        @CurrentUser() user: JwtPayload,
        @Param('id', ParseUUIDPipe) id: string,
    ) {
        return this.projectsService.remove(user.sub, id);
    }
}
