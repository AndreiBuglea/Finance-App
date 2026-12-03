import React from "react";
import Logo from "../Logo/Logo";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/Components/ui/card";

type Props = {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
};

// Cadru comun pentru Autentificare și Înregistrare (shadcn/ui Card)
const AuthLayout = ({ title, subtitle, children, footer }: Props) => (
  <section className="relative flex min-h-[calc(100vh-4rem)] items-center justify-center overflow-hidden px-4 py-12">
    <div className="pointer-events-none absolute -top-32 left-1/2 h-96 w-[700px] -translate-x-1/2 rounded-full bg-primary/15 blur-3xl" />
    <div className="relative w-full max-w-md">
      <div className="mb-8 flex justify-center">
        <Logo />
      </div>
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="text-2xl font-bold tracking-tight">{title}</CardTitle>
          <CardDescription>{subtitle}</CardDescription>
        </CardHeader>
        <CardContent>{children}</CardContent>
        {footer && <CardFooter className="justify-center py-4 text-sm text-muted-foreground">{footer}</CardFooter>}
      </Card>
    </div>
  </section>
);

export default AuthLayout;
