import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Courier } from "./entities/courier.entity";
import { CreateCourierDto } from "./dto/create-courier.dto";
import { UpdateCourierDto } from "./dto/update-courier.dto";

@Injectable()
export class CouriersService {
  constructor(
    @InjectRepository(Courier)
    private readonly courierRepository: Repository<Courier>
  ) {}

  create(createCourierDto: CreateCourierDto) {
    const courier = this.courierRepository.create(createCourierDto);
    return this.courierRepository.save(courier);
  }

  findAll() {
    return this.courierRepository.find({ relations: ["orders"] });
  }

  async findOne(id: number) {
    const courier = await this.courierRepository.findOne({
      where: { id },
      relations: ["orders"],
    });
    if (!courier) throw new NotFoundException(`Courier ${id} not found`);
    return courier;
  }

  async update(id: number, updateCourierDto: UpdateCourierDto) {
    const courier = await this.findOne(id);
    Object.assign(courier, updateCourierDto);
    return this.courierRepository.save(courier);
  }

  async remove(id: number) {
    const courier = await this.findOne(id);
    return this.courierRepository.remove(courier);
  }
}
