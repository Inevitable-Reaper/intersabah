import { Pool } from "pg";
import { getSecret } from "@/app/lib/keyvault"; 

let pool;

export async function getDbPool() {
  // Return existing pool if available to prevent connection leaks
  if (pool) return pool;

  try {
    const dbPassword = await getSecret("superadmin");

    if (!dbPassword) {
      throw new Error("Failed to retrieve 'superadmin' secret from Key Vault");
    }
 
    const dbHost = "liveavatararabicpgsql01.postgres.database.azure.com"; 

    pool = new Pool({
      user: "superadmin",        
      password: '&pringdi392jhdcE287cd',      
      host: dbHost,              
      database: "auth_system",   
      port: 5432,
      ssl: {
        rejectUnauthorized: false 
      }
    });

    pool.on("error", (err) => {
      console.error("Unexpected error on idle client", err);
      process.exit(-1);
    });

    console.log("Connected to 'auth_system' on Azure PostgreSQL successfully");
    return pool;

  } catch (error) {
    console.error("Database Initialization Error:", error);
    throw error;
  }
}