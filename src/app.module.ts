import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';

import { ProductModule } from './products/product.module';
import { StoreModule } from './stores/store.module';
import { StockModule } from './stocks/stock.module';
import { MovementModule } from './stock-movements/movement.module';

import { Product } from './products/entities/product.entity';
import { Stock } from './stocks/entities/stock.entity';
import { Store } from './stores/entities/store.entity';
import { StockMovement } from './stock-movements/entities/stock-movement.entity';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),

    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        host: config.get<string>('DB_HOST'),
        port: Number(config.get<string>('DB_PORT')),
        username: config.get<string>('DB_USERNAME'),
        password: config.get<string>('DB_PASSWORD'),
        database: config.get<string>('DB_NAME'),
        entities: [Product,Stock,Store,StockMovement],
        autoLoadEntities: true,
        synchronize: config.get<string>('DB_SYNCHRONIZE')?.trim() ==='true',
      }),
    }),

    ProductModule,
    StoreModule,
    StockModule,
    MovementModule,
  ],
})
export class AppModule {}