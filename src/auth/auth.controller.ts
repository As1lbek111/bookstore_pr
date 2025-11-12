import {
  Controller,
  Post,
  Body,
  Res,
  Param,
  ParseIntPipe,
  Get,
  HttpCode,
  HttpStatus,
  Req,
  UnauthorizedException,
  ForbiddenException,
  UseGuards,
  Query,
} from "@nestjs/common";
import { Request, Response } from "express";
import { AuthService } from "./auth.service";
import { CreateUserDto } from "../users/dto/create-user.dto";
import { CreateAdminDto } from "../admin/dto/create-admin.dto";
import { LoginDto } from "../users/dto/login.dto";
import { JwtAuthGuard } from "./guards/jwt-auth.guard";
import { RolesGuard } from "./guards/roles.guard";
import { Roles } from "./decorators/roles.decorator";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";

@ApiTags("auth")
@Controller("auth")
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post("user/register")
  @ApiOperation({ summary: "Register user", description: "Registers a user and sends a verification email" })
  registerUser(@Body() dto: CreateUserDto) {
    return this.authService.registerUser(dto);
  }

  @Post("user/login")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Login user", description: "Logs in a user and returns access token; sets refresh token cookie" })
  loginUser(@Body() dto: LoginDto, @Res({ passthrough: true }) res: Response) {
    return this.authService.loginUser(dto, res);
  }

  @Post("user/logout")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Logout user", description: "Clears refresh token and invalidates session" })
  logoutUser(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const refreshToken = req.cookies?.refreshToken;

    if (!refreshToken) {
      throw new UnauthorizedException("Refresh token not found");
    }

    return this.authService.logoutUser(refreshToken, res);
  }

  @Post("user/verify")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Verify email", description: "Verifies user email using a token sent via email" })
  verifyEmail(@Body("token") token: string) {
    return this.authService.verifyEmail(token);
  }

  @Get("user/verify")
  @ApiOperation({ summary: "Verify email (GET)", description: "Verifies email using query token: /auth/user/verify?token=..." })
  verifyEmailGet(@Query("token") token: string) {
    return this.authService.verifyEmail(token);
  }

  @Get("verify-email")
  @ApiOperation({ summary: "Verify email (compat)", description: "Compatibility route: /auth/verify-email?token=..." })
  verifyEmailCompat(@Query("token") token: string) {
    return this.authService.verifyEmail(token);
  }

  @Post("user/resend-verification")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Resend verification", description: "Resends email verification link to the given email" })
  resendVerification(@Body("email") email: string) {
    return this.authService.resendVerification(email);
  }

  @Post("user/refresh/:id")
  async refreshUserToken(
    @Param("id", ParseIntPipe) userId: number,
    @Req() req: Request,
    @Res() res: Response
  ) {
    const refreshToken = req.cookies?.refreshToken;
    if (!refreshToken)
      throw new ForbiddenException("No refresh token provided");

    const result = await this.authService.refreshUserToken(
      userId,
      refreshToken,
      res
    );
    return res.json(result);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("owner")
  @ApiBearerAuth()
  @ApiOperation({ summary: "Register admin (owner only)", description: "Owner creates a new admin" })
  @Post("admin/register")
  registerAdmin(@Body() dto: CreateAdminDto) {
    return this.authService.registerAdmin(dto);
  }

  @Post("admin/login")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Login admin", description: "Logs in an admin or owner and returns access token; sets refresh token cookie" })
  loginAdmin(@Body() dto: LoginDto, @Res({ passthrough: true }) res: Response) {
    return this.authService.loginAdmin(dto, res);
  }

  @Post("admin/logout")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Logout admin", description: "Clears admin refresh token" })
  logoutAdmin(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const refreshToken = req.cookies?.refreshToken;

    if (!refreshToken) {
      throw new UnauthorizedException("Refresh token not found");
    }

    return this.authService.logoutAdmin(refreshToken, res);
  }



  @Post("admin/refresh/:id")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Refresh admin token", description: "Refreshes admin JWT tokens" })
  refreshAdminToken(
    @Param("id", ParseIntPipe) adminId: number,
    @Body("refreshToken") refreshToken: string,
    @Res({ passthrough: true }) res: Response
  ) {
    return this.authService.refreshAdminToken(adminId, refreshToken, res);
  }
}


// import {
//   Controller,
//   Post,
//   Body,
//   Get,
//   Param,
//   ParseIntPipe,
//   Delete,
//   Patch,
//   UseGuards,
//   Req,
//   ForbiddenException,
// } from "@nestjs/common";
// import { AdminService } from "./admin.service";
// import { CreateAdminDto } from "./dto/create-admin.dto";
// import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
// import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
// import { RolesGuard } from "../auth/guards/roles.guard";
// import { Roles } from "../auth/decorators/roles.decorator";

// @ApiTags("admin")
// @Controller("admin")
// export class AdminController {
//   constructor(private readonly adminService: AdminService) {}

//   @Post()
//   create(@Body() dto: CreateAdminDto) {
//     return this.adminService.create(dto);
//   }

//   @UseGuards(JwtAuthGuard, RolesGuard)
//   @Roles("owner")
//   @ApiBearerAuth()
//   @Get()
//   findAll() {
//     return this.adminService.findAll();
//   }

//   @UseGuards(JwtAuthGuard)
//   @ApiBearerAuth()
//   @Get(":id")
//   async findOne(@Param("id", ParseIntPipe) id: number, @Req() req) {
//     const user = req.user; // comes from JWT payload (sub, role, etc.)

//     // Only the same admin OR the owner can view this
//     if (user.role !== "owner" && user.sub !== id) {
//       throw new ForbiddenException("You can only view your own account");
//     }

//     return this.adminService.findOne(id);
//   }

//   @UseGuards(JwtAuthGuard)
//   @ApiBearerAuth()
//   @Patch(":id")
//   async update(
//     @Param("id", ParseIntPipe) id: number,
//     @Body() dto: Partial<CreateAdminDto>,
//     @Req() req
//   ) {
//     const user = req.user;

//     if (user.role !== "owner" && user.sub !== id) {
//       throw new ForbiddenException("You can only update your own profile");
//     }

//     return this.adminService.update(id, dto);
//   }

//   @UseGuards(JwtAuthGuard, RolesGuard)
//   @Roles("owner")
//   @ApiBearerAuth()
//   @Delete(":id")
//   remove(@Param("id", ParseIntPipe) id: number) {
//     return this.adminService.remove(id);
//   }
// }
