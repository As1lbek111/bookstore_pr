import { IsEmail, IsString, Length, IsOptional, IsIn } from "class-validator";
import { CreateUserDto } from "../../users/dto/create-user.dto";

export class CreateAdminDto extends CreateUserDto {
  @IsOptional()
  @IsIn(["admin", "owner"])
  role?: "admin" | "owner";
}
