import {
    IsInt,
    IsOptional,
    IsPositive,
    IsString,
    IsUUID,
} from 'class-validator';

export class TransferStockDto{

    @IsUUID()
    productId!: string;

    @IsUUID()
    fromStoreId!: string;

    @IsUUID()
    toStoreId!: string;

    @IsInt()
    @IsPositive()
    quantity!: number;

    @IsString()
    @IsOptional()
    reason?: string;
}