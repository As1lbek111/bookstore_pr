import { Entity, PrimaryGeneratedColumn, Column, OneToMany, CreateDateColumn, UpdateDateColumn, Unique } from "typeorm";

@Entity({ name: "admins" })
@Unique(["email"])
export class Admin {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "varchar", length: 255 })
  first_name: string;

  @Column({ type: "varchar", length: 255 })
  last_name: string;

  @Column({ type: "varchar", length: 255 })
  email: string;

  @Column({ type: "varchar", length: 255 })
  password: string;

  @Column({ type: "varchar", length: 50, nullable: true })
  phone: string | null;

  @Column({ type: "enum", enum: ["admin", "owner"], default: "admin" })
  role: "admin" | "owner";

  @Column({ type: "varchar", nullable: true })
  refresh_token: string | null;

  @CreateDateColumn({ type: "timestamptz" })
  created_at: Date;

  @UpdateDateColumn({ type: "timestamptz" })
  updated_at: Date;

  @OneToMany(
    () =>
      require("../../notifications/entities/notification.entity").Notification,
    (notification: any) => notification.admin
  )
  adminNotifications: any[];
}
