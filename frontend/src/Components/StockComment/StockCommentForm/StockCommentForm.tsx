import React from 'react'
import * as Yup from 'yup'
import { yupResolver } from '@hookform/resolvers/yup'
import { useForm } from 'react-hook-form';
import { Send } from 'lucide-react';
import { Input } from '@/Components/ui/input';
import { Textarea } from '@/Components/ui/textarea';
import { Label } from '@/Components/ui/label';
import { Button } from '@/Components/ui/button';

type Props = {
  symbol: string;
  handleComment: (e: CommentFormInputs) => void;
}

type CommentFormInputs = {
  title: string;
  content: string;
}

const validation = Yup.object().shape({
  title: Yup.string().required("Titlul este obligatoriu"),
  content: Yup.string().required("Conținutul este obligatoriu")
})

// Formularul de comentariu (shadcn/ui: Label, Input, Textarea, Button)
const StockCommentForm = ({ symbol, handleComment }: Props) => {
  const { register, handleSubmit, reset, formState: { errors } } =
    useForm<CommentFormInputs>({ resolver: yupResolver(validation) })

  const onSubmit = (data: CommentFormInputs) => {
    handleComment(data)
    reset()
  }

  return (
    <form className="grid h-fit gap-3 rounded-lg bg-muted/50 p-4" onSubmit={handleSubmit(onSubmit)}>
      <div className="text-sm font-semibold">Scrie un comentariu despre {symbol}</div>
      <div className="grid gap-1.5">
        <Label htmlFor="title" className="sr-only">Titlu</Label>
        <Input id="title" className="bg-background" placeholder="Titlu" aria-invalid={!!errors.title} {...register("title")} />
        {errors.title && <p className="text-xs font-medium text-destructive">{errors.title.message}</p>}
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="comment" className="sr-only">Comentariul tău</Label>
        <Textarea
          id="comment"
          rows={5}
          className="min-h-28 resize-none bg-background"
          placeholder="Scrie un comentariu..."
          aria-invalid={!!errors.content}
          {...register("content")}
        />
        {errors.content && <p className="text-xs font-medium text-destructive">{errors.content.message}</p>}
      </div>
      <Button type="submit" className="w-full">
        <Send /> Publică comentariul
      </Button>
    </form>
  )
}

export default StockCommentForm
