import {
  Controller,
  Post,
  Body,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Delete,
  UseGuards,
  Req,
  HttpCode,
  HttpStatus,
} from "@nestjs/common";
import { PaymentsService } from "./payment.service";
import { CreatePaymentDto } from "./dto/create-payment.dto";
import { UpdatePaymentDto } from "./dto/update-payment.dto";
import { JwtAuthGuard } from "src/auth/guards/jwt-auth.guard";
import { AdminGuard } from "src/auth/guards/admin.guard";
import { Request } from "express";
import { ApiBearerAuth, ApiOperation, ApiTags, ApiBody } from "@nestjs/swagger";

@ApiTags("payments")
@Controller("payments")
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: "Create payment for an order (user)", description: "User pays for their own order; amount must equal order total; marks order confirmed on success" })
  @ApiBody({
    schema: {
      example: {
        orderId: 1,
        amount: 49.99,
        payment_method: "card"
      }
    }
  })
  create(@Req() req: Request, @Body() dto: CreatePaymentDto) {
    const userId = (req as any).user?.userId;
    return this.paymentsService.create(userId, dto);
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Get("me")
  @ApiOperation({ summary: "My payments (user)", description: "List payments created by the authenticated user" })
  findMine(@Req() req: Request) {
    const userId = (req as any).user?.userId;
    return this.paymentsService.findMine(userId);
  }

  @UseGuards(JwtAuthGuard, AdminGuard)
  @ApiBearerAuth()
  @Get()
  @ApiOperation({ summary: "List payments (admin)", description: "Admin-only: list all payments" })
  findAll() {
    return this.paymentsService.findAll();
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Get(":id")
  @ApiOperation({ summary: "Get payment by id", description: "Admin can read any; users can only read their own" })
  findOne(@Param("id", ParseIntPipe) id: number, @Req() req: Request) {
    const user = (req as any).user;
    if (!user) return this.paymentsService.findOne(id);
    if (user.role === "admin" || user.role === "owner") return this.paymentsService.findOne(id);
    return this.paymentsService.findOneFor(user.userId, id);
  }

  @UseGuards(JwtAuthGuard, AdminGuard)
  @ApiBearerAuth()
  @Patch(":id")
  @ApiOperation({ summary: "Update payment (admin)", description: "Admin-only: adjust payment metadata" })
  update(@Param("id", ParseIntPipe) id: number, @Body() dto: UpdatePaymentDto) {
    return this.paymentsService.update(id, dto);
  }

  @UseGuards(JwtAuthGuard, AdminGuard)
  @ApiBearerAuth()
  @Delete(":id")
  @ApiOperation({ summary: "Delete payment (admin)", description: "Admin-only: delete a payment" })
  remove(@Param("id", ParseIntPipe) id: number) {
    return this.paymentsService.remove(id);
  }
}
