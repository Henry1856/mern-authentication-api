
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import userModel from '../Models/userModel.js'
import transporter from '../config/nodeMailer.js'
import { EMAIL_VERIFY_TEMPLATE, PASSWORD_RESET_TEMPLATE } from '../config/emailTemplate.js'



export const register = async (req,res)=>{
    const {name, email, password} = req.body
    if(!name|| !email||!password){
        return res.status(400).json({success:false, message:"missing details"})
    }
    try{
        const existingUser = await userModel.findOne({email})
        if(existingUser){
            return res.status(400).json({success:false,
                message:"user with this email already exist"
            })
        }
        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = new userModel({name, email, password:hashedPassword});

        await newUser.save();

        const token= jwt.sign({id:newUser._id},process.env.JWT_SECRET,{expiresIn:'7d'});
        res.cookie('token', token, {
            httpOnly:true,
            secure: process.env.NODE_ENV==='production',
            sameSite:process.env.NODE_ENV==='production'? 'none' : 'strict',
            maxAge: 7 * 24 *60 * 60 * 1000
        });

        const mailOPtions ={
            from: process.env.SENDER_EMAIL,
            to: email,
            subject: 'welcome to carehire',
            text:`welcome to carehire website, your account has been created with email id:${email}`
        }
        await transporter.sendMail(mailOPtions)




        return res.status(200).json({success:true,
             message:"user registered successfully",
             user:{
                name: newUser?.name,
                email: newUser?.email,
                userid:newUser?._id
                
             }

        });

    }catch(err)
    {
        res.json({success:false, message:err.message})
    }
}



export const login= async (req, res) =>{
    const {email, password} = req.body
    if(!email || !password)
    {
        return res.status(400).json({success: false, message:"please enter all required fields"})
    }
    try{
        const user = await userModel.findOne({email})
        if(!user){
            return res.status(200).json({success: false,
                message:"user doesnt exist"
            })
        }
           const  isMatch = await bcrypt.compare(password, user.password)
           if(!isMatch){
           return res.status(400).json({status: false,
            message:"invalid email or password"
        });
    }

        const token= jwt.sign({id:user._id},process.env.JWT_SECRET,{expiresIn:'7d'});
        res.cookie('token', token, {
            httpOnly:true,
            secure: process.env.NODE_ENV==='production',
            sameSite:process.env.NODE_ENV==='production'? 'none' : 'strict',
            maxAge: 7 * 24 *60 * 60 * 1000
        });
        return res.status(200).json({success:true,
             message:"log in successfully"});

    }catch(error){
        return res.status(400).json({message:error.message})
    }
 
}


export const logout = async (req, res)=>{
    try{
        res.clearCookie('token',{
             httpOnly:true,
            secure: process.env.NODE_ENV==='production',
            sameSite:process.env.NODE_ENV==='production'? 'none' : 'strict',
        })
        return res.status(200).json({success:true,
            message:"logged out successfully"
        });
    }
    catch(error)
    {
        return res.status(200).json({success:false, 
            message:error.message
        })

    }

}

export const sendVerifyOtp = async(req,res)=>{
    try{
        const userId = req.userId;

        const user = await userModel.findById(userId);

        if(user.isAccountVerified){
            return res.json({success:false, message:"Account already verified"})
        }

        const otp = String(Math.floor(100000+ Math.random() * 900000))    

        user.verifyOtp= otp;
        user.verifyOtpExpireAt = Date.now() + 24 * 60 * 60 * 1000
        await user.save();

        const mailOptions={
            from: process.env.SENDER_EMAIL,
            to: user.email,
            subject: 'Account verification Otp',
            // text:`verify your account using this OTP:${otp}.`,
            html:EMAIL_VERIFY_TEMPLATE.replace("{{otp}}", otp).replace("{{email}}", user.email)

        }
        await transporter.sendMail(mailOptions)
        res.json({success:true, message:"verification OTP sent"})

    }
    catch(error){
        res.json({success:false, message:error.message});

    }
    
}

export const verifyEmail= async (req, res)=>{
    const { otp } = req.body
    const userId = req.userId;
    if(!userId || !otp ) {
        return res.json({success:false, message:"missing details"});
    }
    try{                
        const user = await userModel.findById(userId);
        if(!user){
            return res.json({success:true, message:`user not found`});
        }
        if(user.verifyOtp==='' || user.verifyOtp!== otp){
            return res.json({success:true, message:`invalid OTP`});
        }
        if(user.verifyOtpExpireAt < Date.now()) {
            return res.json({success:true, message:`OTP already expired, please request for a new one`})
        }

        user.isAccountVerified = true;
        user.verifyOtp = '';
        user.verifyOtpExpireAt = 0;

        await user.save()

        res.json({success:true, message:`Email verified successfully`})


    }
    catch(error){
        return res.json({success:false, message:error.message})
    }
}

export const sendResetOtp= async (req, res) =>{
    const {email} = req.body
    if(!email) 
    {
        return res.json({success:false,
            message:"please enter a email"
        });
    }

    try{
         const user = await userModel.findOne({email});
    if(!user)
    {
        return res.json({success:false,
            message:"user doesnt exist"
        });
    }
    const otp = String(Math.floor(100000+ Math.random() * 900000))    

        user.resetOtp= otp;
        user.resetOtpExpireAt = Date.now() + 24 * 60 * 60 * 1000
        await user.save();

        const mailOptions={
            from: process.env.SENDER_EMAIL,
            to: user.email,
            subject: 'Password reset otp',
            text:`Reset your password using this OTP : ${otp}.`,
            html : PASSWORD_RESET_TEMPLATE.replace("{{otp}}", otp).replace("{{email}}", user.email)

        }
        await transporter.sendMail(mailOptions)
        res.json({success:true, message:"password Reset OTP sent successfully"})

    }
    catch(error)
    {
        return res.json({success:false, message:error.message})
    }

   

}

export const isAuthenticated = async(req,res) =>{
    try{
        
        return res.json({success:true});
    }catch(error){
        res.json({success:false, message:error.message})
    }
}


export const resetPassword = async(req, res)=>{
    const {email, otp, newPassword} = req.body

    if(!email || !otp || !newPassword){
        return res.json({success:false,
             message:"please fill in all required fields"});
    }
    try{
        const user = await userModel.findOne({email})
        if(!user){
            return res.json({success:false, 
                message:"user doesnt exist"});
        }
        if(user.resetOtp === "" || user.resetOtp !== otp)
        {
            return res.json({success:false,
                 message:"invalid otp"});
        }
        if(user.verifyOtpExpireAt > Date.now())
        {
            return res.json({success:false,
                message:"otp already expired, please request for a new otp"
            });
        }
        const hashedPassword = await bcrypt.hash(newPassword, 10);
        user.password = hashedPassword;
        user.resetOtp = '';
        user.verifyOtpExpireAt = 0;

        await user.save();

        return res.json({success:true,
            message:"password has been reset successfully"
        })
    }
    catch(error){
        return res.json({success:false,
             message:error.message});
    }
}