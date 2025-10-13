import React from 'react'
import { CommentGet } from '../../Models/Comment';
import StockCommentListItem from '../StockCommentListItem/StockCommentListItem';

type Props = {
    comments: CommentGet[];
}

const StockCommentList = ({comments}: Props) => {
  return (
    <>
    {comments ? comments.map((comment, index) => {
        return <StockCommentListItem key={index} comment={comment}/>
    })
    : ""
     }
    </>
  )
}

export default StockCommentList