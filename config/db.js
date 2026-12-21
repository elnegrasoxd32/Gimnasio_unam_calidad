//const { Pool } = require('pg');
//const pool = new Pool({
//    user: 'postgres',
//    host: 'localhost',
//    database: 'Gimnasio_unam',
//    password: '123456',
//    port: 5432
//});
//module.exports = pool;


const { Pool } = require('pg');

// SSL solo para bases remotas (Neon). En local (PGSSL=off o localhost) se desactiva.
const url = process.env.DATABASE_URL || '';
const sinSsl = process.env.PGSSL === 'off' || /@(localhost|127\.0\.0\.1)|host=\//.test(url) || !/^postgres/.test(url);

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: sinSsl ? false : { rejectUnauthorized: false }
});

module.exports = pool;
