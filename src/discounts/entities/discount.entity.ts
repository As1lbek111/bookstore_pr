import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToMany,
  JoinTable,
  CreateDateColumn,
  UpdateDateColumn,
} from "typeorm";
import { Book } from "src/books/entities/book.entity";

export type DiscountType = "percentage" | "flat";

@Entity("discounts")
export class Discount {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  code: string;

  @Column({ nullable: true })
  description: string;

  @Column({ type: "enum", enum: ["percentage", "flat"] })
  discount_type: DiscountType;

  @Column({ type: "decimal", precision: 5, scale: 2 })
  amount: number;

  @Column({ nullable: true })
  usage_limit: number;

  @Column({ default: 0 })
  used_count: number;

  @Column({ type: "timestamp", nullable: true })
  start_date?: Date;

  @Column({ type: "timestamp", nullable: true })
  end_date: Date;

  @Column({ default: true })
  is_active: boolean;

  @ManyToMany(() => Book, (book) => book.discounts, { cascade: true })
  @JoinTable()
  books: Book[];

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
