const jwt = require("jsonwebtoken")
const SECRET_KEY = "fdalkdjfladj"

function authMiddleware(req, res ,next){
    const token = req.headers.authorization
    
    if(!token){
        return res.status(401).json("No authentication token is provided")
    }

    try{
        // console.log(token)
        // token look like this : Bearer eyJhbGciOiJIUzI1Ni
        const decoded = jwt.verify(token.split(" ")[1] , SECRET_KEY)
        req.user = decoded
        next()

    }catch(err){
        console.log("Error while authentication: " , err)
        return res.json({
            success: false,
            message: "Token expired or invalid"})
    }
}

module.exports = authMiddleware