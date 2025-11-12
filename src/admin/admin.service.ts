import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Admin } from "./entities/admin.entity";
import * as bcrypt from "bcrypt";
import { CreateAdminDto } from "./dto/create-admin.dto";

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(Admin)
    private readonly adminRepo: Repository<Admin>
  ) {}

  async create(dto: CreateAdminDto) {
    const exists = await this.adminRepo.findOne({
      where: { email: dto.email },
    });
    if (exists) throw new BadRequestException("Email already exists");

    const hashed = await bcrypt.hash(dto.password, 10);

    const admin = this.adminRepo.create({
      email: dto.email,
      password: hashed,
      phone: dto.phone || null,
      first_name: dto.first_name,
      last_name: dto.last_name,
      role: dto.role || "admin",
    });

    const saved = await this.adminRepo.save(admin);
    delete (saved as any).password;
    return saved;
  }

  async count() {
    return this.adminRepo.count();
  }

  async createOwner(dto: CreateAdminDto) {
    const exists = await this.adminRepo.findOne({ where: { email: dto.email } });
    if (exists) throw new BadRequestException("Email already exists");
    const hashed = await bcrypt.hash(dto.password, 10);
    const admin = this.adminRepo.create({
      email: dto.email,
      password: hashed,
      phone: dto.phone || null,
      first_name: dto.first_name,
      last_name: dto.last_name,
      role: "owner",
    });
    const saved = await this.adminRepo.save(admin);
    delete (saved as any).password;
    return saved;
  }

  async findAll() {
    const admins = await this.adminRepo.find();
    return admins.map(({ password, ...rest }) => rest);
  }

  async findOne(id: number) {
    const admin = await this.adminRepo.findOne({ where: { id } });
    if (!admin) throw new NotFoundException("Admin not found");
    const { password, ...result } = admin;
    return result;
  }

  async findByEmail(email: string): Promise<Admin | null> {
    return await this.adminRepo.findOne({ where: { email } });
  }

  async update(id: number, dto: Partial<Admin>) {
    const admin = await this.adminRepo.findOne({ where: { id } });
    if (!admin) throw new NotFoundException("Admin not found");

    if (dto.email) {
      const exists = await this.adminRepo.findOne({
        where: { email: dto.email },
      });
      if (exists && exists.id !== id) {
        throw new BadRequestException("Email already exists");
      }
      admin.email = dto.email;
    }

    if (dto.password) {
      admin.password = await bcrypt.hash(dto.password, 10);
    }

    if (dto.role) {
      admin.role = dto.role;
    }

    const updated = await this.adminRepo.save(admin);
    const { password, ...result } = updated;
    return result;
  }

  async remove(id: number) {
    const admin = await this.adminRepo.findOne({ where: { id } });
    if (!admin) throw new NotFoundException("Admin not found");
    return this.adminRepo.remove(admin);
  }
}
