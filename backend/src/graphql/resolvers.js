const User = require('../models/User');
const sendEvent = require('../kafka/producer');
const { generateToken } = require('../auth');

module.exports = {
  Query: {
    users: () => User.findAll(),
  },
  Mutation: {
    createUser: async (_, args) => {
      const user = await User.create(args);

      // 🔔 Kafka event
      await sendEvent({
        type: 'USER_CREATED',
        payload: {
          id: user.id,
          email: user.email,
        },
      });

      return user;
    },
    login: async (_, { email, password }) => {
      const user = await User.findOne({ where: { email } });
      if (!user || user.password !== password) {
        throw new Error('Invalid credentials');
      }
      return generateToken(user);
    }
  },
};