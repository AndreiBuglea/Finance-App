import React from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "../../Context/useTheme";
import { Button } from "@/Components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/Components/ui/tooltip";

// Buton care comută între tema luminoasă și cea întunecată (shadcn/ui: Button + Tooltip)
const ThemeToggle = () => {
  const { theme, toggleTheme } = useTheme();
  const dark = theme === "dark";
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          variant="outline"
          size="icon-lg"
          onClick={toggleTheme}
          aria-label={dark ? "Activează tema luminoasă" : "Activează tema întunecată"}
          className="relative overflow-hidden"
        >
          <Sun className={`absolute transition-all duration-300 ${dark ? "rotate-0 scale-100 opacity-100" : "-rotate-90 scale-50 opacity-0"}`} />
          <Moon className={`absolute transition-all duration-300 ${dark ? "rotate-90 scale-50 opacity-0" : "rotate-0 scale-100 opacity-100"}`} />
        </Button>
      </TooltipTrigger>
      <TooltipContent>{dark ? "Temă luminoasă" : "Temă întunecată"}</TooltipContent>
    </Tooltip>
  );
};

export default ThemeToggle;
