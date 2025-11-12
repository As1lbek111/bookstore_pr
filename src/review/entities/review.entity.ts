import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  CreateDateColumn,
  UpdateDateColumn,
} from "typeorm";
import { Book } from "src/books/entities/book.entity";
import { User } from "src/users/entities/user.entity";

@Entity({ name: "reviews" })
export class Review {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => User, { nullable: false, onDelete: "CASCADE" })
  user: User;

  @ManyToOne(() => Book, (book) => book.reviews, {
    nullable: false,
    onDelete: "CASCADE",
  })
  book: Book;

  @Column({ type: "int", default: 5 })
  rating: number; // 1 to 5

  @Column({ type: "text", nullable: true })
  comment: string;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
