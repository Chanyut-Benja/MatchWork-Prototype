require('dotenv').config();
const { Sequelize } = require('sequelize');

const databaseUrl = process.env.DATABASE_URL ? process.env.DATABASE_URL.trim() : '';
const dialect = (process.env.DB_DIALECT || (databaseUrl.startsWith('postgres') ? 'postgres' : 'mysql')).toLowerCase();
const normalizedDialect = dialect === 'postgres' || dialect === 'postgresql' ? 'postgres' : 'mysql';

const requiresSsl =
  process.env.DB_SSL === 'true' ||
  databaseUrl.includes('sslmode=require') ||
  databaseUrl.includes('neon.tech');

const commonOptions = {
  dialect: normalizedDialect,
  logging: process.env.DB_LOGGING === 'true' ? console.log : false,
  pool: {
    max: 10,
    min: 0,
    acquire: 30000,
    idle: 10000
  },
  define: {
    timestamps: true,
    underscored: true
  },
  ...(normalizedDialect === 'postgres' && requiresSsl
    ? {
        dialectOptions: {
          ssl: {
            require: true,
            rejectUnauthorized: false
          }
        }
      }
    : {})
};

const sequelize = databaseUrl
  ? new Sequelize(databaseUrl, commonOptions)
  : new Sequelize(
      process.env.DB_NAME || 'matchwork_db',
      process.env.DB_USER || (normalizedDialect === 'postgres' ? 'postgres' : 'root'),
      process.env.DB_PASSWORD !== undefined ? process.env.DB_PASSWORD : '',
      {
        ...commonOptions,
        host: process.env.DB_HOST || 'localhost',
        port: parseInt(process.env.DB_PORT || (normalizedDialect === 'postgres' ? '5432' : '3306'), 10)
      }
    );

module.exports = sequelize;
