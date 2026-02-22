const jwt = require('jsonwebtoken');
const CONSTANTS = require('./config/constants');

exports.generateToken = (user) =>
  jwt.sign(
    { id: user.id, email: user.email },
    process.env.JWT_SECRET,
    {
      expiresIn: CONSTANTS.JWT.EXPIRES_IN,
    }
  );