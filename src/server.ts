
import express, { Application, Request, Response } from "express";
import dns from "node:dns";
import { get } from "node:http";
import net from "node:net";
import { Pool, Result } from "pg";
import config from "../config";


dns.setDefaultResultOrder("ipv4first");
net.setDefaultAutoSelectFamily(false);

const app: Application = express();


app.use(express.json());
app.use(express.text());
app.use(express.urlencoded({extended: true}));

const pool = new Pool({
  connectionString: config.connection_string,
});
// console.log(pool);

const initDB = async()=>{
    try {
        await pool.query(`
            
            CREATE TABLE IF NOT EXISTS users(
                id SERIAL PRIMARY KEY,
                name VARCHAR(255),
                email VARCHAR(255) UNIQUE NOT NULL,
                password VARCHAR(255) NOT NULL,
                role VARCHAR(20) DEFAULT 'attendee', 

                created_at TIMESTAMP DEFAULT NOW(),
                updated_at TIMESTAMP DEFAULT NOW()
            );

            `);
        console.log("Database Connected NOW!!");
    } catch (error) {
        console.log(error);
    }
}

initDB();

app.get("/", (req : Request, res: Response) => {
    // console.log(req);
  res.status(200).json({
    success: true,
    message: "EvantHive is thriving..",
    author: "Arnav Paul"
  })
});

app.post("/api/v1/users", async(req : Request, res: Response)=>{
    try {
      // console.log(req.body);
      const { name, email, role, password } = req.body;
      console.log(role);

      const result = await pool.query(
        `
      
      INSERT INTO users(name, email, password, role) VALUES
      ($1, $2, $3, COALESCE($4, 'attendee')) RETURNING *
      `,
        [name, email, password, role],
      );

      console.log(result);

      res.status(201).json({
        success: true,
        message: "User Created Successfully!!",
        data: result.rows[0],
      });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error?.message,
        error: error,
      });
    }
})

app.get("/api/v1/users", async(req : Request, res: Response)=>{
  try {

    const result = await pool.query(`
      SELECT * FROM users

      `);
      // console.log(result);
      res.status(200).json({
        success: true,
        message: "Users Retrived Successfully!!",
        data: result.rows,
      });
    
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error?.message,
      error: error,
    });
  }
});

app.get("/api/v1/users/:id", async(req : Request, res: Response)=>{
  try {
    const {id} = req.params;

    const result = await pool.query(`
      SELECT * FROM users where id=$1
      `,[id]);
      // console.log(result);

      if (result.rowCount === 0) {
        res.status(404).json({
          success: false,
          message: "User not found..",
        });
        return;
      }
      res.status(200).json({
        success: true,
        message: "User Retrived Successfully!!",
        data: result.rows[0],
      });
    
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error?.message,
      error: error,
    });
  }
})

app.put("/api/v1/users/:id", async(req: Request, res: Response)=>{
  try {

    const {id} = req.params;
    const {name, password} = req.body;

    const result = await pool.query(
      `
      
      UPDATE users 
      SET
      name = COALESCE($1, name),
      password = COALESCE($2, password),
      updated_at = NOW()

      WHERE id=$3 RETURNING *
      `,
      [name ?? null, password ?? null, id],
    );

      if (result.rowCount === 0) {
        res.status(404).json({
          success: false,
          message: "User not found..",
        });
        return;
      }

      res.status(200).json({
        success: true,
        message: "User Updated Successfully!!",
        data: result.rows[0],
      });

  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error?.message,
      error: error,
    });
  }
})

app.delete("/api/v1/users/:id", async(req: Request, res: Response)=>{
  try {
    const {id} = req.params;
    const result = await pool.query(`
      
      DELETE FROM users
      WHERE id=$1
      
      `, [id]);
      
      if(result.rowCount === 0){
        res.status(404).json({
          success: false,
          message: "User not found..",
        });
        return;
      }
      res.status(200).json({
        success: true,
        message: "User Deleted Successfully..",
      });

  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error?.message,
      error: error,
    });
  }
})

app.listen(config.port, () => {
  console.log(`EventHive listening on port ${config.port}`);
});
