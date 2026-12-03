import React from 'react'
import { FiMessageSquare } from 'react-icons/fi';
import { CommentGet } from '../../Models/Comment';
import StockCommentListItem from '../StockCommentListItem/StockCommentListItem';

type Props = {
  comments: CommentGet[];
}

const StockCommentList = ({ comments }: Props) => {
  if (!comments || comments.length === 0) {
    return (
      <div className="flex flex-col items-center rounded-xl border border-dashed border-line px-6 py-10 text-center">
        <FiMessageSquare className="h-6 w-6 text-muted-foreground" />
        <p className="mt-3 text-sm font-medium">Niciun comentariu încă</p>
        <p className="mt-1 text-xs text-muted-foreground">Fii primul care scrie o părere.</p>
      </div>
    )
  }
  return (
    <>
      {comments.map((comment, index) => (
        <StockCommentListItem key={index} comment={comment} />
      ))}
    </>
  )
}

export default StockCommentList
