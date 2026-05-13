import axios from "axios";
import { createContext, useEffect, useState } from "react";

export const AppContext = createContext()

export const AppContextProvider = (props)=>{
    axios.defaults.withCredentials = true;
    const backendurl= import.meta.env.VITE_BACKEND_URL
    const [isLoggedin, setIsLoggedin] = useState(false)
    const [userData, setUserData] = useState(false)
    //  const [userData, setUserData] = useState(null)

    const getAuthState = async ()=> {
        try{
            const {data} = await axios.get(backendurl + '/api/auth/is-auth')
            if(data.success){
                setIsLoggedin(true)
                getUserData()
            }

        }catch(error){
            toast.error(error.message)
        }
    }


    const getUserData= async ()=>{
        try{
            const{data} = await axios.get(backendurl + '/api/user/data')
            data.success ? setUserData(data.details) : toast.error(data.message)
        }catch(error){
            toast.error(error.message)
        }
    }
    useEffect(()=>{
        getAuthState();
    },[])

    const value = {
        backendurl,
        isLoggedin, setIsLoggedin,
        userData, setUserData,
        getUserData
    }
    return(
        <AppContext.Provider value={value}>
            {props.children}
        </AppContext.Provider>
    )
}