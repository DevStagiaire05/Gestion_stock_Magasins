import {IsInt, IsOptional,IsPositive,IsString,IsUUID} from 'class-validator'

    export class CreateStockOutDto {

        @IsUUID()
        productId!: string;

        @IsUUID()
        fromStoreId!: string;

        @IsInt()
        @IsPositive()
        quantity!: number;

        @IsString()
        @IsOptional()
        reason?: string;
    }