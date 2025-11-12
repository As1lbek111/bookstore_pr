import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { DiscountsService } from "./discounts.service";
import { DiscountsController } from "./discounts.controller";
import { Discount } from "./entities/discount.entity";
import { BooksModule } from "../books/books.module";

@Module({
  imports: [TypeOrmModule.forFeature([Discount]), BooksModule],
  controllers: [DiscountsController],
  providers: [DiscountsService],
  exports: [DiscountsService],
})
export class DiscountsModule {}
