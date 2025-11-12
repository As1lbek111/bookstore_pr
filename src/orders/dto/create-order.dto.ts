import {
  IsNumber,
  IsEnum,
  IsOptional,
  IsDateString,
  ValidateNested,
  ArrayMinSize,
} from "class-validator";
import { Type } from "class-transformer";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

class CreateOrderItemDto {
  @ApiProperty({ example: 10 })
  @IsNumber()
  book_id: number;

  @ApiProperty({ example: 2 })
  @IsNumber()
  quantity: number;
}

export class CreateOrderDto {
  @ApiProperty({ example: 1 })
  @IsNumber()
  user_id: number;

  @ApiPropertyOptional({ enum: ["pending", "confirmed", "cancelled"], example: "pending" })
  @IsOptional()
  @IsEnum(["pending", "confirmed", "cancelled"])
  status?: string;

  @ApiPropertyOptional({ enum: ["preparing", "on_the_way", "delivered"], example: "preparing" })
  @IsOptional()
  @IsEnum(["preparing", "on_the_way", "delivered"])
  delivery_status?: string;

  @ApiPropertyOptional({ example: 2 })
  @IsOptional()
  @IsNumber()
  courier_id?: number;

  @ApiPropertyOptional({ example: "2025-11-30T12:00:00.000Z" })
  @IsOptional()
  @IsDateString()
  expected_delivery?: string;

  @ApiProperty({ type: [CreateOrderItemDto], example: [ { book_id: 10, quantity: 2 }, { book_id: 11, quantity: 1 } ] })
  @ValidateNested({ each: true })
  @Type(() => CreateOrderItemDto)
  @ArrayMinSize(1)
  items: CreateOrderItemDto[];
}
