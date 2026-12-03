import React from 'react'
import * as Yup from 'yup'
import { yupResolver } from '@hookform/resolvers/yup'
import { Link } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useAuth } from '../../Context/useAuth';
import { useForm } from 'react-hook-form';
import AuthLayout from '../../Components/AuthLayout/AuthLayout';
import { Button } from '@/Components/ui/button';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';

type Props = {}

type RegisterFormsInputs = {
  email: string;
  userName: string;
  password: string;
}

const validation = Yup.object().shape({
  email: Yup.string().required("Email-ul este obligatoriu"),
  userName: Yup.string().required("Numele de utilizator este obligatoriu"),
  password: Yup.string().required("Parola este obligatorie")
})

const RegisterPage = (props: Props) => {
  const { registerUser } = useAuth()
  const { register, handleSubmit, formState: { errors, isSubmitting } } =
    useForm<RegisterFormsInputs>({ resolver: yupResolver(validation) })

  const handleRegister = async (form: RegisterFormsInputs) => {
    await registerUser(form.email, form.userName, form.password)
  }

  return (
    <AuthLayout
      title="Creează un cont"
      subtitle="Durează mai puțin de un minut."
      footer={
        <span>
          Ai deja un cont?{" "}
          <Link to="/login" className="font-semibold text-foreground underline underline-offset-4 hover:text-primary">
            Autentifică-te
          </Link>
        </span>
      }
    >
      <form className="grid gap-5" onSubmit={handleSubmit(handleRegister)} noValidate>
        <div className="grid gap-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" autoComplete="email" placeholder="nume@exemplu.ro" className="h-10"
            aria-invalid={!!errors.email} {...register("email")} />
          {errors.email && <p className="text-xs font-medium text-destructive">{errors.email.message}</p>}
        </div>
        <div className="grid gap-2">
          <Label htmlFor="username">Nume de utilizator</Label>
          <Input id="username" autoComplete="username" placeholder="ex. andrei" className="h-10"
            aria-invalid={!!errors.userName} {...register("userName")} />
          {errors.userName && <p className="text-xs font-medium text-destructive">{errors.userName.message}</p>}
        </div>
        <div className="grid gap-2">
          <Label htmlFor="password">Parolă</Label>
          <Input id="password" type="password" autoComplete="new-password" placeholder="••••••••" className="h-10"
            aria-invalid={!!errors.password} {...register("password")} />
          {errors.password ? (
            <p className="text-xs font-medium text-destructive">{errors.password.message}</p>
          ) : (
            <p className="text-xs text-muted-foreground">
              Minim 13 caractere, cu literă mare, literă mică, cifră și caracter special.
            </p>
          )}
        </div>
        <Button type="submit" size="lg" disabled={isSubmitting} className="h-10 w-full">
          {isSubmitting && <Loader2 className="animate-spin" />}
          {isSubmitting ? "Se creează contul..." : "Înregistrează-te"}
        </Button>
      </form>
    </AuthLayout>
  )
}

export default RegisterPage
