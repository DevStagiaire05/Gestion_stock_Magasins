import { Controller, Get, Param } from '@nestjs/common';

import { StocksService } from './stocks.service';

@Controller('stocks')
    export class StocksController {

        constructor(private readonly stocksSerevice: StocksService) {}

        @Get()
        findAll(){
            return this.stocksSerevice.findAll();
        }

        @Get('store/:storeId')
        findByStore(@Param('storeId') storeId: string){
            return this.stocksSerevice.findByStore(storeId);
        }

}
