import { BadRequestException, Body, Controller, Post } from '@nestjs/common';
import { IaService } from '../services/general/ia.service';

@Controller('ia')
export class IaController {
  constructor(private readonly iaService: IaService) {}

  @Post('ask')
  ask(@Body('prompt') prompt: unknown) {
    if (typeof prompt !== 'string' || !prompt.trim()) {
      throw new BadRequestException(
        'Debes incluir una pregunta no vacía en el campo "prompt"',
      );
    }

    return this.iaService.ask(prompt.trim());
  }
}
