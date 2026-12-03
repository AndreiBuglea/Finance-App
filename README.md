# StockSense

Aplicație full-stack pentru cercetarea acțiunilor și urmărirea portofoliului, cu analist AI.

- **Backend:** ASP.NET Core Web API (.NET 10, C#), Entity Framework Core, SQL Server, ASP.NET Core Identity + JWT
- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, shadcn/ui
- **Date de piață:** Financial Modeling Prep API (cu cache local)
- **AI:** Google Gemini — analiza întregului portofoliu (sentimentul pieței, BUY / HOLD / SELL, alocare pe sectoare, plan pentru buget)

## Pornire

1. `api/appsettings.example.json` → copiază în `api/appsettings.json` și completează conexiunea SQL Server (baza `StockSense`), cheia JWT și cheia Gemini.
2. Backend: `cd api` → `dotnet ef database update` → `dotnet run`
3. Frontend: `cd frontend` → `npm install` → `npm run dev`
