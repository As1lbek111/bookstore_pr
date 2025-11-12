import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Address } from "./entities/address.entity";
import { CreateAddressDto } from "./dto/create-address.dto";
import { UsersService } from "../users/users.service";

@Injectable()
export class AddressesService {
  constructor(
    @InjectRepository(Address)
    private readonly addressRepo: Repository<Address>,
    private readonly usersService: UsersService
  ) {}

  async create(userId: number, dto: CreateAddressDto) {
    const user = await this.usersService.findOne(userId);
    const address = this.addressRepo.create({ ...dto, user });
    if (dto.is_default) {
      // Unset previous defaults
      await this.addressRepo.update({ user }, { is_default: false });
    }
    return this.addressRepo.save(address);
  }

  async findAllByUser(userId: number) {
    return this.addressRepo.find({
      where: { user: { id: userId } },
      order: { created_at: "DESC" },
    });
  }

  async findOne(id: number) {
    const address = await this.addressRepo.findOne({ where: { id } });
    if (!address) throw new NotFoundException("Address not found");
    return address;
  }

  async update(id: number, dto: Partial<CreateAddressDto>) {
    const address = await this.findOne(id);
    Object.assign(address, dto);
    return this.addressRepo.save(address);
  }

  async remove(id: number) {
    const address = await this.findOne(id);
    await this.addressRepo.remove(address);
    return { deleted: true };
  }
}
