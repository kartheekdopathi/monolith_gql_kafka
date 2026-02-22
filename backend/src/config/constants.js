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