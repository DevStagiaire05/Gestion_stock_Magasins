import{
    Column,
    Entity,
    PrimaryGeneratedColumn,
    ManyToOne,
    CreateDateColumn,
} from 'typeorm';

import { Product} from '../../products/entities/product.entity';
import {Store} from '../../stores/entities/store.entity';

export enum StockMovementType {
  IN = 'IN',
  OUT = 'OUT',
  TRANSFER = 'TRANSFER',
}

@Entity('stock_movements')
    export class StockMovement {

        @PrimaryGeneratedColumn('uuid')
        id!: string;

        @ManyToOne(()=> Product, (product)=> product.movements,{nullable: false})
        product!: Product;

        @ManyToOne (()=> Store, (store)=> store.outgoingMovements,{nullable: true})
        fromStore?: Store;

        @ManyToOne(()=> Store, (store)=>store.incomingMovements,{nullable:true})
        toStore?: Store;

        @Column({type: 'enum', enum: StockMovementType})
        type!: StockMovementType;

        @Column({type: 'int'})
        quantity!:number;

        @Column({type:'text', nullable:true})
        reason?:string;

        @CreateDateColumn()
        createdAt!: Date;

    }