import {TradingContext} from "./tradingContext"
import { useContext } from "react";

export const useTradingContext = ()=>{
    const context = useContext(TradingContext)
    if(!context){
        throw Error("useUserContext must be used within its scope")
    }
    return context
}