import { IsNumber } from "class-validator";

export class CreateOrderItemDto {
  @IsNumber()
  order_id: number;

  @IsNumber()
  book_id: number;

  @IsNumber()
  quantity: number;

  @IsNumber()
  price: number;
}
