export const authConfig = Object.freeze({
  jwt: {
    secret: process.env.JWT_SECRET ?? 'meta-leitura-secret',
    expiresIn: '2h',
  },
  password: {
    saltRounds: Number(process.env.BCRYPT_SALT_ROUNDS ?? 10),
  },
});


