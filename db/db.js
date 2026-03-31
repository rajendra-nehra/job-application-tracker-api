const { Pool } = require('pg')

const pool = new Pool ({
    user: 'rajendra.nehra', 
    host: 'localhost',
    database: 'job_application',
    port: 5432 
})

module.exports = pool 
