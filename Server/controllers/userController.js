import userModel from "../Models/userModel.js"


export const getUserData = async(req, res) =>{
    try{
        const userId = req.userId

        const user = await userModel.findById(userId)
        if(!user)
        {
            return res.json({success:false,
                messsage:"user doesnt exist"
            })
        }


        return res.json({success:true,
            message:"user details retrive successfully",
            details:{
                name:user.name,
                email:user.email,
                isAccountVerified: user.isAccountVerified
            }
        })
    }
    catch(error){
        return res.json({success:false,
            message: error.message
        })
    }

}