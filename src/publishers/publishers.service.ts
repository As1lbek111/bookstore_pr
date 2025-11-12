import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Publisher } from "./entities/publisher.entity";
import { CreatePublisherDto } from "./dto/create-publisher.dto";
import { UpdatePublisherDto } from "./dto/update-publisher.dto";

@Injectable()
export class PublishersService {
  constructor(
    @InjectRepository(Publisher)
    private readonly publisherRepo: Repository<Publisher>
  ) {}

  async create(dto: CreatePublisherDto) {
    const publisher = this.publisherRepo.create(dto);
    return this.publisherRepo.save(publisher);
  }

  findAll() {
    return this.publisherRepo.find({ relations: ["books"] });
  }

  async findOne(id: number) {
    const publisher = await this.publisherRepo.findOne({
      where: { id },
      relations: ["books"],
    });
    if (!publisher) throw new NotFoundException("Publisher not found");
    return publisher;
  }

  async update(id: number, dto: UpdatePublisherDto) {
    const publisher = await this.findOne(id);
    Object.assign(publisher, dto);
    return this.publisherRepo.save(publisher);
  }

  async remove(id: number) {
    const publisher = await this.findOne(id);
    return this.publisherRepo.remove(publisher);
  }
}
