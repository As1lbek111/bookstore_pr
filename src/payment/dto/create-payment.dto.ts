import { IsNumber, IsEnum, IsOptional } from "class-validator";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class CreatePaymentDto {
  @ApiProperty({ example: 123 })
  @IsNumber()
  orderId: number;

  @ApiProperty({ example: 49.99 })
  @IsNumber()
  amount: number;

  @ApiPropertyOptional({ enum: ["card", "cash", "paypal"], example: "card" })
  @IsOptional()
  @IsEnum(["card", "cash", "paypal"] as const)
  payment_method?: "card" | "cash" | "paypal";
}
