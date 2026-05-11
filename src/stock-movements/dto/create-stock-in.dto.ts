import {
    IsInt,
    IsOptional,
    IsPositive,
    IsString,
    IsUUID,
} from 'class-validator';

export class CreateStockInDto{

    @IsUUID()
    productId!: string;

    @IsUUID()
    toStoreId!: string;

    @IsInt()
    @IsPositive()
    quantity!: number;

    @IsString()
    @IsOptional()
    reason?: string;
}