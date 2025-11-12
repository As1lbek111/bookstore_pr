import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
  CreateDateColumn,
} from "typeorm";
import { User } from "src/users/entities/user.entity";
import { Courier } from "src/couriers/entities/courier.entity";
import { OrderItem } from "src/order_items/entities/order_item.entity";

@Entity()
export class Order {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => User, (user) => user.orders, { onDelete: "CASCADE" })
  user: User;

  @Column({ type: "decimal", precision: 10, scale: 2 })
  total_amount: number;

  @Column({
    type: "enum",
    enum: ["pending", "confirmed", "cancelled"],
    default: "pending",
  })
  status: string;

  @Column({
    type: "enum",
    enum: ["preparing", "on_the_way", "delivered"],
    default: "preparing",
  })
  delivery_status: string;

  @ManyToOne(() => Courier, (courier) => courier.orders, { nullable: true })
  courier: Courier;

  @Column({ type: "timestamp", nullable: true })
  expected_delivery: Date;

  @OneToMany(() => OrderItem, (item) => item.order, { cascade: true })
  items: OrderItem[];

  @CreateDateColumn()
  created_at: Date;
}
