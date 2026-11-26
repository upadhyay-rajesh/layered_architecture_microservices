import { Injectable, UnauthorizedException, ConflictException, BadRequestException } from '@nestjs/common';
import { Pool } from 'pg'; import * as bcrypt from 'bcryptjs'; import * as jwt from 'jsonwebtoken';
@Injectable() export class AuthService {
 private db=new Pool({connectionString:process.env.DATABASE_URL}); private secret=process.env.JWT_SECRET||'local-development-secret-change-me';
 async register(body:any){ const {name,email,password}=body||{}; if(!name||!email||!password||password.length<8) throw new BadRequestException('name, valid email and password (minimum 8 characters) are required');
 const hash=await bcrypt.hash(password,12); try { const r=await this.db.query('INSERT INTO users(name,email,password_hash) VALUES($1,$2,$3) RETURNING id,name,email,role',[name,email.toLowerCase(),hash]); return {user:r.rows[0]}; } catch(e:any){ if(e.code==='23505') throw new ConflictException('Email already registered'); throw e; } }
 async login(body:any){ const {email,password}=body||{}; const r=await this.db.query('SELECT id,name,email,password_hash,role FROM users WHERE email=$1',[String(email||'').toLowerCase()]); const u=r.rows[0]; if(!u||!await bcrypt.compare(password||'',u.password_hash)) throw new UnauthorizedException('Invalid email or password'); const accessToken=jwt.sign({sub:u.id,email:u.email,role:u.role},this.secret,{expiresIn:process.env.JWT_EXPIRES_IN||'1h'}); return {accessToken,tokenType:'Bearer',expiresIn:'1h',user:{id:u.id,name:u.name,email:u.email,role:u.role}}; }
 async health(){return {service:'auth-service',status:'ok'};}
}
