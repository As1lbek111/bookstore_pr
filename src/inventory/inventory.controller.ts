import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  Patch,
  ParseIntPipe,
} from "@nestjs/common";
import { InventoryService } from "./inventory.service";
import { CreateInventoryDto } from "./dto/create-inventory.dto";

@Controller("inventory")
export class InventoryController {
  constructor(private readonly inventoryService: InventoryService) {}

  @Post(":bookId")
  create(
    @Param("bookId", ParseIntPipe) bookId: number,
    @Body() dto: CreateInventoryDto
  ) {
    return this.inventoryService.create(bookId, dto);
  }

  @Get()
  findAll() {
    return this.inventoryService.findAll();
  }

  @Get(":id")
  findOne(@Param("id", ParseIntPipe) id: number) {
    return this.inventoryService.findOne(id);
  }

  @Patch(":id")
  update(
    @Param("id", ParseIntPipe) id: number,
    @Body() dto: Partial<CreateInventoryDto>
  ) {
    return this.inventoryService.update(id, dto);
  }

  @Delete(":id")
  remove(@Param("id", ParseIntPipe) id: number) {
    return this.inventoryService.remove(id);
  }
}
