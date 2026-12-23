import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { loadEnvFile } from 'node:process';
import { DataSource } from 'typeorm';
import { databaseEntities } from './entities';
import { validateEnvironment } from '../environment';

if (existsSync('.env')) {
  loadEnvFile('.env');
}

const env = validateEnvironment(process.env);

export default new DataSource({
  type: 'postgres',
  host: env.DB_HOST,
  port: env.DB_PORT,
  database: env.DB_NAME,
  username: env.DB_USER,
  password: env.DB_PASSWORD,
  entities: databaseEntities,
  migrations: [join(__dirname, 'migrations', '*.js')],
  uuidExtension: 'pgcrypto',
  installExtensions: false,
  synchronize: false,
});
