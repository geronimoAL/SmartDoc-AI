import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';

@Injectable()
export class ErrorService {
  handleError(error: Error): void {
    if (error instanceof BadRequestException)
      throw new BadRequestException(error.message);
    if (error instanceof NotFoundException)
      throw new NotFoundException(error.message);
    if (error instanceof UnauthorizedException)
      throw new UnauthorizedException(error.message);
    throw new InternalServerErrorException(error.message);
  }
}
