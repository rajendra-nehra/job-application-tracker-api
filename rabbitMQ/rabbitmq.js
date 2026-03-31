const amqp = require('amqplib')
const QUEUE = "applications"


// update you create new connection each time 

let channel
let connection
async function  connectQueue() {

    if(channel) return {channel , QUEUE}

    connection = await amqp.connect('amqp://localhost')
    channel = await connection.createChannel()

    await channel.assertQueue(QUEUE)
    return {channel , QUEUE}
}

module.exports = connectQueue ;