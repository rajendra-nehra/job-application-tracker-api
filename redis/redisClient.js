const redis = require('redis')

const client = redis.createClient()

client.on("connect", () => {
    console.log("connecting to redis.....")
})

client.on("ready", () => {
    console.log("ready....")
})

client.on("error", (err) => {
    console.log("redis error: ", err)
})

async function connectRedis() {
    if (!client.isOpen) {
        await client.connect()
        console.log("Redis connected")
    }
}

module.exports = { client, connectRedis }