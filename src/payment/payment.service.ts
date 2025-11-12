import { ForbiddenException, Injectable, NotFoundException, BadRequestException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Payment } from "./entities/payment.entity";
import { CreatePaymentDto } from "./dto/create-payment.dto";
import { UpdatePaymentDto } from "./dto/update-payment.dto";
import { User } from "src/users/entities/user.entity";
import { Order } from "src/orders/entities/order.entity";

@Injectable()
export class PaymentsService {
  constructor(
    @InjectRepository(Payment)
    private readonly paymentRepo: Repository<Payment>,
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
    @InjectRepository(Order)
    private readonly orderRepo: Repository<Order>
  ) {}

  async create(userId: number, dto: CreatePaymentDto) {
    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException("User not found");

    const order = await this.orderRepo.findOne({ where: { id: dto.orderId }, relations: ["user"] });
    if (!order) throw new NotFoundException("Order not found");
    if (order.user.id !== userId) throw new ForbiddenException("You do not own this order");

    const existingPaid = await this.paymentRepo.findOne({ where: { order: { id: order.id }, status: "completed" as any } as any });
    if (existingPaid) throw new BadRequestException("Order already paid");

    const expected = Number(order.total_amount);
    if (Number(dto.amount) !== expected) throw new BadRequestException("Invalid payment amount");

    const payment = this.paymentRepo.create({
      user,
      order,
      amount: dto.amount,
      status: "completed",
      payment_method: dto.payment_method ?? undefined,
    });

    const saved = await this.paymentRepo.save(payment);

    order.status = "confirmed" as any;
    await this.orderRepo.save(order);

    return saved;
  }

  findAll() {
    return this.paymentRepo.find({ relations: ["user", "order"] });
  }

  async findMine(userId: number) {
    return this.paymentRepo.find({ where: { user: { id: userId } } as any, relations: ["order"] });
  }

  async findOne(id: number) {
    const payment = await this.paymentRepo.findOne({
      where: { id },
      relations: ["user", "order"],
    });
    if (!payment) throw new NotFoundException(`Payment ${id} not found`);
    return payment;
  }

  async findOneFor(userId: number, id: number) {
    const payment = await this.findOne(id);
    if (payment.user.id !== userId) throw new ForbiddenException("Forbidden");
    return payment;
  }

  async update(id: number, dto: UpdatePaymentDto) {
    const payment = await this.findOne(id);
    Object.assign(payment, dto);
    return this.paymentRepo.save(payment);
  }

  async remove(id: number) {
    const payment = await this.findOne(id);
    return this.paymentRepo.remove(payment);
  }
}
