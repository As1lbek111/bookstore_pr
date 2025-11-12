import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { User } from "./entities/user.entity";
import { CreateUserDto } from "./dto/create-user.dto";
import { UpdateUserDto } from "./dto/update-user.dto";
import * as bcrypt from "bcrypt";
import { PartialObserver } from "rxjs";
import { QueryUserDto } from "./dto/query-user.dto";

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepo: Repository<User>
  ) {}

  async create(createUserDto: CreateUserDto) {
    const { email, password, confirm_password, phone, is_email_verified } =
      createUserDto;

    if (password !== confirm_password) {
      throw new BadRequestException("Passwords do not match");
    }

    const exists = await this.userRepo.findOne({ where: { email } });
    if (exists) throw new BadRequestException("Email already exists");

    const hashedPassword = await bcrypt.hash(password, 7);

    const user = this.userRepo.create({
      email,
      password: hashedPassword,
      phone: phone ?? null,
      first_name: createUserDto.first_name,
      last_name: createUserDto.last_name,
      is_email_verified: is_email_verified ?? false,
      addresses: [],
      refresh_token: null,
    });

    return this.userRepo.save(user);
  }

  async findAll(query: QueryUserDto) {
    const { email, name, is_email_verified, date_from, date_to, page = 1, limit = 20, sort_by = "created_at", sort_order = "DESC" } = query || ({} as QueryUserDto);
    const qb = this.userRepo.createQueryBuilder("u");
    qb.select(["u.id", "u.email", "u.phone", "u.is_email_verified", "u.created_at", "u.updated_at", "u.first_name", "u.last_name"]);
    if (email) qb.andWhere("u.email = :email", { email });
    if (name) qb.andWhere("(u.first_name ILIKE :name OR u.last_name ILIKE :name)", { name: `%${name}%` });
    if (is_email_verified !== undefined) qb.andWhere("u.is_email_verified = :is_email_verified", { is_email_verified });
    if (date_from) qb.andWhere("u.created_at >= :date_from", { date_from });
    if (date_to) qb.andWhere("u.created_at <= :date_to", { date_to });
    const take = Number(limit) || 20;
    const skip = ((Number(page) || 1) - 1) * take;
    qb.orderBy(`u.${sort_by}`, sort_order as any).skip(skip).take(take);
    const [data, total] = await qb.getManyAndCount();
    return { data, total, page: Number(page) || 1, limit: take };
  }

  async findByEmail(email: string): Promise<User | null> {
    return await this.userRepo.findOne({ where: { email } });
  }

  async findByVerificationToken(token: string): Promise<User | null> {
    return await this.userRepo.findOne({ where: { email_verification_token: token } });
  }

  async findOne(id: number) {
    const user = await this.userRepo.findOne({ where: { id } });
    if (!user) throw new NotFoundException("User not found");
    delete (user as any).password;
    return user;
  }

  async update(id: number, dto: Partial<User>) {
    const user = await this.userRepo.findOne({ where: { id } });
    if (!user) throw new NotFoundException("User not found");

    if (dto.password) {
      user.password = await bcrypt.hash(dto.password, 7);
    }
    if (dto.email && dto.email !== user.email) {
      const exists = await this.userRepo.findOne({
        where: { email: dto.email },
      });
      if (exists) throw new BadRequestException("Email already in use");
      user.email = dto.email;
    }

    if (dto.phone !== undefined) user.phone = dto.phone;
    if (dto.is_email_verified !== undefined)
      user.is_email_verified = dto.is_email_verified;
    if (dto.refresh_token !== undefined) user.refresh_token = dto.refresh_token;
    if (dto.email_verification_token !== undefined)
      user.email_verification_token = dto.email_verification_token;
    if (dto.email_verification_expires !== undefined)
      user.email_verification_expires = dto.email_verification_expires as any;

    await this.userRepo.save(user);
    delete (user as any).password;
    return user;
  }

  async remove(id: number) {
    const user = await this.userRepo.findOne({ where: { id } });
    if (!user) throw new NotFoundException("User not found");
    await this.userRepo.delete(id);
    return { deleted: true };
  }
}
