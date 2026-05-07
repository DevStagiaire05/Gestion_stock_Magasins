import{
    Column,
    Entity,
    PrimaryGeneratedColumn,
    OneToMany,
    CreateDateColumn,
} from 'typeorm';

import { Stock} from '../../stocks/entities/stock.entity';
import { StockMovement } from '../../stock-movements/entities/stock-movement.entity';

@Entity('stores')
    export class Store {

        @PrimaryGeneratedColumn('uuid')
        id!: string;

        @Column({length: 150})
        name!:string;

        @Column({type:'text', nullable:true})
        address?:string;

        @OneToMany(() => Stock, (stock) => stock.store)
        stocks!: Stock[];
        
        @OneToMany(() => StockMovement, (movement) => movement.fromStore)
        outgoingMovements!: StockMovement[];

        @OneToMany(() => StockMovement, (movement) => movement.toStore)
        incomingMovements!: StockMovement[];

        @CreateDateColumn()
        createdAt!: Date;

    }