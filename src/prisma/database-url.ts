export function getDatabaseUrl(environment: NodeJS.ProcessEnv = process.env) {
  const isProduction = environment['PRODUCTION'] === 'true';

  if (isProduction) {
    const url = environment['DATABASE_URL_PRODUCTION']?.trim();

    if (!url) {
      throw new Error('Define DATABASE_URL_PRODUCTION in the environment');
    }

    return url;
  }

  const developmentUrl = environment['DATABASE_URL_DEVELOPMENT']?.trim();
  if (developmentUrl) {
    return developmentUrl;
  }

  const user = encodeURIComponent(environment['POSTGRES_USER'] || 'postgres');
  const password = encodeURIComponent(
    environment['POSTGRES_PASSWORD'] || 'postgres',
  );
  const database = encodeURIComponent(
    environment['POSTGRES_DB'] || 'smart_doc_ai',
  );
  const port = environment['POSTGRES_PORT'] || '5432';

  return `postgresql://${user}:${password}@localhost:${port}/${database}?schema=public`;
}
