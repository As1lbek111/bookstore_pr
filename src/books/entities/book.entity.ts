import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToMany,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToMany,
  ManyToOne,
  OneToOne,
} from "typeorm";
import { Review } from "src/review/entities/review.entity";
import { OrderItem } from "src/order_items/entities/order_item.entity";
import { Publisher } from "../../publishers/entities/publisher.entity";
import { Wishlist } from "../../wishlists/entities/wishlist.entity";
import { Inventory } from "../../inventory/entities/inventory.entity";
import { Discount } from "../../discounts/entities/discount.entity";

@Entity({ name: "books" })
export class Book {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "varchar", length: 255 })
  title: string;

  @Column({ type: "text", nullable: true })
  description: string;

  @Column({ type: "decimal", precision: 10, scale: 2 })
  price: number;

  @Column({
    type: "enum",
    enum: [
      "fiction",
      "non-fiction",
      "education",
      "science",
      "fantasy",
      "romance",
      "history",
    ],
    default: "fiction",
  })
  genre: string;

  @Column({ type: "bigint", default: 0 })
  stock: number;

  @Column({ type: "varchar", length: 255 })
  author: string;

  @Column({ type: "bigint", nullable: true })
  pages: number;

  @Column({ type: "text", nullable: true })
  cover_url: string;

  @Column({ type: "date", nullable: true })
  published_year: Date;

  @Column({ type: "varchar", length: 100, nullable: true })
  language: string;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  @OneToMany(() => Review, (review) => review.book)
  reviews: Review[];

  @OneToMany(() => OrderItem, (orderItem) => orderItem.book)
  order_items: OrderItem[];

  @ManyToOne(() => Publisher, (publisher) => publisher.books)
  publisher: Publisher;

  @OneToMany(() => Wishlist , (wishlist) => wishlist.book)
  wishlists: Wishlist[];

  @OneToOne(() => Inventory, (inventory) => inventory.book)
  inventory: Inventory;

  @ManyToMany(() => Discount, (discount) => discount.books)
  discounts: Discount[];
}
