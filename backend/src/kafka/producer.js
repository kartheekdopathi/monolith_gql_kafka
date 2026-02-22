const { Kafka } = require('kafkajs');
const CONSTANTS = require('../config/constants');

const kafka = new Kafka({
  brokers: [process.env.KAFKA_BROKER],
});

const producer = kafka.producer();

module.exports = async (message) => {
  await producer.connect();

  await producer.send({
    topic: CONSTANTS.KAFKA.TOPICS.USER_EVENTS,
    messages: [{ value: JSON.stringify(message) }],
  });
};