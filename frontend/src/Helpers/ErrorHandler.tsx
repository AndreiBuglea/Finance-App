import axios from "axios";
import { toast } from "sonner";

// Transformă orice răspuns de eroare într-un text (Sonner afișează doar text / JSX, nu obiecte)
const asText = (value: any): string => {
  if (typeof value === "string") return value;
  if (value?.title) return String(value.title);
  if (value?.message) return String(value.message);
  return "A apărut o eroare.";
};

export const handleError = (error: any) => {
  if (axios.isAxiosError(error)) {
    var err = error.response;
    if (Array.isArray(err?.data.errors)) {
      for (let val of err?.data.errors) {
        toast.warning(asText(val.description));
      }
    } else if (typeof err?.data.errors === "object") {
      for (let e in err?.data.errors) {
        toast.warning(asText(err.data.errors[e][0]));
      }
    } else if (err?.data) {
      toast.warning(asText(err.data));
    } else if (err?.status == 401) {
      // Același id ca la delogarea automată din useAuth: apare un singur mesaj.
      toast.warning("Te rugăm să te autentifici", { id: "session-expired" });
      window.history.pushState({}, "LoginPage", "/login");
    } else if (err) {
      toast.warning(asText(err?.data));
    }
  }
};
