import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true, // Rend les variables d'env disponibles partout sans ré-import
      envFilePath: '.env',
    }),
  ],
})
export class AppModule {}