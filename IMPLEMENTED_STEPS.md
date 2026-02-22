# Monolith-app — Steps, Explanation & Code (Implemented)

## Project Folder Structure

```
monolith-app/
│
├── docker-compose.yml        # Kafka + ZooKeeper + (optional) MySQL
│
├── backend/
│   ├── package.json
│   ├── package-lock.json
│   ├── .env                  # DB, JWT, Kafka configs
│   │
│   ├── src/
│   │   ├── index.js          # App entry (Express + GraphQL + Kafka)
│   │   ├── db.js             # MySQL connection (Sequelize)
│   │   ├── auth.js           # JWT utilities
│   │   │
│   │   ├── models/
│   │   │   └── User.js       # Sequelize User model
│   │   │
│   │   ├── graphql/
│   │   │   ├── schema.js     # GraphQL type definitions
│   │   │   └── resolvers.js  # Queries & Mutations
│   │   │
│   │   ├── kafka/
│   │   │   ├── producer.js   # Kafka producer
│   │   │   └── consumer.js   # Kafka consumer
│   │   │
│   │   └── config/
│   │       └── constants.js  # App constants (optional)
│   │
│   └── README.md             # Backend docs
│
├── frontend/
│   ├── package.json
│   ├── package-lock.json
│   │
│   ├── public/
│   │   └── index.html
│   │
│   ├── src/
│   │   ├── index.js
│   │   ├── App.js
│   │   ├── index.css
│   │   │
│   │   ├── apollo/
│   │   │   └── client.js    # Apollo Client config
│   │   │
│   │   ├── graphql/
│   │   │   ├── queries.js   # GraphQL queries
│   │   │   └── mutations.js # GraphQL mutations
│   │   │
│   │   ├── components/
│   │   │   ├── Register.js
│   │   │   └── UserList.js
│   │   │
│   │   └── services/
│   │       └── auth.js      # API helpers (optional)
│   │
│   └── README.md             # Frontend docs
│
└── README.md                 # Project overview
```


This document follows the step-by-step plan you provided and shows which steps are implemented in the repository. For each step I include a short explanation, the relevant code (where applicable), and a status marker.

Legend:
- ✅ Done (file/code present in repo)
- ⚠️ Manual / needs runtime verification (Docker / running services)
- ⏳ Not implemented yet

---

**STEP 0 — Prerequisites**
- Install Node.js (LTS) and Docker Desktop with WSL2 enabled.
- Verify by running `node -v`, `npm -v`, `docker --version`, `docker compose version`.

Status: ⚠️ Manual verification required

---

**STEP 1 — Project structure**
The repository contains the following backend files (present in this workspace):
- `backend/package.json` ✅
- `backend/package-lock.json` ✅
- `backend/.env` ✅
- `backend/src/index.js` ✅
- `backend/src/db.js` ✅
- `backend/src/auth.js` ✅
- `backend/src/models/User.js` ✅
- `backend/src/graphql/schema.js` ✅
- `backend/src/graphql/resolvers.js` ✅
- `backend/src/kafka/producer.js` ✅
- `backend/src/kafka/consumer.js` ✅
- `backend/src/config/constants.js` ✅

This matches the intended structure.

---

**STEP 2 — Docker setup (Kafka + Zookeeper + MySQL)**
Create `docker-compose.yml` in project root. Example content (from your steps):

```yaml
services:
  zookeeper:
    image: confluentinc/cp-zookeeper:7.5.0
    container_name: zookeeper
    ports:
      - "2181:2181"
    environment:
      ZOOKEEPER_CLIENT_PORT: 2181
      ZOOKEEPER_TICK_TIME: 2000

  kafka:
    image: confluentinc/cp-kafka:7.5.0
    container_name: kafka
    ports:
      - "9092:9092"
    depends_on:
      - zookeeper
    environment:
      KAFKA_BROKER_ID: 1
      KAFKA_ZOOKEEPER_CONNECT: zookeeper:2181
      KAFKA_ADVERTISED_LISTENERS: PLAINTEXT://localhost:9092
      KAFKA_LISTENERS: PLAINTEXT://0.0.0.0:9092
      KAFKA_OFFSETS_TOPIC_REPLICATION_FACTOR: 1

  mysql:
    image: mysql:8.0
    container_name: mysql
    ports:
      - "3307:3306"
    environment:
      MYSQL_ROOT_PASSWORD: root
      MYSQL_DATABASE: monolith_app
      MYSQL_USER: appuser
      MYSQL_PASSWORD: apppass
    volumes:
      - mysql_data:/var/lib/mysql

volumes:
  mysql_data:
```

Status: ⚠️ You must run Docker compose locally to verify containers are Up:

```bash
docker compose up -d
docker compose ps
```

---

**STEP 3 — Verify MySQL database**
Connect to MySQL container and check DB existence:

```bash
docker exec -it mysql mysql -u appuser -p
# password: apppass
SHOW DATABASES;
USE monolith_app;
```

Status: ⚠️ Manual verification required (runtime)

---

**STEP 4 — Backend initialization**
Initialize npm and install dependencies (example):

```bash
cd monolith-app/backend
npm init -y
npm install express apollo-server-express graphql
npm install sequelize mysql2
npm install kafkajs dotenv jsonwebtoken
```

Relevant file: `backend/package.json` ✅

Selected `package.json` (dependencies):

```json
{
  "name": "backend",
  "version": "1.0.0",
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

Status: ✅ `package.json` exists in repo.

---

**STEP 5 — Environment variables**
Create `backend/.env` with DB, Kafka and JWT settings. Present in repo (`backend/.env`):

```dotenv
DB_HOST=localhost
DB_PORT=3307
DB_NAME=monolith_app
DB_USER=appuser
DB_PASSWORD=apppass

KAFKA_BROKER=localhost:9092
JWT_SECRET=supersecret
```

Status: ✅ `.env` file present (verify values before running in your environment).

---

**STEP 6 — MySQL connection (Sequelize)**
File: `backend/src/db.js` (present)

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

Status: ✅ Implemented in `src/db.js`.

---

**STEP 7 — Sequelize model**
File: `backend/src/models/User.js` (present)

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

Status: ✅ Implemented.

---

**STEP 8 — Sync database tables**
Quick test snippet (you can run it once to create tables):

```javascript
const sequelize = require('./db');
require('./models/User');

(async () => {
  await sequelize.sync({ alter: true });
  console.log('Tables created');
})();
```

In the main `index.js` the app calls `await sequelize.sync()` which will also create tables on startup.

File: `backend/src/index.js` (present):

```javascript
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

Status: ✅ Implemented — calling `node src/index.js` will sync DB (if DB accessible).

---

**STEP 9 — GraphQL schema**
File: `backend/src/graphql/schema.js` (present)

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

Status: ✅ Implemented.

---

**STEP 10 — GraphQL resolvers**
File: `backend/src/graphql/resolvers.js` (present)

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

Status: ✅ Implemented (includes event publish and login token generation).

---

**STEP 11 — Start GraphQL server**
Start the backend with:

```bash
cd monolith-app/backend
node src/index.js
# or add "start" script to package.json and run `npm start`
```

GraphQL playground will be available at `http://localhost:4000/graphql` once server is running and DB is reachable.

Status: ⚠️ Runtime: ensure Docker MySQL is running and `.env` values are correct; code is present in `src/index.js`.

---

**STEP 12 — Test GraphQL**
Example operations (use GraphQL playground):

Create user mutation:
```graphql
mutation {
  createUser(name: "Ram", email: "ram@test.com", password: "1234") {
    id
    name
  }
}
```

Query users:
```graphql
query {
  users {
    id
    name
    email
  }
}
```

Status: ✅ Code present; runtime testing required.

---

**STEP 13 — Kafka setup (producer)**
File: `backend/src/kafka/producer.js` (present)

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

Notes & improvement suggestions:
- This producer connects on every call; for production connect once at startup and reuse the `producer`.

Status: ✅ Implemented (code present).

---

**STEP 14 — Kafka consumer (complete the loop)**
File: `backend/src/kafka/consumer.js` (present)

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

`src/index.js` requires this file so the consumer starts with the server.

Status: ✅ Implemented.

---

**STEP 15 — Trigger Kafka from GraphQL**
`resolvers.createUser` calls `sendEvent(...)` after creating a DB user (see resolvers above). The consumer prints received events. Example console output when creating a user should be:

```
📩 Kafka event received: { type: 'USER_CREATED', payload: { id: 1, email: '...' } }
```

Status: ✅ Implemented — runtime verification required.

---

**STEP 16 — JWT Authentication**
File: `backend/src/auth.js` (present)

```javascript
const jwt = require('jsonwebtoken');

exports.generateToken = (user) =>
  jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET, {
    expiresIn: '1d',
  });
```

`graphql/schema.js` includes `login` mutation and `resolvers.js` implements `login` which returns `generateToken(user)` on successful credential check.

Important security notes:
- Passwords are stored and compared as plain text — this is insecure. Use `bcrypt` to hash passwords on creation and compare hashes on login.
- Add Apollo context to validate JWT and protect resolvers.

Status: ✅ Token generation implemented; password hashing and token validation middleware are pending.

---

**STEP 17 — Clean testing (before frontend)**
Recommended steps to test the full flow:
1. Start Docker services (MySQL + Kafka + Zookeeper).
2. Start backend: `node src/index.js`.
3. In GraphQL playground create a user, then run `login` to retrieve token.
4. Add `Authorization: Bearer <token>` header and test protected resolvers (if/when implemented).

Status: ⚠️ Manual testing required.

---

**STEP 18 — App constants**
File: `backend/src/config/constants.js` (present)

```javascript
module.exports = {
  APP: { NAME: 'monolith-app', VERSION: '1.0.0' },
  SERVER: { PORT: 4000 },
  KAFKA: { TOPICS: { USER_EVENTS: 'user-events' }, GROUPS: { MONOLITH: 'monolith-group' } },
  JWT: { EXPIRES_IN: '1d' },
  ROLES: { ADMIN: 'ADMIN', USER: 'USER' },
};
```

Status: ✅ Implemented.

---

## Summary — What is implemented now (in-repo)
- Backend files present and mostly wired: `index.js`, `db.js`, `auth.js`, `models/User.js`, `graphql/schema.js`, `graphql/resolvers.js`, `kafka/producer.js`, `kafka/consumer.js`, `config/constants.js`, `package.json`, `.env`. ✅
- Docker compose must be run locally to start Kafka and MySQL (runtime). ⚠️
- Basic JWT generation is present; password hashing and token verification middleware are not implemented. ⏳
- Kafka producer/consumer are implemented for demo usage; producer lifecycle can be improved. ✅

---

## Recommended next steps (I can implement any of these):
- (A) Add password hashing with `bcrypt` and update `createUser`/`login` flows.
- (B) Add Apollo Server context and middleware to validate JWT and protect resolvers.
- (C) Refactor `kafka/producer.js` to connect once (at app start) and reuse producer; add graceful shutdown handling.
- (D) Add a `Dockerfile` for the backend and include it in `docker-compose.yml` to run the backend as a container.
- (E) Implement the frontend React + Apollo `Register` and `Login` flows.

Tell me which letter you want next and I will implement it.

---

*Document created from repository files and your provided steps.*

---

## FRONTEND — Steps, commands & example code

This section shows the frontend steps and the exact features implemented during this session. Status markers indicate what's implemented in the repo and what still needs runtime verification.

Legend:
- ✅ Done (file/code present and wired)
- ⚠️ Manual / needs runtime verification (containers, backend)
- ⏳ Not implemented yet / template

Status: ✅ Frontend scaffold created and wired; runtime verification needed for end-to-end flows.

STEP F1 — Frontend `src` layout (implemented)

Current `src` structure (implemented):

```
src/
├── apollo/
│   └── client.js          # Apollo Client config
├── graphql/
│   ├── queries.js         # GraphQL queries
│   └── mutations.js       # GraphQL mutations
├── components/
│   ├── Register.js        # Signup (creates user + logs in)
│   ├── Login.js           # Login form (added)
│   └── UserList.js        # Users list
├── App.js                 # Dashboard default + view navigation
├── index.js               # ApolloProvider wiring
└── index.css
```

Status: ✅ Files created and updated in workspace: `src/apollo/client.js`, `src/graphql/queries.js`, `src/graphql/mutations.js`, `src/components/Register.js`, `src/components/Login.js`, `src/components/UserList.js`, `src/App.js`, `src/index.js`, `src/index.css`.

STEP F2 — Install frontend deps (done)

Commands used and status:

```powershell
cd monolith-app\frontend
npm install
npm install @apollo/client graphql
```

Notes: A `react-scripts` placeholder error was encountered and fixed by updating `package.json` and reinstalling; `node_modules` now contains the correct packages. Status: ✅ `npm install` completed in workspace.

STEP F3 — Apollo client (present)

`src/apollo/client.js` points to the backend GraphQL endpoint and attaches the `Authorization` header from `localStorage`. Update the `uri` if your backend runs on a different host/port.

STEP F4 — GraphQL queries & mutations (`src/graphql`)

Files present and used by the UI:

`src/graphql/queries.js` (GET_USERS) — ✅

`src/graphql/mutations.js` (CREATE_USER, LOGIN) — ✅

STEP F5 — UI components & behavior (implemented)

- `Register.js`: creates a user, calls `login`, saves token to `localStorage`, and navigates back to the dashboard — ✅
- `Login.js`: logs in, saves token, navigates to dashboard; includes a "Create account" button that navigates to the Register form — ✅
- `UserList.js`: displays users and has a Refresh button — ✅

Behavioral details implemented in `App.js`:
- Dashboard is shown by default when visiting `/` (client-side view) — ✅
- When not logged in: Dashboard shows `Login` and `Create account` buttons and the `UserList` below — ✅
- When logged in: Dashboard shows only a `Logout` button (per your request) and the `UserList` remains visible — ✅
- Clicking `Logout` clears the token and redirects to the `Login` view — ✅

If you prefer hiding `UserList` when logged in or replacing this with real URL routes, I can implement `react-router` instead.

STEP F6 — App & index wiring (adjustments)

- `src/index.js` wraps `App` with `ApolloProvider` (imported from `@apollo/client/react`) and uses `client` from `src/apollo/client.js` — ✅
- Some Apollo imports were updated to import hooks and `ApolloProvider` from `@apollo/client/react` to avoid export mismatches with the installed package — ✅

STEP F7 — Run frontend (how to test)

Start the dev server (from `monolith-app\\frontend`):

```powershell
cd monolith-app\frontend
npm start
# Open http://localhost:3000
```

Quick test scenario:
1. Open `http://localhost:3000` — you should see the Dashboard by default.
2. Click `Login` to open the Login page.
3. Use an existing account (or click `Create account` to register). Register will create the user, automatically log in, store the token, and return to the dashboard.
4. When logged in, click `Logout` — you will be redirected to the Login page and token cleared.

STEP F8 — End-to-end verification (notes)

- Ensure Docker services (MySQL and Kafka) are running and backend started:

```powershell
cd monolith-app\backend
node src/index.js
```

- Then start the frontend dev server and perform the steps above. Confirm the backend console prints Kafka event messages when users are created.

Status: ⚠️ Frontend app runs locally; end-to-end verification requires backend + Docker running on your machine.

STEP F9 — Fixes and notes done during work

- Repaired incorrect `react-scripts` entry in `frontend/package.json` and reinstalled dependencies so `npm start` works — ✅
- Deleted/reinstalled a bad `node_modules/react-scripts` placeholder and re-created `.bin` links when necessary — ✅
- Updated Apollo imports to use the React entry to ensure hooks and `ApolloProvider` are available with the installed `@apollo/client` version — ✅

Security & improvement reminders:
- Backend: implement `bcrypt` hashing for passwords and add JWT validation in Apollo Server context before promoting to production. (I can implement this next.)
- Frontend: storing tokens in `localStorage` is acceptable for demos but consider httpOnly cookies for production.

If you want, I can now:
- (A) Implement password hashing and update login flow (backend).
- (B) Add Apollo Server context/auth middleware (backend) to protect resolvers.
- (C) Replace the simple client-side view switches with `react-router` URL-based routing (frontend).
- (D) Dockerize the backend and wire the backend into `docker-compose.yml`.

Tell me which option to implement next and I'll add it to the plan and update the document accordingly.

Status: ✅ Frontend sources and requested UI behavior implemented in the repo; runtime testing pending.


