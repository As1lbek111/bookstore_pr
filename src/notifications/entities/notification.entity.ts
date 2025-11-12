import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  CreateDateColumn,
  UpdateDateColumn,
} from "typeorm";
import { User } from "../../users/entities/user.entity";
import { Admin } from "../../admin/entities/admin.entity";

@Entity("notifications")
export class Notification {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  title: string;

  @Column({ type: "text", nullable: true })
  message: string;

  @Column({ default: false })
  is_read: boolean;

  @Column({ nullable: true })
  type: string; // e.g. 'order', 'discount', 'system'
  @ManyToOne(() => User, (user) => user.notifications, {
    nullable: true,
    onDelete: "CASCADE",
  })
  user: User;

  @ManyToOne(
    () => require("../../admin/entities/admin.entity").Admin,
    (admin: any) => admin.adminNotifications,
    { nullable: true, onDelete: "CASCADE" }
  )
  admin: any;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
