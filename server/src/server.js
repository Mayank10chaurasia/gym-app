import __ihImport0 from "dotenv";
import app from "./app.js";
import connectDB from "./config/db.js";
import mongoose from "mongoose";
import __ihImport4 from "./services/verificationExpiry.js";
__ihImport0.config();



const {cleanup}=__ihImport4;
async function start(){
 const required=["MONGODB_URI","ACCESS_TOKEN_SECRET","REFRESH_TOKEN_SECRET"];
 const missing=required.filter(k=>!process.env[k]?.trim());
 if(missing.length)throw new Error("Missing required environment variables: "+missing.join(", "));
 const port=Number(process.env.PORT||8000);
 if(!Number.isInteger(port)||port<1||port>65535)throw new Error("Invalid PORT.");
 await connectDB();
 const server=app.listen(port,()=>console.log("Server running on http://localhost:"+port));
 server.on("error",async error=>{console.error("HTTP server failed:",error.code||error.message);await mongoose.disconnect();process.exitCode=1});
 const sweep=()=>{if(mongoose.connection.readyState===1)cleanup().catch(e=>console.error("Verification cleanup failed",e.message));};
 sweep();
 const timer=setInterval(sweep,300000);timer.unref();
 let stopping=false;
 const stop=()=>{if(stopping)return;stopping=true;clearInterval(timer);server.close(async()=>{try{await mongoose.disconnect()}catch{process.exitCode=1}});setTimeout(()=>process.exit(1),10000).unref()};
 process.once("SIGINT",stop);process.once("SIGTERM",stop);
}
start().catch(async error=>{console.error("Startup failed:",error.message);try{await mongoose.disconnect()}catch{}process.exitCode=1});
