import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from "typeorm";
import { Order } from "src/orders/entities/order.entity";

@Entity()
export class Courier {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column()
  phone: string;

  @Column({
    type: "enum",
    enum: ["car", "bike", "motorcycle"],
  })
  vehicle_type: string;

  @Column({ type: "int", default: 24 })
  avg_delivery_time: number; // in hours

  @OneToMany(() => Order, (order) => order.courier)
  orders: Order[];
}
