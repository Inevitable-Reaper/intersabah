import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { getDbPool } from '@/app/lib/db'; // 1. Import the function

export async function POST(request: Request) {
  try {
    const { username, password } = await request.json();
   
    // 2. Await the database connection
    const pool = await getDbPool();

    const user = await pool.query("SELECT * FROM users WHERE username = $1", [username]);

    if (!user.rows.length) {
      return NextResponse.json({ message: "User not found" }, { status: 400 });
    }

    const validPassword = await bcrypt.compare(password, user.rows[0].password);
   
    if (!validPassword) {
      return NextResponse.json({ message: "Invalid Credentials" }, { status: 400 });
    }

    // Note: Make sure process.env.JWT_SECRET is set in Azure App Settings
    const token = jwt.sign(
      { id: user.rows[0].id, email: user.rows[0].email, role: user.rows[0].role },
      process.env.JWT_SECRET || 'secret',
      { expiresIn: "1h" }
    ); 
 
    const response = NextResponse.json({ message: "Login Successful" });
    response.cookies.set('token', token, { httpOnly: true, path: '/' });
   
    return response;
 
  } catch (error) {
    console.error("LOGIN ERROR:", error); // Check Azure Logs for this
    return NextResponse.json({ message: "Server Error" }, { status: 500 });
  }
}