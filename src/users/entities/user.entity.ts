import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToMany,
  CreateDateColumn,
  UpdateDateColumn,
  Unique,
  TableInheritance,
} from "typeorm";
import { Exclude } from "class-transformer";
import { Order } from "../../orders/entities/order.entity";
import { Payment } from "../../payment/entities/payment.entity";
import { Wishlist } from "../../wishlists/entities/wishlist.entity";
import { Address } from "../../addresses/entities/address.entity";
import { Notification } from "../../notifications/entities/notification.entity";

@Entity("users")
@Unique(["email"])
@TableInheritance({ column: { type: "varchar", name: "type" } })
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "varchar", length: 255 })
  first_name: string;

  @Column({ type: "varchar", length: 255 })
  last_name: string;

  @Column({ type: "varchar", length: 255 })
  email: string;

  @Column({ type: "varchar", length: 255 })
  @Exclude()
  password: string;

  @Column({ type: "varchar", length: 50, nullable: true })
  phone: string | null;

  @Column({ type: "boolean", nullable: true, default: false })
  is_email_verified: boolean | null;

  @Column({ type: "varchar", nullable: true })
  refresh_token: string | null;

  @Column({ type: "varchar", nullable: true })
  email_verification_token: string | null;

  @Column({ type: "timestamptz", nullable: true })
  email_verification_expires: Date | null;

  @CreateDateColumn({ type: "timestamptz" })
  created_at: Date;

  @UpdateDateColumn({ type: "timestamptz" })
  updated_at: Date;

  @OneToMany(() => Order, (order) => order.user)
  orders: Order[];

  @OneToMany(() => Payment, (payment) => payment.user)
  payments: Payment[];

  @OneToMany(() => Wishlist, (wishlist) => wishlist.user)
  wishlists: Wishlist[];

  @OneToMany(() => Address, (address) => address.user)
  addresses: Address[];

  @OneToMany(() => Notification, (notification) => notification.user)
  notifications: Notification[];
}
