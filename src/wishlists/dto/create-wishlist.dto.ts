import { IsInt } from "class-validator";

export class CreateWishlistDto {
  @IsInt()
  user_id: number;

  @IsInt()
  book_id: number;
}
