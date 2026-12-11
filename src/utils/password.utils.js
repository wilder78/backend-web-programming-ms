const bcrypt = require('bcryptjs');

const SALT_ROUNDS = Number(process.env.BCRYPT_SALT_ROUNDS) || 10;

const hashPassword = async (plainPassword) => {
  const salt = await bcrypt.genSalt(SALT_ROUNDS);
  return bcrypt.hash(String(plainPassword), salt);
};

const comparePassword = async (plainPassword, hashedPassword) => {
  return bcrypt.compare(String(plainPassword), String(hashedPassword));
};

module.exports = {
  hashPassword,
  comparePassword,
};
