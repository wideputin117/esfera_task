import express from 'express'
import { configDotenv } from 'dotenv'
import cors from 'cors'
import cookieParser from 'cookie-parser'
import { connectToMongoDB } from './config/db.js'
import paymentRouter from './routes/payment.routes.js'
configDotenv()
const app = express()

app.use(cors("*"))
app.use(express.json())


app.use(`/health`,async(req,res)=>{
    res.send("Server Running Well")
})


app.use(`/api/v1/payments`,paymentRouter)


app.listen(process.env.PORT,async()=>{
    await connectToMongoDB()
    console.log("The server is running on",process.env.PORT)
})