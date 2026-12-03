import React, { useEffect, useState } from 'react'
import StockCommentForm from './StockCommentForm/StockCommentForm';
import { commentGetAPI, commentPostAPI } from '../../Services/CommentService';
import { toast } from 'sonner';
import { MessageSquare } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/Components/ui/card';
import { Badge } from '@/Components/ui/badge';
import { CommentGet } from '../../Models/Comment';
import Spinner from '../Spinner/Spinner';
import StockCommentList from '../StockCommentList/StockCommentList';

type Props = {
    stockSymbol: string;
}

type CommentFormInputs = {
    title: string;
    content: string;
}

const StockComment = ({stockSymbol}: Props) => {

    const [comments, setComments] = useState<CommentGet[] | null>(null)
    const [loading, setLoading] = useState<boolean>()

    useEffect(() => {
        getComments()
    }, [])

    const handleComment = (e:CommentFormInputs) =>{
        commentPostAPI(e.title, e.content, stockSymbol)
        .then((res) => {
            if(res){
                toast.success("Comentariul a fost adăugat")
                getComments()
            }
        }).catch((e) => {
            toast.warning("Nu am putut publica comentariul.")
        })
    }

    const getComments = () => {
        setLoading(true);
        commentGetAPI(stockSymbol)
        .then((res) => {
            setLoading(false);
            setComments(res?.data!)
        })
    }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg font-semibold">
          <MessageSquare className="size-5" /> Comentarii
          {comments && <Badge variant="secondary">{comments.length}</Badge>}
        </CardTitle>
        <CardDescription>Ce cred ceilalți investitori despre {stockSymbol}.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="space-y-3">
          {loading ? <Spinner /> : <StockCommentList comments={comments!} />}
        </div>
        <StockCommentForm symbol={stockSymbol} handleComment={handleComment} />
      </CardContent>
    </Card>
  )
}

export default StockComment