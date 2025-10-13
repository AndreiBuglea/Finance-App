import axios from "axios";
import { title } from "process";
import { CommentGet, CommentPost } from "../Models/Comment";
import { handleError } from "../Helpers/ErrorHandler";

const api="http://localhost:5206/api/comment/";

export const commentPostAPI = async(title: string, content: string, symbol:string) => {
    try{

        const data = await axios.post<CommentPost>(api + `${symbol}`, {
            title: title,
            content: content,
        })
        return data;
    }catch(error){
        handleError(error)
        console.log("aici")
    }
}

export const commentGetAPI = async(symbol:string) => {
    try{

        const data = await axios.get<CommentGet[]>(api + `?Symbol=${symbol}`)
        return data;
    }catch(error){
        handleError(error)
        console.log("aici")
    }
}
