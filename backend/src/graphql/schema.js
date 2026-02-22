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