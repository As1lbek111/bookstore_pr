import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Wishlist } from "./entities/wishlist.entity";
import { CreateWishlistDto } from "./dto/create-wishlist.dto";
import { UpdateWishlistDto } from "./dto/update-wishlist.dto";
import { UsersService } from "src/users/users.service";
import { BooksService } from "src/books/books.service";

@Injectable()
export class WishlistsService {
  constructor(
    @InjectRepository(Wishlist)
    private readonly wishlistRepo: Repository<Wishlist>,
    private readonly usersService: UsersService,
    private readonly booksService: BooksService
  ) {}

  async create(dto: CreateWishlistDto) {
    const user = await this.usersService.findOne(dto.user_id);
    const book = await this.booksService.findOne(dto.book_id);

    const exists = await this.wishlistRepo.findOne({
      where: { user: { id: user.id }, book: { id: book.id } },
      relations: ["user", "book"],
    });

    if (exists) throw new BadRequestException("Book already in wishlist");

    const wishlist = this.wishlistRepo.create({ user, book });
    return this.wishlistRepo.save(wishlist);
  }

  findAll() {
    return this.wishlistRepo.find({ relations: ["user", "book"] });
  }

  async findOne(id: number) {
    const wishlist = await this.wishlistRepo.findOne({
      where: { id },
      relations: ["user", "book"],
    });
    if (!wishlist) throw new NotFoundException("Wishlist not found");
    return wishlist;
  }

  async remove(id: number) {
    const wishlist = await this.findOne(id);
    return this.wishlistRepo.remove(wishlist);
  }
}
