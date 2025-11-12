import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { OrderItem } from "./entities/order_item.entity";
import { CreateOrderItemDto } from "./dto/create-order_item.dto";
import { UpdateOrderItemDto } from "./dto/update-order_item.dto";

@Injectable()
export class OrderItemsService {
  constructor(
    @InjectRepository(OrderItem)
    private readonly orderItemRepository: Repository<OrderItem>
  ) {}

  create(createOrderItemDto: CreateOrderItemDto) {
    const orderItem = this.orderItemRepository.create(createOrderItemDto);
    return this.orderItemRepository.save(orderItem);
  }

  findAll() {
    return this.orderItemRepository.find({
      relations: ["order", "book"],
    });
  }

  async findOne(id: number) {
    const orderItem = await this.orderItemRepository.findOne({
      where: { id },
      relations: ["order", "book"],
    });
    if (!orderItem) throw new NotFoundException(`Order item ${id} not found`);
    return orderItem;
  }

  async update(id: number, updateOrderItemDto: UpdateOrderItemDto) {
    const item = await this.findOne(id);
    Object.assign(item, updateOrderItemDto);
    return this.orderItemRepository.save(item);
  }

  async remove(id: number) {
    const item = await this.findOne(id);
    return this.orderItemRepository.remove(item);
  }
}
