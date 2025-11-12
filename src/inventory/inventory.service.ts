import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Inventory } from "./entities/inventory.entity";
import { CreateInventoryDto } from "./dto/create-inventory.dto";
import { BooksService } from "../books/books.service";

@Injectable()
export class InventoryService {
  constructor(
    @InjectRepository(Inventory)
    private readonly inventoryRepo: Repository<Inventory>,
    private readonly booksService: BooksService
  ) {}

  async create(bookId: number, dto: CreateInventoryDto) {
    const book = await this.booksService.findOne(bookId);
    const existing = await this.inventoryRepo.findOne({
      where: { book: { id: bookId } },
    });

    if (existing)
      throw new Error(`Inventory for book ID ${bookId} already exists`);

    const inventory = this.inventoryRepo.create({
      ...dto,
      book,
    });
    return this.inventoryRepo.save(inventory);
  }

  async findAll() {
    return this.inventoryRepo.find({ relations: ["book"] });
  }

  async findOne(id: number) {
    const item = await this.inventoryRepo.findOne({
      where: { id },
      relations: ["book"],
    });
    if (!item) throw new NotFoundException("Inventory item not found");
    return item;
  }

  async update(id: number, dto: Partial<CreateInventoryDto>) {
    const inventory = await this.findOne(id);
    Object.assign(inventory, dto, {
      last_restock_date: dto.last_restock_date
        ? new Date(dto.last_restock_date)
        : inventory.last_restock_date,
    });
    return this.inventoryRepo.save(inventory);
  }

  async remove(id: number) {
    const inventory = await this.findOne(id);
    await this.inventoryRepo.remove(inventory);
    return { deleted: true };
  }

  async adjustStock(bookId: number, change: number) {
    const inventory = await this.inventoryRepo.findOne({
      where: { book: { id: bookId } },
      relations: ["book"],
    });
    if (!inventory) throw new NotFoundException("Inventory not found");

    inventory.quantity += change;
    if (inventory.quantity < 0) inventory.quantity = 0;

    return this.inventoryRepo.save(inventory);
  }
}
