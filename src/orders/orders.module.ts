import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { OrdersService } from "./orders.service";
import { OrdersController } from "./orders.controller";
import { Order } from "./entities/order.entity";
import { OrderItem } from "../order_items/entities/order_item.entity";
import { Book } from "../books/entities/book.entity";
import { User } from "../users/entities/user.entity";
import { Courier } from "../couriers/entities/courier.entity";

@Module({
  imports: [TypeOrmModule.forFeature([Order, OrderItem, Book, User, Courier])],
  controllers: [OrdersController],
  providers: [OrdersService],
  exports: [OrdersService],
})
export class OrdersModule {}
