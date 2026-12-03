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

type LoginFormsInputs = {
  userName: string;
  password: string;
}

const validation = Yup.object().shape({
  userName: Yup.string().required("Numele de utilizator este obligatoriu"),
  password: Yup.string().required("Parola este obligatorie")
})

const LoginPage = (props: Props) => {
  const { loginUser } = useAuth()
  const { register, handleSubmit, formState: { errors, isSubmitting } } =
    useForm<LoginFormsInputs>({ resolver: yupResolver(validation) })

  const handleLogin = async (form: LoginFormsInputs) => {
    await loginUser(form.userName, form.password)
  }

  return (
    <AuthLayout
      title="Bine ai revenit"
      subtitle="Autentifică-te în contul tău ca să vezi portofoliul."
      footer={
        <span>
          Nu ai încă un cont?{" "}
          <Link to="/register" className="font-semibold text-foreground underline underline-offset-4 hover:text-primary">
            Înregistrează-te
          </Link>
        </span>
      }
    >
      <form className="grid gap-5" onSubmit={handleSubmit(handleLogin)} noValidate>
        <div className="grid gap-2">
          <Label htmlFor="username">Nume de utilizator</Label>
          <Input
            id="username"
            autoComplete="username"
            placeholder="ex. andrei"
            className="h-10"
            aria-invalid={!!errors.userName}
            {...register("userName")}
          />
          {errors.userName && <p className="text-xs font-medium text-destructive">{errors.userName.message}</p>}
        </div>
        <div className="grid gap-2">
          <Label htmlFor="password">Parolă</Label>
          <Input
            id="password"
            type="password"
            autoComplete="current-password"
            placeholder="••••••••"
            className="h-10"
            aria-invalid={!!errors.password}
            {...register("password")}
          />
          {errors.password && <p className="text-xs font-medium text-destructive">{errors.password.message}</p>}
        </div>
        <Button type="submit" size="lg" disabled={isSubmitting} className="h-10 w-full">
          {isSubmitting && <Loader2 className="animate-spin" />}
          {isSubmitting ? "Se autentifică..." : "Autentificare"}
        </Button>
      </form>
    </AuthLayout>
  )
}

export default LoginPage
