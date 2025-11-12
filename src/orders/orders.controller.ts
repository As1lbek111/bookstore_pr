import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Patch,
  Delete,
  ParseIntPipe,
  Query,
  UseGuards,
  Req,
} from "@nestjs/common";
import { OrdersService } from "./orders.service";
import { CreateOrderDto } from "./dto/create-order.dto";
import { UpdateOrderDto } from "./dto/update-order.dto";
import { QueryOrderDto } from "./dto/query-order.dto";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { AdminGuard } from "../auth/guards/admin.guard";
import { ApiBearerAuth, ApiBody, ApiOperation, ApiTags } from "@nestjs/swagger";

@ApiTags("orders")
@Controller("orders")
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Create order", description: "Authenticated users create an order with items; stock is validated and captured." })
  @ApiBody({
    schema: {
      example: {
        user_id: 1,
        courier_id: 2,
        status: "pending",
        delivery_status: "preparing",
        expected_delivery: "2025-11-30T12:00:00.000Z",
        items: [
          { book_id: 10, quantity: 2 },
          { book_id: 11, quantity: 1 }
        ]
      }
    }
  })
  create(@Body() createOrderDto: CreateOrderDto) {
    return this.ordersService.create(createOrderDto);
  }

  @Get()
  @UseGuards(JwtAuthGuard, AdminGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "List orders (admin)", description: "Admins list all orders with filters, pagination and sorting." })
  findAll(@Query() query: QueryOrderDto) {
    return this.ordersService.findAll(query);
  }

  @Get("me")
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "List my orders", description: "Authenticated user lists own orders with filters, pagination and sorting." })
  findMine(@Req() req: any, @Query() query: QueryOrderDto) {
    return this.ordersService.findMine(req.user, query);
  }

  @Get(":id")
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Get order", description: "Admin can view any order; user can only view own order." })
  findOne(@Req() req: any, @Param("id", ParseIntPipe) id: number) {
    return this.ordersService.findOneFor(req.user, id);
  }

  @Patch(":id")
  @UseGuards(JwtAuthGuard, AdminGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Update order (admin)", description: "Admins can update order status or delivery status." })
  @ApiBody({
    schema: {
      example: {
        status: "confirmed",
        delivery_status: "on_the_way"
      }
    }
  })
  update(
    @Param("id", ParseIntPipe) id: number,
    @Body() updateOrderDto: UpdateOrderDto
  ) {
    return this.ordersService.update(id, updateOrderDto);
  }

  @Delete(":id")
  @UseGuards(JwtAuthGuard, AdminGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Delete order (admin)", description: "Admins can delete an order." })
  remove(@Param("id", ParseIntPipe) id: number) {
    return this.ordersService.remove(id);
  }
}
