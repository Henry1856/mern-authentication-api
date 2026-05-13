import mongoose from "mongoose";

const connectDB = async()=>{

    // to print out a message when the database is successfully connected
    // mongoose.connection.on(`connected`, ()=> console.log("database connected"));


    // await mongoose.connect(process.env.MONGO_URI)

     try{
        const connect = await mongoose.connect(process.env.CONNECTION_URL )
        console.log("database connected successfully");
    }
    catch(err)
    {
        console.log(err);
        process.exit(1);
    }
};

export default connectDB;
