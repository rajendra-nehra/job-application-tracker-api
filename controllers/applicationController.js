const pool = require("../db/db");
const connectQueue = require("../rabbitMQ/rabbitmq")
const { client: redisClient } = require('../redis/redisClient')

async function submitApplication(req, res) {
  const { name, company_name, role } = req.body;
  const userId = req.user.userId;
  try {
    if (!name || !company_name || !role) {
      return res.status(400).json({
        success: false,
        message: "Missing required fields",
      });
    }
    const result = await pool.query(
      "insert into applications(name , company_name , role , user_id) values ($1 ,$2 ,$3 ,$4) returning *",
      [name, company_name, role, userId],
    );

    //send to queue
    const {channel , QUEUE} = await connectQueue()
    channel.sendToQueue(QUEUE , Buffer.from(JSON.stringify(result.rows[0])))

    console.log("Redis open before del:", redisClient.isOpen)
    await redisClient.del(`applications:${userId}`)
    res.json(result.rows[0]);
  } catch (err) {
    console.log(
      "error while posting the job application(db insertion error) :",
      err,
    );
    res.status(500).send({
      success: false,
      message: "failed to update your application",
    });
  }
}

async function getAllApplications(req, res) {
  const key = `applications:${req.user.userId}`;

  // redis cache if present and also you were previously sending same redis cache to all user
  try {
    const cache = await redisClient.get(key);
    if (cache) {
      console.log("cache hit");
    //   return res.send(cache);
    return res.json(JSON.parse(cache))
    }

    console.log("cache missed");

    const result = await pool.query(
      "select * from applications where user_id = ($1)",
      [req.user.userId],
    );

    await redisClient.set(key, JSON.stringify(result.rows));
    return res.json(result.rows);

  } catch (err) {
    console.log("Error while sending data: ", err);
    res.json({
      success: false,
      message: " failed to fetch data",
    });
  }
}

async function getMyApplication(req, res) {
  const { id } = req.params;
  const key = `application:${id}`
  try {
    const cache = await redisClient.get(key)
    if(cache){
        console.log("cache hit")
        return res.json(JSON.parse(cache))
    }

    console.log("cache miss")

    const result = await pool.query(
      "select * from applications where id = ($1) and user_id = ($2) ",
      [id, req.user.userId],
    );
    if (result.rows.length === 0) {
      return res.status(404).send("Application not found");
    }


    await redisClient.set(key , JSON.stringify(result.rows[0]))
    res.json(result.rows[0]);
  } catch (err) {
    console.log("error while getting individual applications: ", err);
    res.status(500).send("failed to get your individual application");
  }
}

async function updateMyApplication(req, res) {
  const { id } = req.params;
  const { status } = req.body;
  
  const key = `application:${id}`
  if (status == null) return res.status(404).send("Missing status");
  try {
    const result = await pool.query(
      "update applications set status = ($1) where id = ($2)  and user_id = ($3) returning *",
      [status, id, req.user.userId],
    );
    if (result.rows.length === 0)
      return res.status(404).send("Application not found");

    // send/publish messages
    const {channel , QUEUE} = await connectQueue()
    channel.sendToQueue(QUEUE , Buffer.from(JSON.stringify(result.rows[0])))

    //remove cache
    await redisClient.del(`applications:${req.user.userId}`)
    await redisClient.del(key)
    res.json(result.rows[0]);
  } catch (err) {
    console.log("error while getting individual applications: ", err);
    res.status(500).send("failed to update your application");
  }
}

async function deleteMyApplication(req, res) {
  const { id } = req.params;
  const key =  `application:${id}`
  try {
    const result = await pool.query(
      "delete from applications where id = ($1) and user_id = ($2) returning *",
      [id, req.user.userId],
    );
    if (result.rows.length === 0) {
      return res.status(404).send("Application not found");
    }

    // store message in queue
    const {channel , QUEUE} = await connectQueue()
    channel.sendToQueue(QUEUE , Buffer.from(JSON.stringify(result.rows[0])))

    //delete both cache and delete userId not id 
    await redisClient.del(`applications:${req.user.userId}`)
    await redisClient.del(key)
    res.json({
        success: true ,
        message:"Application deleted"});
  } catch (err) {
    console.log("error while getting individual applications: ", err);
    res.status(500).send("failed to delete your application");
  }
}

module.exports = {
  submitApplication,
  getAllApplications,
  getMyApplication,
  updateMyApplication,
  deleteMyApplication,
};
