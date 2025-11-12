import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from "typeorm";
import { Book } from "src/books/entities/book.entity";

@Entity("inventory")
export class Inventory {
  @PrimaryGeneratedColumn()
  id: number;

  @OneToOne(() => Book, (book) => book.inventory, { onDelete: "CASCADE" })
  @JoinColumn()
  book: Book;

  @Column({ default: 0 })
  quantity: number;

  @Column({ default: 0 })
  reserved: number;

  @Column({ default: 5 })
  reorder_level: number;

  @Column({ nullable: true })
  supplier: string;

  @Column({ type: "timestamp", nullable: true })
  last_restock_date: Date;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
