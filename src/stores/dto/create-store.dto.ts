import {
    IsNotEmpty,
    IsString,
    MaxLength,
    IsOptional,
} from 'class-validator';

    export class CreateStoreDto {

        @IsString()
        @IsNotEmpty({message: 'Le nom du magasin est requis'})
        @MaxLength(150, {message: 'le nom du magasin ne doit pas dépasser 150 caractères'})
        name!: string;

        @IsString()
        @IsOptional()
        address?: string;
    }