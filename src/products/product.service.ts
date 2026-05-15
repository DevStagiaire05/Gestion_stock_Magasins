import { ConflictException,Injectable, NotFoundException}from '@nestjs/common';
import {InjectRepository} from '@nestjs/typeorm';
import {Repository} from 'typeorm';

import {CreateProductDto} from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import {Product} from './entities/product.entity';

@Injectable()
export class ProductsService {
    constructor(
        @InjectRepository(Product)
        private readonly productRepository : Repository<Product>,
    ){}

    async create(dto: CreateProductDto): Promise<Product> {
        const existing =  await this.productRepository.findOne({where:{sku: dto.sku}});
        if(existing) {
            throw new ConflictException('SKU déjà utilisé !!');
        }
        return this.productRepository.save(this.productRepository.create(dto));      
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

    async update(id: string, dto: UpdateProductDto): Promise<Product>{
        const product = await this.findOne(id);    
        Object.assign(product,dto);

        return this.productRepository.save(product);
    }

    async remove(id: string): Promise<void>{
        const product = await this.findOne(id);
        await this.productRepository.remove(product);
    }
}
