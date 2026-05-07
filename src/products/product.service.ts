import { Injectable, NotFoundException}from '@nestjs/common';
import {InjectRepository} from '@nestjs/typeorm';
import {Repository} from 'typeorm';

import {CreateProductDto} from './dto/create-product.dto';
import {Product} from './entities/product.entity';

@Injectable()
export class ProductsService {
    constructor(
        @InjectRepository(Product)
        private readonly productRepository : Repository<Product>,

    ){}

    async create(dto: CreateProductDto): Promise<Product> {
        const product = this.productRepository.create(dto);
        return this.productRepository.save(product);      
    }

    async findAll(): Promise<Product[]>{
        return this.productRepository.find({
            order: {createdAt: 'DESC'},
        });
    }

    async findOne(id: string): Promise<Product>{
        const product = await this.productRepository.findOne({where: {id},});

            if(!product){
                throw new NotFoundException('Le produit est introuvable');
            }
            return product;
    }
}
