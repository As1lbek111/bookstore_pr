import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from "typeorm";
import { Order } from "src/orders/entities/order.entity";
import { Book } from "src/books/entities/book.entity";

@Entity()
export class OrderItem {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Order, (order) => order.items, { onDelete: "CASCADE" })
  order: Order;

  @ManyToOne(() => Book, (book) => book.order_items, { onDelete: "CASCADE" })
  book: Book;

  @Column({ type: "int" })
  quantity: number;

  @Column({ type: "decimal", precision: 10, scale: 2 })
  price: number; // price at purchase time (so it doesn't change if book price changes later)
}
