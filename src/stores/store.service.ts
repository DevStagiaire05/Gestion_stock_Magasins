import { Injectable, NotFoundException } from '@nestjs/common';
import {InjectRepository} from '@nestjs/typeorm';
import {Repository} from 'typeorm';

import {CreateStoreDto} from './dto/create-store.dto';
import { UpdateStoreDto } from './dto/update-store.dto';
import {Store} from './entities/store.entity';


@Injectable()
export class StoreService {

    constructor(
        @InjectRepository(Store)
            private readonly storeRepository: Repository<Store>,
        ){}

            async create(dto: CreateStoreDto): Promise<Store> {
                const store = this.storeRepository.create(dto);
                return this.storeRepository.save(store);
            }

            async findAll(): Promise<Store[]> {
                return this.storeRepository.find({
                    order: {name: 'ASC'},
                });
            }

            async findOne(id: string): Promise<Store> {
                const store = await this.storeRepository.findOne({where: {id}});

                if(!store){
                    throw new NotFoundException('Ce magasin n\'existe pas encore');
                }
                return store;
            }

            async update(id:string, dto:UpdateStoreDto): Promise<Store>{
                const store = await this.findOne(id);
                Object.assign(store, dto);
                return this.storeRepository.save(store);
            }

            async remove(id:string): Promise<void>{
                const store = await this.findOne(id);
                await this.storeRepository.remove(store);
            }
        }
