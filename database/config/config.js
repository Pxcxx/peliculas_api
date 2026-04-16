require('dotenv').config()

const shouldUseSsl = () => {
  const envUrls = [process.env.DATABASE_URL, process.env.DEV_DATABASE_URL, process.env.TEST_DATABASE_URL];
  return process.env.PGSSLMODE === 'require' || envUrls.some(url => typeof url === 'string' && url.includes('sslmode=require'));
}

const sslOptions = shouldUseSsl() ? {
  dialectOptions: {
    ssl: {
      require: true,
      rejectUnauthorized: false
    }
  }
} : {}

const createConfig = (url) => ({
  url,
  dialect: 'postgres',
  ...sslOptions
})

module.exports = {
  development: createConfig(process.env.DEV_DATABASE_URL),
  test: createConfig(process.env.TEST_DATABASE_URL),
  production: createConfig(process.env.DATABASE_URL),
}
