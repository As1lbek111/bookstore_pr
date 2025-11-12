import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, In } from "typeorm";
import { Discount } from "./entities/discount.entity";
import { CreateDiscountDto } from "./dto/create-discount.dto";
import { BooksService } from "../books/books.service";
import { Book } from "../books/entities/book.entity";

@Injectable()
export class DiscountsService {
  constructor(
    @InjectRepository(Discount)
    private readonly discountRepo: Repository<Discount>,
    private readonly booksService: BooksService
  ) {}

  async create(dto: CreateDiscountDto) {
    const existing = await this.discountRepo.findOne({
      where: { code: dto.code },
    });
    if (existing) throw new BadRequestException("Discount code already exists");

    let books: Book[] = [];
    if (dto.bookIds?.length) {
      books = await this.booksService.findByIds(dto.bookIds);
    }

    const discount = this.discountRepo.create({
      ...dto,
      start_date: new Date(String(dto.start_date)),
      end_date: new Date(String(dto.end_date)),
      books,
    });

    return this.discountRepo.save(discount);
  }

  findAll() {
    return this.discountRepo.find({ relations: ["books"] });
  }

  async findByCode(code: string) {
    const discount = await this.discountRepo.findOne({
      where: { code, is_active: true },
    });
    if (!discount)
      throw new NotFoundException("Discount not found or inactive");
    return discount;
  }

  async findOne(id: number) {
    const discount = await this.discountRepo.findOne({
      where: { id },
      relations: ["books"],
    });
    if (!discount) throw new NotFoundException("Discount not found");
    return discount;
  }

  async update(id: number, dto: Partial<CreateDiscountDto>) {
    const discount = await this.findOne(id);

    if (dto.bookIds?.length) {
      discount.books = await this.booksService.findByIds(dto.bookIds);
    }

    Object.assign(discount, dto);
    return this.discountRepo.save(discount);
  }

  async remove(id: number) {
    const discount = await this.findOne(id);
    await this.discountRepo.remove(discount);
    return { deleted: true };
  }

  async incrementUsage(id: number) {
    const discount = await this.findOne(id);
    if (discount.usage_limit && discount.used_count >= discount.usage_limit) {
      throw new BadRequestException("Discount usage limit reached");
    }

    discount.used_count += 1;
    await this.discountRepo.save(discount);
  }
}
