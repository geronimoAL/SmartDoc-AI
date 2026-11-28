const fs = require('fs');
const path = require('path');

const moduleName = process.argv[2];

if (!moduleName) {
  console.error('❌ Debes indicar el nombre del módulo.');
  console.error('Ejemplo: pnpm generate usuarios');
  process.exit(1);
}

const singularName = moduleName.endsWith('s')
  ? moduleName.slice(0, -1)
  : moduleName;

const pascalCase = (name) =>
  name
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join('');

const ModuleName = pascalCase(moduleName);
const SingularName = pascalCase(singularName);

const basePath = path.join(process.cwd(), 'src', moduleName);

const files = {
  [`${moduleName}.module.ts`]: `
import { Module } from '@nestjs/common';

@Module({
  controllers: [],
  imports: [],
  providers: [],
  exports: [],
})
export class ${ModuleName}Module {}
`,

  [`${moduleName}.provider.ts`]: `
export const providers = [

];
`,

  [`application/controllers/${moduleName}.controller.ts`]: `
import { Controller } from '@nestjs/common';

@Controller('${moduleName}')
export class ${ModuleName}Controller {}
`,

  [`application/services/commands/create-${singularName}.service.ts`]: `
import { Injectable } from '@nestjs/common';

@Injectable()
export class Create${SingularName}Service {
  async execute() {
    // TODO: Implementar creación de ${singularName}
  }
}
`,

  [`application/services/general/${moduleName}.service.ts`]: `
import { Injectable } from '@nestjs/common';

@Injectable()
export class ${ModuleName}Service {
  // Lógica general del módulo
}
`,

  [`application/services/queries/find-all-${moduleName}.service.ts`]: `
import { Injectable } from '@nestjs/common';

@Injectable()
export class FindAll${ModuleName}Service {
  async execute() {
    // TODO: Implementar listado de ${moduleName}
  }
}
`,

  [`domain/dtos/create-${singularName}.dto.ts`]: `
import { IsString } from 'class-validator';

export class Create${SingularName}Dto {
  @IsString()
  name: string;
}
`,

  [`domain/entities/${singularName}.entity.ts`]: `
export class ${SingularName}Entity {
  id: number;
  name: string;
}
`,

  [`domain/enums/${singularName}.enum.ts`]: `
export enum ${SingularName}Enum {
  EXAMPLE = 'EXAMPLE',
}
`,

  [`domain/interfaces/${singularName}.interface.ts`]: `
export interface I${SingularName} {
  id: number;
  name: string;
}
`,

  [`infrastructure/adapters/${singularName}.adapter.ts`]: `
export class ${SingularName}Adapter {
  // Implementación del acceso externo o persistencia
}
`,

  [`infrastructure/middlewares/${singularName}.middleware.ts`]: `
import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';

@Injectable()
export class ${SingularName}Middleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    next();
  }
}
`,

  [`infrastructure/utils/${singularName}.utils.ts`]: `
export class ${SingularName}Utils {
  // Funciones auxiliares del módulo
}
`,
};

Object.entries(files).forEach(([file, content]) => {
  const filePath = path.join(basePath, file);

  fs.mkdirSync(path.dirname(filePath), {
    recursive: true,
  });

  fs.writeFileSync(filePath, content.trimStart());

  console.log(`✓ ${path.relative(process.cwd(), filePath)}`);
});

console.log(`\n✅ Módulo "${moduleName}" creado correctamente.`);