
import { Transform } from 'class-transformer';
import {
    IsString,
    MaxLength,
    MinLength,
    ValidateIf,
} from 'class-validator';

export class UpdateProjectDto {
    @ValidateIf((_object, value) => value !== undefined)
    @Transform(({ value }) =>
        typeof value === 'string' ? value.trim() : value,
    )
    @IsString()
    @MinLength(2)
    @MaxLength(120)
    name?: string;

    @ValidateIf((_object, value) => value !== undefined)
    @Transform(({ value }) =>
        typeof value === 'string' ? value.trim() : value,
    )
    @IsString()
    @MaxLength(1000)
    description?: string;
}
