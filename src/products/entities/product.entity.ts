import{
    Column,
    Entity,
    PrimaryGeneratedColumn,
    OneToMany,
    CreateDateColumn,
}from 'typeorm';

import { Stock } from '../../stocks/entities/stock.entity';
import { StockMovement } from '../../stock-movements/entities/stock-movement.entity';

@Entity('products')
    export class Product {
        @PrimaryGeneratedColumn('uuid')
        id!: string;

        @Column({length: 150})
        name!: string;

        @Column({unique:true, length:80})
        sku!:string;

        @Column({type: 'text', nullable:true})
        description?:string;

        @Column({type:'numeric', precision:10, scale:2, default:0})
        unitPrice!: number;

        @OneToMany(() => Stock, (stock) => stock.product)
        stocks!: Stock[];

        @OneToMany(() => StockMovement, (movement) => movement.product)
        movements!: StockMovement[];

        @CreateDateColumn()
        createdAt!: Date;


}
