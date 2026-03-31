const connectQueue = require('../rabbitMQ/rabbitmq')
const axios = require('axios')

async function startWorkers(){
    const { channel, QUEUE } = await connectQueue()

    console.log("Worker started. listening to queue : ", QUEUE)

    channel.consume(QUEUE, async (msg) => {
        if (!msg) return

        const application = JSON.parse(msg.content.toString())

        console.log("message received:", application.id)

        try {
            await new Promise(res => setTimeout(res, 3000))

            console.log("Calling internal API for:", application.id)

            const response = await axios.post(
                "http://localhost:3000/internal/update-status",
                {
                    id: application.id,
                    status: "PROCESSED"
                }
            )

            console.log(" API response:", response.data)
            console.log(`updated via API through consumer : ${application.id}  and name :${application.name}`)

            channel.ack(msg)

        } catch (err) {
            console.log(" Worker error:", err.message)

            // log error
            if (err.response) {
                console.log("API error response:", err.response.data)
            }
        }
    })
}

startWorkers()