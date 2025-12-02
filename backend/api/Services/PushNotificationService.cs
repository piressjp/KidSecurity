using System.Net.Http;
using System.Net.Http.Json;
using System.Text.Json;
using System.Text;
using Microsoft.Extensions.Logging;

namespace api.Services
{
    public class PushNotificationService
    {
        private readonly HttpClient _http;
        private readonly ILogger<PushNotificationService> _logger;
        private const string ExpoEndpoint = "https://exp.host/--/api/v2/push/send";

        public PushNotificationService(HttpClient http, ILogger<PushNotificationService> logger)
        {
            _http = http;
            _logger = logger;
        }

        public async Task<bool> SendExpoPushAsync(string toToken, string title, string body, object? data = null)
        {
            if (string.IsNullOrWhiteSpace(toToken))
            {
                _logger.LogWarning("Push not sent: empty token");
                return false;
            }

            var payload = new
            {
                to = toToken,
                sound = "default",
                title,
                body,
                data
            };

            try
            {
                using var req = new HttpRequestMessage(HttpMethod.Post, ExpoEndpoint)
                {
                    Content = new StringContent(JsonSerializer.Serialize(payload), Encoding.UTF8, "application/json")
                };

                var resp = await _http.SendAsync(req);

                var content = await resp.Content.ReadAsStringAsync();
                if (resp.IsSuccessStatusCode)
                {
                    _logger.LogInformation("Expo push sent successfully to {token}", toToken);
                    return true;
                }

                _logger.LogWarning("Expo push failed (status {status}) to {token}: {body}", resp.StatusCode, toToken, content);
                return false;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Exception while sending Expo push to {token}", toToken);
                return false;
            }
        }
    }
}
