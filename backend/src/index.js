require('dotenv').config();
const express = require('express');
const { ApolloServer } = require('apollo-server-express');

const typeDefs = require('./graphql/schema');
const resolvers = require('./graphql/resolvers');
const sequelize = require('./db');
const CONSTANTS = require('./config/constants');

require('./models/User');
require('./kafka/consumer');

async function start() {
  await sequelize.sync();

  const app = express();

  const server = new ApolloServer({
    typeDefs,
    resolvers,
  });

  await server.start();
  server.applyMiddleware({ app });

  app.listen(CONSTANTS.SERVER.PORT, () => {
    console.log(
      `🚀 ${CONSTANTS.APP.NAME} v${CONSTANTS.APP.VERSION} running at http://localhost:${CONSTANTS.SERVER.PORT}/graphql`
    );
  });
}

start();