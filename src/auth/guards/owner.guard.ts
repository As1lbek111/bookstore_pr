import {
  CanActivate,
  ExecutionContext,
  Injectable,
  ForbiddenException,
} from "@nestjs/common";

@Injectable()
export class OwnerGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const user = request.user;
    const { id } = request.params; // e.g. /users/:id
    if (user.role === "admin") return true; // admin override
    if (user.userId !== Number(id)) {
      throw new ForbiddenException("Access denied — not the owner");
    }
    return true;
  }
}
