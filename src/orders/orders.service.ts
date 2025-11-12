import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Order } from "./entities/order.entity";
import { CreateOrderDto } from "./dto/create-order.dto";
import { UpdateOrderDto } from "./dto/update-order.dto";
import { OrderItem } from "../order_items/entities/order_item.entity";
import { Book } from "../books/entities/book.entity";
import { User } from "../users/entities/user.entity";
import { Courier } from "../couriers/entities/courier.entity";
import { QueryOrderDto } from "./dto/query-order.dto";

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order)
    private readonly ordersRepository: Repository<Order>,
    @InjectRepository(OrderItem)
    private readonly orderItemRepo: Repository<OrderItem>,
    @InjectRepository(Book)
    private readonly bookRepo: Repository<Book>,
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
    @InjectRepository(Courier)
    private readonly courierRepo: Repository<Courier>
  ) {}

  async create(createOrderDto: CreateOrderDto) {
    const { user_id, courier_id, expected_delivery, items, status, delivery_status } = createOrderDto;
    if (!items?.length) throw new BadRequestException("items required");

    const user = await this.userRepo.findOne({ where: { id: user_id } });
    if (!user) throw new BadRequestException("invalid user_id");

    let courier: Courier | null = null;
    if (courier_id !== undefined) {
      courier = await this.courierRepo.findOne({ where: { id: courier_id } });
      if (!courier) throw new BadRequestException("invalid courier_id");
    }

    const bookIds = items.map((i) => i.book_id);
    const books = await this.bookRepo.find({ where: bookIds.map((id) => ({ id })) });
    if (books.length !== bookIds.length) throw new BadRequestException("invalid book_id in items");

    const itemsToCreate: { book: Book; quantity: number; price: number }[] = [];
    let total = 0;

    for (const it of items) {
      const book = books.find((b) => b.id === it.book_id)!;
      const qty = Number(it.quantity);
      if (!Number.isFinite(qty) || qty <= 0) throw new BadRequestException("invalid quantity");
      const priceNum = Number(book.price);
      if (!Number.isFinite(priceNum)) throw new BadRequestException("invalid price");
      total += priceNum * qty;
      itemsToCreate.push({ book, quantity: qty, price: priceNum });
    }

    const decremented: { id: number; qty: number }[] = [];
    try {
      for (const it of itemsToCreate) {
        const result = await this.bookRepo
          .createQueryBuilder()
          .update(Book)
          .set({ stock: () => "stock - :qty" })
          .where("id = :id AND stock >= :qty", { id: it.book.id, qty: it.quantity })
          .returning(["id"]) as any;
        const res = await (result as any).execute?.() ?? await (result as any);
        const affected = res?.affected ?? res?.raw?.length ?? 0;
        if (!affected) throw new BadRequestException("insufficient stock");
        decremented.push({ id: it.book.id, qty: it.quantity });
      }

      const order = new Order();
      order.user = user;
      order.total_amount = total as any;
      if (status) order.status = status;
      if (delivery_status) order.delivery_status = delivery_status;
      if (courier) order.courier = courier;
      if (expected_delivery) order.expected_delivery = new Date(expected_delivery);

      const savedOrder = await this.ordersRepository.save(order);

      for (const it of itemsToCreate) {
        const oi = new OrderItem();
        oi.order = savedOrder;
        oi.book = it.book;
        oi.quantity = it.quantity;
        oi.price = it.price as any;
        await this.orderItemRepo.save(oi);
      }

      return await this.findOne(savedOrder.id);
    } catch (e) {
      for (const d of decremented) {
        await this.bookRepo
          .createQueryBuilder()
          .update(Book)
          .set({ stock: () => "stock + :qty" })
          .where("id = :id", { id: d.id })
          .execute();
      }
      throw e;
    }
  }

  async findAll(query: QueryOrderDto) {
    const {
      status,
      delivery_status,
      user_id,
      courier_id,
      date_from,
      date_to,
      min_total,
      max_total,
      page = 1,
      limit = 20,
      sort_by = "created_at",
      sort_order = "DESC",
    } = query || ({} as QueryOrderDto);

    const qb = this.ordersRepository
      .createQueryBuilder("o")
      .leftJoinAndSelect("o.user", "user")
      .leftJoinAndSelect("o.courier", "courier")
      .leftJoinAndSelect("o.items", "items");

    if (status) qb.andWhere("o.status = :status", { status });
    if (delivery_status) qb.andWhere("o.delivery_status = :delivery_status", { delivery_status });
    if (user_id) qb.andWhere("o.userId = :user_id", { user_id });
    if (courier_id) qb.andWhere("o.courierId = :courier_id", { courier_id });
    if (date_from) qb.andWhere("o.created_at >= :date_from", { date_from });
    if (date_to) qb.andWhere("o.created_at <= :date_to", { date_to });
    if (min_total !== undefined) qb.andWhere("o.total_amount >= :min_total", { min_total });
    if (max_total !== undefined) qb.andWhere("o.total_amount <= :max_total", { max_total });

    const take = Number(limit) || 20;
    const skip = ((Number(page) || 1) - 1) * take;
    qb.orderBy(`o.${sort_by}`, sort_order as any).skip(skip).take(take);

    const [data, total] = await qb.getManyAndCount();
    return { data, total, page: Number(page) || 1, limit: take };
  }

  async findMine(user: any, query: QueryOrderDto) {
    const { page = 1, limit = 20, sort_by = "created_at", sort_order = "DESC", status, delivery_status, date_from, date_to, min_total, max_total } =
      query || ({} as QueryOrderDto);
    const qb = this.ordersRepository
      .createQueryBuilder("o")
      .leftJoinAndSelect("o.user", "user")
      .leftJoinAndSelect("o.courier", "courier")
      .leftJoinAndSelect("o.items", "items")
      .andWhere("o.userId = :uid", { uid: user.userId });
    if (status) qb.andWhere("o.status = :status", { status });
    if (delivery_status) qb.andWhere("o.delivery_status = :delivery_status", { delivery_status });
    if (date_from) qb.andWhere("o.created_at >= :date_from", { date_from });
    if (date_to) qb.andWhere("o.created_at <= :date_to", { date_to });
    if (min_total !== undefined) qb.andWhere("o.total_amount >= :min_total", { min_total });
    if (max_total !== undefined) qb.andWhere("o.total_amount <= :max_total", { max_total });
    const take = Number(limit) || 20;
    const skip = ((Number(page) || 1) - 1) * take;
    qb.orderBy(`o.${sort_by}`, sort_order as any).skip(skip).take(take);
    const [data, total] = await qb.getManyAndCount();
    return { data, total, page: Number(page) || 1, limit: take };
  }

  async findOne(id: number) {
    const order = await this.ordersRepository.findOne({
      where: { id },
      relations: ["user", "courier", "items"],
    });
    if (!order) throw new NotFoundException(`Order ${id} not found`);
    return order;
  }

  async findOneFor(user: any, id: number) {
    if (user?.role === "admin") return this.findOne(id);
    const order = await this.ordersRepository
      .createQueryBuilder("o")
      .leftJoinAndSelect("o.user", "user")
      .leftJoinAndSelect("o.courier", "courier")
      .leftJoinAndSelect("o.items", "items")
      .where("o.id = :id", { id })
      .andWhere("o.userId = :uid", { uid: user.userId })
      .getOne();
    if (!order) throw new NotFoundException(`Order ${id} not found`);
    return order;
  }

  async update(id: number, updateOrderDto: UpdateOrderDto) {
    const order = await this.findOne(id);
    Object.assign(order, updateOrderDto);
    return this.ordersRepository.save(order);
  }

  async remove(id: number) {
    const order = await this.findOne(id);
    return this.ordersRepository.remove(order);
  }
}
