import { definePrismaConfig } from 'prisma/config';
import 'dotenv/config';
import { defineConfig as ormConfig } from '@prisma/orm-postgres/config';
import { getDatabaseUrl } from './src/prisma/database-url';

export default definePrismaConfig({
  orm: ormConfig({
    contract: './prisma/schema.prisma',
    db: { connection: getDatabaseUrl() },
  }),
  skills: {
    agents: ['claude', 'cursor', 'agents', 'devin'],
  },
});
