import React from 'react'
import { CommentGet } from '../../Models/Comment'
import { Avatar, AvatarFallback } from '@/Components/ui/avatar'

type Props = {
  comment: CommentGet
}

const StockCommentListItem = ({ comment }: Props) => {
  const initial = comment.createdBy?.[0]?.toUpperCase() ?? "?"
  return (
    <article className="flex gap-3 rounded-lg border p-4">
      <Avatar>
        <AvatarFallback className="bg-primary/20 font-semibold text-foreground">{initial}</AvatarFallback>
      </Avatar>
      <div className="min-w-0 flex-1">
        <div className="text-sm font-semibold">@{comment.createdBy}</div>
        <h3 className="mt-1 font-medium">{comment.title}</h3>
        <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">{comment.content}</p>
      </div>
    </article>
  )
}

export default StockCommentListItem
