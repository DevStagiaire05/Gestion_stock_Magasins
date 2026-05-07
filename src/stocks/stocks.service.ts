import { Injectable } from '@nestjs/common';
import {InjectRepository} from "@nestjs/typeorm";
import {Repository} from "typeorm";

import {Stock} from "./entities/stock.entity";

@Injectable()
    export class StocksService {
        constructor(
            @InjectRepository(Stock)
            private readonly stockRepository: Repository<Stock>
        ) {}

        async findAll(): Promise<Stock[]> {
            return this.stockRepository.find({
                relations: ['product', 'store'],
                order: { updatedAt: 'DESC' }
            });
        }

        async findByStore(storeId: string): Promise<Stock[]> {
            return this.stockRepository.find({
                where: { store: { id: storeId}},
                relations: ['product', 'store'],
            });
        }
    }
