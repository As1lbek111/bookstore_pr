import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Review } from "./entities/review.entity";
import { CreateReviewDto } from "./dto/create-review.dto";
import { UpdateReviewDto } from "./dto/update-review.dto";
import { BooksService } from "src/books/books.service";
import { UsersService } from "src/users/users.service";

@Injectable()
export class ReviewsService {
  constructor(
    @InjectRepository(Review)
    private readonly reviewRepo: Repository<Review>,
    private readonly booksService: BooksService,
    private readonly usersService: UsersService
  ) {}

  async create(dto: CreateReviewDto) {
    const book = await this.booksService.findOne(dto.bookId);
    const user = await this.usersService.findOne(dto.userId);

    const review = this.reviewRepo.create({
      book,
      user,
      rating: dto.rating,
      comment: dto.comment,
    });

    return this.reviewRepo.save(review);
  }

  findAll() {
    return this.reviewRepo.find({ relations: ["book", "user"] });
  }

  async findOne(id: number) {
    const review = await this.reviewRepo.findOne({
      where: { id },
      relations: ["book", "user"],
    });
    if (!review) throw new NotFoundException(`Review ${id} not found`);
    return review;
  }

  async update(id: number, dto: UpdateReviewDto) {
    const review = await this.findOne(id);
    if (dto.bookId) review.book = await this.booksService.findOne(dto.bookId);
    if (dto.userId) review.user = await this.usersService.findOne(dto.userId);
    if (dto.rating !== undefined) review.rating = dto.rating;
    if (dto.comment !== undefined) review.comment = dto.comment;

    return this.reviewRepo.save(review);
  }

  async remove(id: number) {
    const review = await this.findOne(id);
    return this.reviewRepo.remove(review);
  }
}
