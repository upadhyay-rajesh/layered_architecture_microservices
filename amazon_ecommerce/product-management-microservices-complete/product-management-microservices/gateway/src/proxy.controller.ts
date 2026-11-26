import {All,Controller,Req,Res} from '@nestjs/common';import {Request,Response} from 'express';import axios from 'axios';import * as jwt from 'jsonwebtoken';
@Controller() export class GatewayController {
 @All('*') async proxy(@Req() req:Request,@Res() res:Response){
  const path=req.originalUrl; const open=path.startsWith('/auth/login')||path.startsWith('/auth/register')||path==='/health';
  if(!open){const h=req.headers.authorization||'';const token=h.startsWith('Bearer ')?h.slice(7):'';try{(req as any).user=jwt.verify(token,process.env.JWT_SECRET||'local-development-secret-change-me')}catch{return res.status(401).json({message:'Missing or invalid JWT'});}}
  const service=path.startsWith('/auth/')?'AUTH_URL':path.startsWith('/products')?'PRODUCT_URL':path.startsWith('/categories')?'CATEGORY_URL':path.startsWith('/inventory')?'INVENTORY_URL':null;
  if(path==='/health')return res.json({service:'api-gateway',status:'ok'});if(!service)return res.status(404).json({message:'Route not found'});
  const base=(process.env[service]||'').replace(/\/$/,'');try{const response=await axios({method:req.method as any,url:base+path,params:req.query,data:req.body,headers:{'content-type':'application/json'},timeout:10000,validateStatus:()=>true});return res.status(response.status).json(response.data);}catch(e:any){return res.status(502).json({message:'Upstream service unavailable',service,error:e.message});}
 }
}
