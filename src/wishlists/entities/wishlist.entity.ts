import {
  Entity,
  PrimaryGeneratedColumn,
  ManyToOne,
  CreateDateColumn,
  Unique,
} from "typeorm";
import { User } from "src/users/entities/user.entity";
import { Book } from "src/books/entities/book.entity";

@Entity({ name: "wishlists" })
@Unique(["user", "book"])
export class Wishlist {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => User, (user) => user.wishlists, {
    onDelete: "CASCADE",
  })
  user: User;

  @ManyToOne(() => Book, (book) => book.wishlists, {
    onDelete: "CASCADE",
  })
  book: Book;

  @CreateDateColumn({ type: "timestamptz" })
  created_at: Date;
}
