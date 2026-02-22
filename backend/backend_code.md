# Backend code aggregation

This file collects all backend files from the monolith-app backend folder.

---

## package.json

```json
{
  "name": "backend",
  "version": "1.0.0",
  "description": "",
  "main": "index.js",
  "scripts": {
    "test": "echo \"Error: no test specified\" && exit 1"
  },
  "keywords": [],
  "author": "",
  "license": "ISC",
  "type": "commonjs",
  "dependencies": {
    "apollo-server-express": "^3.13.0",
    "dotenv": "^17.3.1",
    "express": "^4.22.1",
    "graphql": "^16.12.0",
    "jsonwebtoken": "^9.0.3",
    "kafkajs": "^2.2.4",
    "mysql2": "^3.17.4",
    "sequelize": "^6.37.7"
  }
}
```

---

## .env

```dotenv
DB_HOST=localhost
DB_PORT=3307
DB_NAME=monolith_app
DB_USER=appuser
DB_PASSWORD=apppass

KAFKA_BROKER=localhost:9092
JWT_SECRET=supersecret
```

---

## src/index.js

```javascript
// const sequelize = require('./db');
// require('./models/User');

// (async () => {
//   await sequelize.sync({ alter: true });
//   console.log('Tables created');
// })();
require('dotenv').config();
const express = require('express');
const { ApolloServer } = require('apollo-server-express');

const typeDefs = require('./graphql/schema');
const resolvers = require('./graphql/resolvers');
const sequelize = require('./db');

require('./models/User');
require('./kafka/consumer');

async function start() {
  await sequelize.sync();

  const app = express();
  const server = new ApolloServer({ typeDefs, resolvers });

  await server.start();
  server.applyMiddleware({ app });

  app.listen(4000, () =>
    console.log('🚀 GraphQL running at http://localhost:4000/graphql')
  );
}

start();
```

---

## src/db.js

```javascript
require('dotenv').config();
const { Sequelize } = require('sequelize');

const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASSWORD,
  {
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    dialect: 'mysql',
    logging: false,
  }
);

module.exports = sequelize;
```

---

## src/models/User.js

```javascript
const { DataTypes } = require('sequelize');
const sequelize = require('../db');

const User = sequelize.define('User', {
  name: DataTypes.STRING,
  email: DataTypes.STRING,
  password: DataTypes.STRING,
});

module.exports = User;
```

---

## src/config/constants.js

```javascript
// backend/src/config/constants.js

module.exports = {
  APP: {
    NAME: 'monolith-app',
    VERSION: '1.0.0',
  },

  SERVER: {
    PORT: 4000,
  },

  KAFKA: {
    TOPICS: {
      USER_EVENTS: 'user-events',
    },
    GROUPS: {
      MONOLITH: 'monolith-group',
    },
  },

  JWT: {
    EXPIRES_IN: '1d',
  },

  ROLES: {
    ADMIN: 'ADMIN',
    USER: 'USER',
  },
};
```

---

## src/auth.js

```javascript
const jwt = require('jsonwebtoken');

exports.generateToken = (user) =>
  jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET, {
    expiresIn: '1d',
  });
```

---

## src/graphql/schema.js

```javascript
const { gql } = require('apollo-server-express');

module.exports = gql`
  type User {
    id: ID!
    name: String
    email: String
  }

  type Query {
    users: [User]
  }

  type Mutation {
    createUser(name: String!, email: String!, password: String!): User
    login(email: String!, password: String!): String
  }
`;
```

---

## src/graphql/resolvers.js

```javascript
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
```

---

## src/kafka/consumer.js

```javascript
const { Kafka } = require('kafkajs');

const kafka = new Kafka({
  brokers: [process.env.KAFKA_BROKER],
});

const consumer = kafka.consumer({ groupId: 'monolith-group' });

async function startConsumer() {
  await consumer.connect();
  await consumer.subscribe({ topic: 'user-events', fromBeginning: true });

  await consumer.run({
    eachMessage: async ({ message }) => {
      const data = JSON.parse(message.value.toString());
      console.log('📩 Kafka event received:', data);
    },
  });
}

startConsumer();
```

---

## src/kafka/producer.js

```javascript
const { Kafka } = require('kafkajs');

const kafka = new Kafka({
  brokers: [process.env.KAFKA_BROKER],
});

const producer = kafka.producer();

module.exports = async (message) => {
  await producer.connect();
  await producer.send({
    topic: 'user-events',
    messages: [{ value: JSON.stringify(message) }],
  });
};
```

---

## package-lock.json

```json
[TRUNCATED: package-lock.json contents omitted for brevity]
```

---

*End of aggregated backend files.*
