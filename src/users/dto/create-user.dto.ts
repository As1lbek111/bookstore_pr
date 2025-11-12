// create-user.dto.ts
import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsBoolean,
  IsString,
  MinLength,
  Matches,
} from "class-validator";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class CreateUserDto {
  @ApiProperty({ example: "user@example.com" })
  @IsEmail()
  email: string;

  @ApiProperty({ example: "John" })
  @IsString()
  first_name: string;

  @ApiProperty({ example: "Doe" })
  @IsString()
  last_name: string;

  @ApiProperty({ example: "StrongPass1" })
  @IsString()
  @IsNotEmpty()
  @MinLength(8)
  @Matches(/^(?=.*[A-Z])(?=.*[a-z])(?=.*\d).+$/)
  password: string;

  @ApiProperty({ example: "StrongPass1" })
  @IsString()
  @IsNotEmpty()
  confirm_password: string;

  @ApiPropertyOptional({ example: "+1-202-555-0147" })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiPropertyOptional({ example: false })
  @IsOptional()
  @IsBoolean()
  is_email_verified?: boolean;
}
