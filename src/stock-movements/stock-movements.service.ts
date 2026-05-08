import { Injectable, BadRequestException, NotFoundException, } from '@nestjs/common';
import {DataSource} from 'typeorm';

import { Product } from '@/products/entities/product.entity';
import { Store } from '@/stores/entities/store.entity';
import { Stock } from '@/stocks/entities/stock.entity';
import {StockMovement, StockMovementType} from './entities/stock-movement.entity';
import {TransferStockDto} from './dto/transfer-stock.dto';


@Injectable()
    export class StockMovementsService {
            constructor(private readonly dataSource: DataSource){}

            async transfer(dto: TransferStockDto): Promise<StockMovement> {
                if(dto.fromStoreId === dto.toStoreId){
                    throw new BadRequestException('Le magasin source et le magasin destination doivent être différents ');
                }
                
                const queryRunner = this.dataSource.createQueryRunner();

                await queryRunner.connect();
                await queryRunner.startTransaction();

                try{
                    //cherche le produit
                    const product = await queryRunner.manager.findOne(Product,{where: {id: dto.productId},});
                    if(!product){
                        throw new NotFoundException('Ce produit est introuvable');
                    }
                    //cherche le magasin source
                    const fromStore = await queryRunner.manager.findOne(Store,{where: {id: dto.fromStoreId},});
                    if(!fromStore){
                        throw new NotFoundException('Magasin source introuvable');
                    }
                    //cherche le magasion destination
                    const toStore = await queryRunner.manager.findOne(Store, {where: {id: dto.toStoreId}});
                    if(!toStore){
                        throw new NotFoundException('Magasin destination introuvable');
                    }
                    //vérifier l'état de stock
                    const sourceStock = await queryRunner.manager.findOne(Stock,
                        {where: {
                            product: {id: dto.productId},
                            store: {id: dto.fromStoreId}
                        },
                         relations: ['product', 'store']
                        });

                        if(!sourceStock || sourceStock.quantity < dto.quantity){
                            throw new BadRequestException('Vous n\'avez pas assez de stock pour effectuer ce transfert');
                        }

                        sourceStock.quantity -= dto.quantity;
                        await queryRunner.manager.save(sourceStock);
                        //cherche le magasin destination
                        let destinationStock = await queryRunner.manager.findOne(Stock, {
                            where : { 
                                product: {id: dto.productId},
                                store: {id: dto.toStoreId},
                            },
                            relations : ['product', 'store']
                        });
                        //s'il n'existe pas, on le crée
                        if(!destinationStock){
                            destinationStock = queryRunner.manager.create(Stock,{
                                product,
                                strore: toStore,
                                quantity: 0
                            });
                        }

                        destinationStock.quantity += dto.quantity;
                        await queryRunner.manager.save(destinationStock);
                        //on crée une historique du transaction
                        const movement = queryRunner.manager.create(StockMovement,{
                            product,
                            fromStore,
                            toStore,
                            type: StockMovementType.TRANSFER,
                            quantity: dto.quantity,
                            reason: dto.reason
                        });

                        const savedMovement = await queryRunner.manager.save(movement);

                        await queryRunner.commitTransaction();
                        return savedMovement;
                        

                } catch(error){
                    await queryRunner.rollbackTransaction();
                    throw error;
                } finally{
                    await queryRunner.release();
                }
                
            }
}
