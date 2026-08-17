require("dotenv").config();
const express=require("express");
const cors=require("cors");
const path=require("path");
const app=express();
const PORT=process.env.PORT||3001;

app.use(cors());
app.use(express.json({limit:"2mb"}));
app.use(express.urlencoded({extended:true}));
app.use(express.static(path.join(__dirname,"public")));

const {ready}=require("./src/database/sqlite");
const routes=require("./src/routes");

ready.then(()=>{
  app.use("/api",routes);
  app.get("/teste",(req,res)=>res.json({mensagem:"API MetalTech funcionando!",status:"online"}));
  app.get("*",(req,res)=>res.sendFile(path.join(__dirname,"public","index.html")));
  app.listen(PORT,()=>console.log(`\nMetalTech online: http://localhost:${PORT}\nAPI: http://localhost:${PORT}/api/health\n`));
}).catch(e=>{console.error(e);process.exit(1)});
