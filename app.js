const express = require('express')
const authRoutes = require('./routes/authRoutes')
const applicationRoutes = require('./routes/applicationRoutes')
const {connectRedis} = require("./redis/redisClient")
const pool = require("./db/db")


const app = express()
app.use(express.json())

app.get("/" , (req , res)=>{
    res.send("server running")
})

app.use('/auth' , authRoutes)
app.use('/applications' , applicationRoutes)


const { client: redisClient } = require('./redis/redisClient')

app.post("/internal/update-status", async (req, res) => {
    const { id, status } = req.body

    try {
        // update DB
        const result = await pool.query(
            "update applications set status = $1 where id = $2 returning user_id",
            [status, id]
        )

        const userId = result.rows[0].user_id

        // invalidate cache
        await redisClient.del(`applications:${userId}`)
        await redisClient.del(`application:${id}`)

        res.json({ success: true })
    } catch (err) {
        console.log("internal update error  :", err)
        res.status(500).send("failed to update")
    }
})

async function startServer() {
    await connectRedis()

app.listen(3000 , ()=>{
    console.log("server started on localhost 3000")
})
}

startServer()