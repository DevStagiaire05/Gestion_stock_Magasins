import {
    Column,
    Entity,
    PrimaryGeneratedColumn,
    ManyToOne,
    CreateDateColumn,
    Unique,
    UpdateDateColumn
} from 'typeorm';

import { Product } from '../../products/entities/product.entity';
import { Store } from '../../stores/entities/store.entity';

@Entity('stocks')
@Unique(['product', 'store'])
    export class Stock {

        @PrimaryGeneratedColumn('uuid')
        id!:string;

        @ManyToOne(() => Product,(product) => product.stocks, {nullable: false, onDelete: 'CASCADE'})
        product!: Product;

        @ManyToOne(() => Store,(store) => store.stocks, {nullable: false, onDelete: 'CASCADE'})
        store!: Store;

        @Column ({type: 'int', default:0})
        quantity!: number;

        @CreateDateColumn()
        createdAt!: Date;

        @UpdateDateColumn()
        updatedAt!: Date;
    }