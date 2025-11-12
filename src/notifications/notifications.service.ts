import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Notification } from "./entities/notification.entity";
import { CreateNotificationDto } from "./dto/create-notification.dto";
import { UsersService } from "../users/users.service";
import { AdminService } from "../admin/admin.service";
import { Admin } from "../admin/entities/admin.entity";

@Injectable()
export class NotificationsService {
  constructor(
    @InjectRepository(Notification)
    private readonly notificationRepo: Repository<Notification>,
    private readonly usersService: UsersService,
    private readonly adminService: AdminService
  ) {}

  async create(dto: CreateNotificationDto) {
    const notification = this.notificationRepo.create({
      title: dto.title,
      message: dto.message,
      type: dto.type || "system",
    });

    if (dto.userId) {
      const user = await this.usersService.findOne(dto.userId);
      if (!user) throw new NotFoundException("User not found");
      notification.user = user;
    }

    if (dto.adminId) {
      const admin = await this.adminService.findOne(dto.adminId);
      if (!admin) throw new NotFoundException("Admin not found");
      notification.admin = admin as Admin;
    }

    return this.notificationRepo.save(notification);
  }

  async findAll() {
    return this.notificationRepo.find({
      relations: ["user", "admin"],
      order: { created_at: "DESC" },
    });
  }

  async findByUser(userId: number) {
    const user = await this.usersService.findOne(userId);
    if (!user) throw new NotFoundException("User not found");
    return this.notificationRepo.find({
      where: { user: { id: userId } },
      relations: ["user", "admin"],
      order: { created_at: "DESC" },
    });
  }

  async findByAdmin(adminId: number) {
    const admin = await this.adminService.findOne(adminId);

    if (!admin) throw new NotFoundException("Admin not found");
    return this.notificationRepo.find({
      where: { admin: { id: adminId } },
      relations: ["user", "admin"],
      order: { created_at: "DESC" },
    });
  }

  async findOne(id: number) {
    const notification = await this.notificationRepo.findOne({
      where: { id },
      relations: ["user", "admin"],
    });
    if (!notification) throw new NotFoundException("Notification not found");
    return notification;
  }

  async markAsRead(id: number) {
    const notification = await this.findOne(id);
    notification.is_read = true;
    return this.notificationRepo.save(notification);
  }

  async remove(id: number) {
    const notification = await this.findOne(id);
    await this.notificationRepo.remove(notification);
    return { message: "Notification deleted" };
  }
}
