import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { UsersModule } from './users/users.module';
// import { AdminModule } from './admin/admin.module';
// import { AuthModule } from './auth/auth.module';
import { OrdersModule } from './orders/orders.module';
import { CouriersModule } from './couriers/couriers.module';
import { OrderItemsModule } from './order_items/order_items.module';
import { BooksModule } from './books/books.module';
import { AdminModule } from './admin/admin.module';
import { AuthModule } from './auth/auth.module';
import { ReviewsModule } from './review/review.module';
import { PaymentsModule } from './payment/payment.module';
import { AuthorsModule } from './authors/authors.module';
import { PublishersModule } from './publishers/publishers.module';
import { WishlistsModule } from './wishlists/wishlists.module';
import { AddressesModule } from './addresses/addresses.module';
import { InventoryModule } from './inventory/inventory.module';
import { DiscountsModule } from './discounts/discounts.module';
import { NotificationsModule } from './notifications/notifications.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),

    TypeOrmModule.forRoot({
      type: "postgres",
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT),
      username: process.env.DB_USERNAME,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_DATABASE,
      entities: [],
      autoLoadEntities: true,
      synchronize: true, 
      logging: false,
    }),

    UsersModule,

    OrdersModule,

    CouriersModule,

    OrderItemsModule,

    BooksModule,

    ReviewsModule,

    PaymentsModule,

    AdminModule,

    AuthModule,

    AuthorsModule,

    PublishersModule,

    WishlistsModule,

    AddressesModule,

    InventoryModule,

    DiscountsModule,

    NotificationsModule,

    // AdminModule,

    // AuthModule,

  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
