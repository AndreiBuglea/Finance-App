using System.Threading.Tasks;
using api.Dtos.Ai;

namespace api.Interfaces
{
    // Interfață pentru modelul AI. Acum e implementată cu Google Gemini (gratuit),
    // dar se poate înlocui cu alt furnizor fără să schimbi controller-ul.
    public interface IAiService
    {
        bool IsConfigured { get; }

        // systemPrompt = rolul și regulile; userPrompt = datele portofoliului.
        // Întoarce textul JSON generat de model + sursele web folosite.
        Task<AiAnalysisResult> GenerateJsonAsync(string systemPrompt, string userPrompt, bool useWebSearch);
    }
}
