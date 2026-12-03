using System;
using System.Collections.Generic;
using System.Linq;
using System.Net;
using System.Net.Http;
using System.Text;
using System.Threading.Tasks;
using api.Dtos.Ai;
using api.Interfaces;
using Microsoft.Extensions.Configuration;
using Newtonsoft.Json;
using Newtonsoft.Json.Linq;

namespace api.Service
{
    // Eroare „prietenoasă” de la AI: mesajul e în română și poate fi arătat utilizatorului
    public class AiServiceException : Exception
    {
        public int StatusCode { get; }
        public AiServiceException(string message, int statusCode = 502) : base(message)
        {
            StatusCode = statusCode;
        }
    }

    // ---------------------------------------------------------------------------
    // Google Gemini prin API-ul gratuit din Google AI Studio.
    // Cheia (gratuită) se ia de la https://aistudio.google.com/apikey și se pune în
    // appsettings.json la "Gemini:ApiKey". Modelul se poate schimba din "Gemini:Model".
    //
    // Cu useWebSearch = true activăm unealta „google_search” (grounding): modelul caută
    // singur știri recente pe Google, deci sentimentul pieței vine din surse reale.
    // ---------------------------------------------------------------------------
    public class GeminiService : IAiService
    {
        private readonly HttpClient _http;
        private readonly string? _apiKey;
        private readonly string _model;
        private readonly string _baseUrl;

        public GeminiService(HttpClient http, IConfiguration config)
        {
            _http = http;
            _http.Timeout = TimeSpan.FromSeconds(120); // analiza cu căutare web poate dura
            _apiKey = config["Gemini:ApiKey"];
            _model = string.IsNullOrWhiteSpace(config["Gemini:Model"]) ? "gemini-2.5-flash" : config["Gemini:Model"]!;
            // opțional, doar pentru teste (un server local care imită Gemini)
            _baseUrl = (string.IsNullOrWhiteSpace(config["Gemini:BaseUrl"])
                ? "https://generativelanguage.googleapis.com"
                : config["Gemini:BaseUrl"]!).TrimEnd('/');
        }

        public bool IsConfigured =>
            !string.IsNullOrWhiteSpace(_apiKey) && !_apiKey!.StartsWith("YOUR_", StringComparison.OrdinalIgnoreCase);

        public async Task<AiAnalysisResult> GenerateJsonAsync(string systemPrompt, string userPrompt, bool useWebSearch)
        {
            if (!IsConfigured)
                throw new AiServiceException(
                    "Analistul AI nu este configurat: lipsește cheia Gemini (Gemini:ApiKey) din appsettings.json.", 503);

            try
            {
                return await CallAsync(systemPrompt, userPrompt, useWebSearch);
            }
            catch (AiServiceException ex) when (useWebSearch && ex.StatusCode != 503 && ex.StatusCode != 401)
            {
                // Dacă nu merge cu căutarea web (ex. limita gratuită de căutări), încercăm fără ea
                return await CallAsync(systemPrompt, userPrompt, false);
            }
        }

        private async Task<AiAnalysisResult> CallAsync(string systemPrompt, string userPrompt, bool useWebSearch)
        {
            var body = new JObject
            {
                ["systemInstruction"] = new JObject { ["parts"] = new JArray(new JObject { ["text"] = systemPrompt }) },
                ["contents"] = new JArray(new JObject
                {
                    ["role"] = "user",
                    ["parts"] = new JArray(new JObject { ["text"] = userPrompt })
                }),
                ["generationConfig"] = new JObject { ["temperature"] = 0.4 }
            };
            if (useWebSearch)
                body["tools"] = new JArray(new JObject { ["google_search"] = new JObject() });
            else
                // fără unelte putem cere direct JSON valid
                body["generationConfig"]!["responseMimeType"] = "application/json";

            var url = $"{_baseUrl}/v1beta/models/{_model}:generateContent";
            using var request = new HttpRequestMessage(HttpMethod.Post, url)
            {
                Content = new StringContent(body.ToString(Formatting.None), Encoding.UTF8, "application/json")
            };
            request.Headers.Add("x-goog-api-key", _apiKey);

            HttpResponseMessage response;
            try
            {
                response = await _http.SendAsync(request);
            }
            catch (TaskCanceledException)
            {
                throw new AiServiceException("Analiza AI a durat prea mult. Încearcă din nou.", 504);
            }
            catch (HttpRequestException)
            {
                throw new AiServiceException("Nu m-am putut conecta la serviciul AI (Gemini). Verifică conexiunea la internet.", 502);
            }

            var text = await response.Content.ReadAsStringAsync();
            if (!response.IsSuccessStatusCode)
            {
                var status = (int)response.StatusCode;
                string message = response.StatusCode switch
                {
                    HttpStatusCode.TooManyRequests =>
                        "Ai atins limita gratuită de cereri Gemini. Așteaptă un minut (sau până mâine) și încearcă din nou.",
                    HttpStatusCode.BadRequest when text.Contains("API_KEY", StringComparison.OrdinalIgnoreCase) =>
                        "Cheia Gemini din appsettings.json nu este validă.",
                    HttpStatusCode.Forbidden or HttpStatusCode.Unauthorized =>
                        "Cheia Gemini nu are acces la acest model.",
                    HttpStatusCode.NotFound =>
                        $"Modelul Gemini „{_model}” nu există. Schimbă „Gemini:Model” în appsettings.json.",
                    _ => $"Serviciul AI a răspuns cu eroare ({status})."
                };
                throw new AiServiceException(message, status == 403 || status == 401 ? 401 : 502);
            }

            var json = JObject.Parse(text);
            var candidate = json["candidates"]?.FirstOrDefault();
            var answer = string.Concat(
                candidate?["content"]?["parts"]?.Select(p => p["text"]?.ToString() ?? "") ?? Enumerable.Empty<string>());

            if (string.IsNullOrWhiteSpace(answer))
                throw new AiServiceException("Modelul AI nu a returnat niciun răspuns. Încearcă din nou.", 502);

            // Sursele web (titlu + link) folosite de Google Search, fără duplicate
            var sources = candidate?["groundingMetadata"]?["groundingChunks"]?
                .Select(c => c["web"])
                .Where(w => w != null)
                .Select(w => new AiSourceDto { Title = w!["title"]?.ToString() ?? "", Url = w["uri"]?.ToString() ?? "" })
                .Where(s => s.Url != "")
                .GroupBy(s => s.Title)
                .Select(g => g.First())
                .Take(12)
                .ToList() ?? new List<AiSourceDto>();

            return new AiAnalysisResult
            {
                Json = ExtractJson(answer),
                Sources = sources,
                UsedWebSearch = useWebSearch,
                Model = _model
            };
        }

        // Cu căutarea web activă modelul răspunde cu text; scoatem obiectul JSON din el
        // (poate veni între ```json ... ``` sau cu o propoziție înainte).
        private static string ExtractJson(string text)
        {
            var start = text.IndexOf('{');
            var end = text.LastIndexOf('}');
            if (start < 0 || end <= start)
                throw new AiServiceException("Răspunsul AI nu a avut formatul așteptat. Încearcă din nou.", 502);
            var candidate = text.Substring(start, end - start + 1);
            try
            {
                JObject.Parse(candidate);
            }
            catch (JsonException)
            {
                throw new AiServiceException("Răspunsul AI nu a avut formatul așteptat. Încearcă din nou.", 502);
            }
            return candidate;
        }
    }
}
