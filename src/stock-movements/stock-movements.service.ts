import { Injectable, BadRequestException, NotFoundException, } from '@nestjs/common';
import {DataSource} from 'typeorm';

import { Product } from '@/products/entities/product.entity';
import { Store } from '@/stores/entities/store.entity';
import { Stock } from '@/stocks/entities/stock.entity';
import {StockMovement, StockMovementType} from './entities/stock-movement.entity';
import { CreateStockInDto } from './dto/create-stock-in.dto';
import { CreateStockOutDto } from './dto/create-stock-out.dto';
import {TransferStockDto} from './dto/transfer-stock.dto';


@Injectable()
    export class StockMovementsService {
            constructor(private readonly dataSource: DataSource){}


            findAll(){
                return this.dataSource.manager.find(StockMovement,{
                    relations:['product','fromStore','toStore',],
                    order: {createdAt: 'DESC'},
                });
            }

            async createIn(dto: CreateStockInDto){
                    const queryRunner = this.dataSource.createQueryRunner();
                    await queryRunner.connect();
                    await queryRunner.startTransaction();

                    try{

                        const product = await queryRunner.manager.findOne(Product, {where: {id : dto.productId}});
                        const toStore = await queryRunner.manager.findOne(Store, {where: {id : dto.toStoreId}});

                        if(!product) throw new NotFoundException ('Ce produit n\'existe pas encore, désolé');
                        if(!toStore) throw new NotFoundException('il semble que ce magasion de destination est introuvable');

                        let stock = await queryRunner.manager.findOne(Stock, {
                            where : {product : {id: product.id}, store: {id: toStore.id}}});

                        if(!stock) stock = queryRunner.manager.create(Stock, {product, store : toStore, quantity:0});

                        stock.quantity += dto.quantity;
                        await queryRunner.manager.save(stock);

                        const movement = queryRunner.manager.create(StockMovement,{
                            product,
                            toStore,
                            type: StockMovementType.IN,
                            quantity: dto.quantity,
                            reason : `Transfert entrant - ${dto.reason || ''}`,
                        });

                        const result = await queryRunner.manager.save(movement);
                        await queryRunner.commitTransaction();
                        return result;

                    }catch(err){
                        await queryRunner.rollbackTransaction();
                        throw err;
                    }finally {
                        await queryRunner.release();
                    }
            }

            async createOut(dto: CreateStockOutDto){
                   const queryRunner = this.dataSource.createQueryRunner();
                   await queryRunner.connect();
                   await queryRunner.startTransaction();

                   try{

                        const product = await queryRunner.manager.findOne(Product,{where: {id: dto.productId}});
                        const fromStore= await queryRunner.manager.findOne(Store,{where: {id: dto.fromStoreId}});

                        if(!product) throw new NotFoundException('Ce produit est introuvable dans le magasin');
                        if(!fromStore) throw new NotFoundException('Le magasin source est introuvable');

                      const stock = await queryRunner.manager
                            .getRepository(Stock)
                            .createQueryBuilder('stock')
                            .setLock('pessimistic_write')
                            .innerJoin('stock.product', 'product')
                            .innerJoin('stock.store', 'store')
                            .where('product.id = :productId', { productId: product.id })
                            .andWhere('store.id = :storeId', { storeId: fromStore.id })
                            .getOne();

                        if(!stock || stock.quantity < dto.quantity){
                            throw new BadRequestException('Le stock est insuffisant pour faire cette transaction');
                        }

                        stock.quantity -= dto.quantity;
                        await queryRunner.manager.save(stock);

                        const movement = queryRunner.manager.create(StockMovement,{
                            product,
                            fromStore,
                            type : StockMovementType.OUT,
                            quantity : dto.quantity,
                            reason : `Transfer sortant - ${dto.reason || ''}`,
                        })

                        const result = await queryRunner.manager.save(movement);
                        await queryRunner.commitTransaction();
                        return result;

                   }catch(err){
                        await queryRunner.rollbackTransaction();
                        throw err;
                   }finally{
                        await queryRunner.release();
                   }
            }

            async transfer (dto: TransferStockDto ){
                if(dto.fromStoreId === dto.toStoreId){
                    throw new BadRequestException('Le magasion source et destion doivent être différents');
                }
                    const queryRunner = this.dataSource.createQueryRunner();
                    await queryRunner.connect();
                    await queryRunner.startTransaction();

                    try{
                        const product = await queryRunner.manager.findOne(Product, {where: {id: dto.productId}});
                        const fromStore = await queryRunner.manager.findOne(Store, {where: {id: dto.fromStoreId}});
                        const toStore = await queryRunner.manager.findOne(Store, {where: {id: dto.toStoreId}});

                        if(!product || !fromStore || !toStore) throw new NotFoundException ('Produit, magasin source ou destination introuvable');

                        const sourceStock = await queryRunner.manager
                            .getRepository(Stock)
                            .createQueryBuilder('stock')
                            .setLock('pessimistic_write')
                            .innerJoin('stock.product', 'product')
                            .innerJoin('stock.store', 'store')
                            .where('product.id = :productId', { productId: product.id })
                            .andWhere('store.id = :storeId', { storeId: fromStore.id })
                            .getOne();

                        if(!sourceStock || sourceStock.quantity < dto.quantity){
                            throw new BadRequestException('le stock est insuffisant');
                        }

                        sourceStock.quantity -= dto.quantity;
                        await queryRunner.manager.save(sourceStock);

                        let destStore = await queryRunner.manager
                            .getRepository(Stock)
                            .createQueryBuilder('stock')
                            .setLock('pessimistic_write')
                            .innerJoin('stock.product', 'product')
                            .innerJoin('stock.store', 'store')
                            .where('product.id = :productId', { productId: product.id })
                            .andWhere('store.id = :storeId', { storeId: toStore.id })
                            .getOne();
                            
                        if(!destStore) destStore= queryRunner.manager.create(Stock, {
                            product,
                            store: toStore,
                            quantity : 0,
                        })

                        destStore.quantity += dto.quantity;
                        await queryRunner.manager.save(destStore);

                        const movement = queryRunner.manager.create(StockMovement,{
                            product,
                            fromStore,
                            toStore,
                            type : StockMovementType.TRANSFER,
                            quantity : dto.quantity,
                            reason : dto.reason || 'Transfer de stock',
                        })

                        const result = await queryRunner.manager.save(movement);

                        await queryRunner.commitTransaction();
                        return result;

                    }catch(err){
                        await queryRunner.rollbackTransaction();
                        throw err;

                    }finally{
                        await queryRunner.release();
                    }
            }
}
