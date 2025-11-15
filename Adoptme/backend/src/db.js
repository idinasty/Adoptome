import mysql from "mysql2/promise";
import dotenv from "dotenv";
dotenv.config();

export const pool = mysql.createPool({
  host: process.env.DB_HOST,       
  user: process.env.DB_USER,       
  password: process.env.DB_PASS,   
  database: process.env.DB_NAME,   
  port: 3306,                      
  waitForConnections: true,
  connectionLimit: 10,
});


pool.getConnection()
  .then((connection) => {
    console.log("Conexión a la base de datos exitosa");
    connection.release();
  })
  .catch((err) => {
    console.error("Error de conexión a la base de datos: ", err);
  });

