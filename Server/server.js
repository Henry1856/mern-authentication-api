import express from "express"
import cors from "cors"
import 'dotenv/config'
// import 'dotenv/config'
import cookieparser from "cookie-parser"
import connectDB from "./config/mongodb.js"
import authRouter from "./routes/authRoutes.js"
import userRouter from "./routes/userRoutes.js"

const app = express()
const port = process.env.PORT||4000
connectDB()

const allowedOrigins = ['http://localhost:5174']

app.use(express.json())
// app.use(express.urlencoded({ extended: true }))
app.use(cookieparser())
app.use(cors({origin: allowedOrigins,credentials:true}))

app.use('/api/auth', authRouter)
app.use('/api/user', userRouter)

app.listen(port, ()=>{
    console.log(`server is running on PORT: ${port}`)
});

