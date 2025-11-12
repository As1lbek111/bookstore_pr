import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Book } from "./entities/book.entity";
import { CreateBookDto } from "./dto/create-book.dto";
import { UpdateBookDto } from "./dto/update-book.dto";
import { In } from "typeorm";
import { QueryBookDto } from "./dto/query-book.dto";

@Injectable()
export class BooksService {
  constructor(
    @InjectRepository(Book)
    private readonly booksRepository: Repository<Book>
  ) {}

  async create(dto: CreateBookDto) {
    const book = this.booksRepository.create(dto);
    return this.booksRepository.save(book);
  }

  async findAll(query: QueryBookDto) {
    const { genre, q, author, title, language, publisher_id, min_price, max_price, in_stock, page = 1, limit = 20, sort_by = "created_at", sort_order = "DESC" } = query || ({} as QueryBookDto);
    const qb = this.booksRepository.createQueryBuilder("b");
    qb.leftJoinAndSelect("b.publisher", "p");
    if (genre) qb.andWhere("b.genre = :genre", { genre });
    if (q) qb.andWhere("(b.title ILIKE :q OR b.author ILIKE :q OR b.description ILIKE :q)", { q: `%${q}%` });
    if (author) qb.andWhere("b.author ILIKE :author", { author: `%${author}%` });
    if (title) qb.andWhere("b.title ILIKE :title", { title: `%${title}%` });
    if (language) qb.andWhere("b.language = :language", { language });
    if (publisher_id) qb.andWhere("p.id = :publisher_id", { publisher_id });
    if (min_price !== undefined) qb.andWhere("b.price >= :min_price", { min_price });
    if (max_price !== undefined) qb.andWhere("b.price <= :max_price", { max_price });
    if (in_stock !== undefined) {
      if (in_stock) qb.andWhere("b.stock > 0");
      else qb.andWhere("(b.stock IS NULL OR b.stock = 0)");
    }
    const take = Number(limit) || 20;
    const skip = ((Number(page) || 1) - 1) * take;
    qb.orderBy(`b.${sort_by}`, sort_order as any).skip(skip).take(take);
    const [data, total] = await qb.getManyAndCount();
    return { data, total, page: Number(page) || 1, limit: take };
  }

  async findOne(id: number) {
    const book = await this.booksRepository.findOne({ where: { id } });
    if (!book) throw new NotFoundException(`Book ${id} not found`);
    return book;
  }

  async update(id: number, dto: UpdateBookDto) {
    const book = await this.findOne(id);
    Object.assign(book, dto);
    return this.booksRepository.save(book);
  }

  async remove(id: number) {
    const book = await this.findOne(id);
    return this.booksRepository.remove(book);
  }

  async findByIds(ids: number[]): Promise<Book[]> {
    if (!ids?.length) return [];
    return this.booksRepository.find({ where: { id: In(ids) } });
}
}
