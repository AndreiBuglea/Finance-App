import React, { SyntheticEvent } from 'react'
import { Trash2 } from 'lucide-react'
import { Button } from '@/Components/ui/button'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/Components/ui/alert-dialog'

interface Props {
  onPortfolioDelete: (e: SyntheticEvent) => void
  portfolioValue: string
}

// Coșul de gunoi deschide o fereastră de confirmare (shadcn/ui AlertDialog).
// Butonul „Șterge” trimite formularul; input-ul ascuns conține simbolul.
const DeletePortfolio = ({ onPortfolioDelete, portfolioValue }: Props) => {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          aria-label={`Șterge ${portfolioValue} din portofoliu`}
          className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
        >
          <Trash2 />
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <form onSubmit={onPortfolioDelete} className="contents">
          <input hidden readOnly value={portfolioValue} />
          <AlertDialogHeader>
            <AlertDialogTitle>Ștergi {portfolioValue} din portofoliu?</AlertDialogTitle>
            <AlertDialogDescription>
              Se vând toate acțiunile {portfolioValue} și se șterge istoricul cumpărărilor. Acțiunea nu poate fi anulată.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel type="button">Renunță</AlertDialogCancel>
            <AlertDialogAction type="submit" variant="destructive">
              Șterge
            </AlertDialogAction>
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  )
}

export default DeletePortfolio
