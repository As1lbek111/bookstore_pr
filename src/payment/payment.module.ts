import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Payment } from "./entities/payment.entity";
import { PaymentsService } from "./payment.service";
import { PaymentsController } from "./payment.controller";
import { User } from "src/users/entities/user.entity";
import { Order } from "src/orders/entities/order.entity";

@Module({
  imports: [TypeOrmModule.forFeature([Payment, User, Order])],
  providers: [PaymentsService],
  controllers: [PaymentsController],
})
export class PaymentsModule {}
