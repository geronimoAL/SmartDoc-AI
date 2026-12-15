import 'dotenv/config';
import postgres from '@prisma/orm-postgres/runtime';
import { contractFromJson } from '@prisma/orm-postgres/static';
import type { Contract } from '../../prisma/schema.js';
import contractJson from '../../prisma/schema.json';
import { getDatabaseUrl } from './database-url.js';

export const contract = contractFromJson<Contract>(contractJson);

export const db = postgres({
  contract,
  url: getDatabaseUrl(),
});
