import { UserProfile } from "../Models/User";
import { useNavigate } from "react-router-dom";
import React, { createContext, useEffect, useState } from "react";
import { loginAPI, registerAPI } from "../Services/AuthService";
import { toast } from "sonner";
import axios from "axios";


// Adresa backend-ului nostru. Token-ul JWT se trimite DOAR aici.
const BACKEND_URL = "http://localhost:5206";

// Înainte de fiecare cerere axios citim token-ul curent din localStorage.
// Îl punem doar pe cererile către backend: pe cele către alte site-uri (ex. FMP)
// header-ul Authorization ar declanșa o cerere OPTIONS în plus („preflight”)
// și ne-ar trimite token-ul unui site străin.
axios.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token && config.url?.startsWith(BACKEND_URL)) {
      config.headers.Authorization = `Bearer ${token}`;
    } else {
      delete config.headers.Authorization;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Citește data de expirare ("exp") din token-ul JWT, în milisecunde.
// Un JWT are 3 părți separate prin punct; a doua (payload) e JSON codat base64url.
// Întoarce null dacă token-ul nu poate fi citit.
const getTokenExpiry = (token: string): number | null => {
  try {
    const payload = token.split(".")[1];
    const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
    const json = JSON.parse(atob(base64));
    return typeof json.exp === "number" ? json.exp * 1000 : null;
  } catch {
    return null;
  }
};

const isTokenExpired = (token: string): boolean => {
  const expiry = getTokenExpiry(token);
  return expiry === null || expiry <= Date.now();
};

const clearSavedSession = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
};

type UserContextType = {
  user: UserProfile | null;
  token: string | null;
  registerUser: (email: string, username: string, password: string) => void;
  loginUser: (username: string, password: string) => void;
  logout: () => void;
  isLoggedIn: () => boolean;
};

type Props = { children: React.ReactNode };

const UserContext = createContext<UserContextType>({} as UserContextType);

export const UserProvider = ({ children }: Props) => {
  const navigate = useNavigate();
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const savedUser = localStorage.getItem("user");
    const savedToken = localStorage.getItem("token");

    if (savedUser && savedToken) {
      if (isTokenExpired(savedToken)) {
        // Token expirat de la ultima vizită: pornim ca delogați.
        clearSavedSession();
      } else {
        setUser(JSON.parse(savedUser));
        setToken(savedToken);
      }
    }
    setIsReady(true);
  }, []);

  // Delogare automată când sesiunea nu mai e validă.
  const expireSession = () => {
    clearSavedSession();
    setUser(null);
    setToken(null);
    toast.info("Sesiunea a expirat. Loghează-te din nou.", { id: "session-expired" });
    navigate("/login");
  };

  // 1) Cronometru: delogăm exact când expiră token-ul, chiar dacă aplicația e deschisă.
  useEffect(() => {
    if (!token) return;
    const expiry = getTokenExpiry(token);
    if (expiry === null) return;
    // setTimeout acceptă maxim ~24,8 zile; token-ul nostru ține 7 zile.
    const delay = Math.min(expiry - Date.now(), 2_147_483_647);
    const timer = setTimeout(expireSession, Math.max(delay, 0));
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  // 2) Plasă de siguranță: dacă backend-ul răspunde 401 (token invalid, de ex.
  //    după schimbarea cheii JWT), delogăm. Excepție: login/register, unde 401
  //    înseamnă doar parolă greșită.
  useEffect(() => {
    const id = axios.interceptors.response.use(
      (res) => res,
      (error) => {
        const url: string = error?.config?.url ?? "";
        const isAuthCall = url.includes("/account/login") || url.includes("/account/register");
        if (
          error?.response?.status === 401 &&
          url.startsWith(BACKEND_URL) &&
          !isAuthCall &&
          localStorage.getItem("token")
        ) {
          expireSession();
        }
        return Promise.reject(error);
      }
    );
    return () => axios.interceptors.response.eject(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const registerUser = async (email: string, username: string, password: string) => {
    await registerAPI(email, username, password)
      .then((res) => {
        if (res) {
          localStorage.setItem("token", res?.data.token);
          const userObj = {
            userName: res?.data.userName,
            email: res?.data.email,
          };
          localStorage.setItem("user", JSON.stringify(userObj));
          setToken(res?.data.token!);
          setUser(userObj!);
          toast.success("Te-ai autentificat cu succes!");
          navigate("/search");
        }
      })
      .catch((e) => toast.warning("A apărut o eroare de server"));
  };

  const loginUser = async (username: string, password: string) => {
    await loginAPI(username, password)
      .then((res) => {
        if (res) {
          localStorage.setItem("token", res?.data.token);
          const userObj = {
            userName: res?.data.userName,
            email: res?.data.email,
          };
          localStorage.setItem("user", JSON.stringify(userObj));
          setToken(res?.data.token!);
          setUser(userObj!);
          toast.success("Te-ai autentificat cu succes!");
          navigate("/search");
        }
      })
      .catch((e) => toast.warning("A apărut o eroare de server"));
  };

  const isLoggedIn = () => {
    return !!user;
  };

  const logout = () => {
    clearSavedSession();
    setUser(null);
    setToken(null);
    navigate("/");
  };

  return (
    <UserContext.Provider value={{ loginUser, user, token, logout, isLoggedIn, registerUser }}>
      {isReady ? children : null}
    </UserContext.Provider>
  );
};

export const useAuth = () => React.useContext(UserContext);