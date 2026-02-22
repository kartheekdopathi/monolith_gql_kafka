const { Kafka } = require('kafkajs');
const CONSTANTS = require('../config/constants');

const kafka = new Kafka({
  brokers: [process.env.KAFKA_BROKER],
});

const consumer = kafka.consumer({
  groupId: CONSTANTS.KAFKA.GROUPS.MONOLITH,
});

async function startConsumer() {
  await consumer.connect();

  await consumer.subscribe({
    topic: CONSTANTS.KAFKA.TOPICS.USER_EVENTS,
    fromBeginning: true,
  });

  await consumer.run({
    eachMessage: async ({ message }) => {
      const data = JSON.parse(message.value.toString());
      console.log('📩 Kafka event received:', data);
    },
  });
}

startConsumer();