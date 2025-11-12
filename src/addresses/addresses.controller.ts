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
import { AddressesService } from "./addresses.service";
import { CreateAddressDto } from "./dto/create-address.dto";

@Controller("addresses")
export class AddressesController {
  constructor(private readonly addressesService: AddressesService) {}

  @Post(":userId")
  create(
    @Param("userId", ParseIntPipe) userId: number,
    @Body() dto: CreateAddressDto
  ) {
    return this.addressesService.create(userId, dto);
  }

  @Get("user/:userId")
  findAllByUser(@Param("userId", ParseIntPipe) userId: number) {
    return this.addressesService.findAllByUser(userId);
  }

  @Get(":id")
  findOne(@Param("id", ParseIntPipe) id: number) {
    return this.addressesService.findOne(id);
  }

  @Patch(":id")
  update(
    @Param("id", ParseIntPipe) id: number,
    @Body() dto: Partial<CreateAddressDto>
  ) {
    return this.addressesService.update(id, dto);
  }

  @Delete(":id")
  remove(@Param("id", ParseIntPipe) id: number) {
    return this.addressesService.remove(id);
  }
}
