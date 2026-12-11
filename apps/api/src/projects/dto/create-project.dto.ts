
import { Transform } from 'class-transformer';
import {
    IsString,
    MaxLength,
    MinLength,
    IsOptional,
} from 'class-validator';

export class CreateProjectDto {
    @Transform(({ value }) =>
        typeof value === 'string' ? value.trim() : value,
    )
    @IsString()
    @MinLength(2)
    @MaxLength(120)
    name!: string;

    @IsOptional()
    @Transform(({ value }) =>
        typeof value === 'string' ? value.trim() : value,
    )
    @IsString()
    @MaxLength(1000)
    description?: string;
}
