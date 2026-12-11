
import {
    IsEnum,
    IsObject,
    IsOptional,
    IsString,
    MaxLength,
    MinLength,
} from 'class-validator';
import { ExperimentStatus } from '../../generated/prisma/enums.js';
import type { Prisma } from '../../generated/prisma/client.js';

export class UpdateExperimentDto {
    @IsOptional()
    @IsString()
    @MinLength(2)
    @MaxLength(120)
    name?: string;

    @IsOptional()
    @IsString()
    @MaxLength(1000)
    description?: string;

    @IsOptional()
    @IsEnum(ExperimentStatus)
    status?: ExperimentStatus;

    @IsOptional()
    @IsObject()
    parameters?: Prisma.InputJsonObject;
}
