const DEFAULT_PORT = 3333;

export const env = Object.freeze({
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port: Number(process.env.PORT ?? DEFAULT_PORT),
  apiPrefix: '/api/v1',
  mongoUri:
    process.env.MONGODB_URI ??
    'mongodb+srv://artursantoro0311_db_user:VDxMRk06f4ej9dtD@bancoliteratura.mevzer2.mongodb.net/?appName=bancoliteratura',
  mongoDbName: process.env.MONGODB_DB ?? 'metaLeitura',
  googleBooksApiKey: process.env.GOOGLE_BOOKS_API_KEY ?? null,
  clientUrl: process.env.CLIENT_URL ?? 'http://localhost:5173',
});


