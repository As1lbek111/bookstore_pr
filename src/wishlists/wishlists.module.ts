import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Wishlist } from "./entities/wishlist.entity";
import { WishlistsService } from "./wishlists.service";
import { WishlistsController } from "./wishlists.controller";
import { UsersModule } from "src/users/users.module";
import { BooksModule } from "src/books/books.module";

@Module({
  imports: [TypeOrmModule.forFeature([Wishlist]), UsersModule, BooksModule],
  controllers: [WishlistsController],
  providers: [WishlistsService],
  exports: [WishlistsService],
})
export class WishlistsModule {}
