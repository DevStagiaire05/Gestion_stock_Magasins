import { Controller, Body, Get, Param, Post } from '@nestjs/common';

import {CreateStoreDto} from './dto/create-store.dto';
import {StoreService} from './store.service';

@Controller('store')
    export class StoreController {
        constructor(private readonly storeService: StoreService){}

        @Post()
        create(@Body() dto: CreateStoreDto){
            return this.storeService.create(dto);
        }

        @Get()
        findAll(){
            return this.storeService.findAll();
        }

        @Get(':id')
        findOne(@Param('id') id : string){
            return this.storeService.findOne(id);
        }

}
