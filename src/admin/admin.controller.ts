import {
  Controller,
  Post,
  Body,
  Get,
  Param,
  ParseIntPipe,
  Delete,
  Patch,
} from "@nestjs/common";
import { AdminService } from "./admin.service";
import { CreateAdminDto } from "./dto/create-admin.dto";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { UseGuards } from "@nestjs/common";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { RolesGuard } from "../auth/guards/roles.guard";
import { Roles } from "../auth/decorators/roles.decorator";
import { Req, ForbiddenException } from "@nestjs/common";
@ApiTags("admin")
@Controller("admin")
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  // @Post()
  create(@Body() dto: CreateAdminDto) {
    return this.adminService.create(dto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("owner")
  @ApiBearerAuth()
  @Get()
  findAll() {
    return this.adminService.findAll();
  }
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Get(":id")
  async findOne(@Param("id", ParseIntPipe) id: number, @Req() req) {
    const user = req.user; 
    if (user.role !== "owner" && user.sub !== id) {
      throw new ForbiddenException("You can only view your own account");
    }

    return this.adminService.findOne(id);
  }
  // @Patch(":id")
  update(
    @Param("id", ParseIntPipe) id: number,
    @Body() dto: Partial<CreateAdminDto>
  ) {
    return this.adminService.update(id, dto);
  }
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("owner")
  @ApiBearerAuth()
  @Delete(":id")
  remove(@Param("id", ParseIntPipe) id: number) {
    return this.adminService.remove(id);
  }
}


