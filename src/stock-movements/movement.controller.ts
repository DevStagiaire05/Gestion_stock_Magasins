import { Controller, Body, Post,Get } from '@nestjs/common';

import { CreateStockInDto } from './dto/create-stock-in.dto';
import {CreateStockOutDto} from './dto/create-stock-out.dto'
import { TransferStockDto } from './dto/transfer-stock.dto';
import { StockMovementsService } from './stock-movements.service';

@Controller('/stock-movements')
    export class StockMovementsController {
        constructor(private readonly stockMovementsService: StockMovementsService, ){}

        @Get()
        findAll(){
            return this.stockMovementsService.findAll();
        }

        @Post('in')
        createIn(@Body() dto: CreateStockInDto){
            return this.stockMovementsService.createIn(dto);
        }

        @Post('out')
        createOut(@Body() dto: CreateStockOutDto){
            return this.stockMovementsService.createOut(dto);
        }
        
        
        @Post('transfer')
        transfer(@Body() dto: TransferStockDto){
            return this.stockMovementsService.transfer(dto);
        }


}
