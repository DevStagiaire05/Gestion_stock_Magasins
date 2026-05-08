import { Controller, Body, Post } from '@nestjs/common';

import { TransferStockDto } from './dto/transfer-stock.dto';
import { StockMovementsService } from './stock-movements.service';

@Controller('stock-movements')
    export class StockMovementsController {
        constructor(private readonly stockMovementsService: StockMovementsService, ){}

        @Post('transfer')
        transfer(@Body() dto: TransferStockDto){
            return this.stockMovementsService.transfer(dto);
        }


}
