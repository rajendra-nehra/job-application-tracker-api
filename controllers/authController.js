const pool = require('../db/db')
const bcrypt = require('bcrypt')
const jwt = require("jsonwebtoken")
const SECRET_KEY = "fdalkdjfladj"


async function signUp(req ,res){
    const {email , password } = req.body
    if(!email || !password) return res.status(400).json("provide both email and password")
    try{
        const hashedPassword = await bcrypt.hash(password ,10)
        const result = await pool.query(
            "insert into users (email , password) values ($1 , $2) returning id, email " , [email , hashedPassword]
        )
        res.json(result.rows[0])
    }catch(err){
        
        // unique email issue 
        if(err.code === "23505") return res.json("User already exists")

        console.log("error while signing up" , err)
        res.status(500).json("failed to sign up")
    }
}

async function signIn(req , res) {
    const {email , password } = req.body
    if(!email || !password) return res.status(400).json("provide both email and password")
    try{
        // const hashedPassword = await bcrypt.hash(password ,10)  
        const result = await pool.query(
            "select * from users where email = ($1) ",[email]
        )
        if(result.rows.length === 0) return res.status(400).json({
            success : false ,
            message:"Email entered is wrong"
        })

        if( await bcrypt.compare(password,result.rows[0].password )){
            const token = jwt.sign(
                {userId : result.rows[0].id},
                SECRET_KEY,
                { expiresIn: "1h" }
            )
            res.json({token})
        }
        else{
            res.json("wrong password")
        }
    }catch(err){
        console.log("error while signing:" , err)
        res.status(500).json("failed to sign in ")
    }
}

module.exports = {signIn ,signUp}
