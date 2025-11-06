using System.Net.Http;
using System.Net.Http.Json;
using System.Text.Json;
using System.Text;

namespace api.Services
{
    public class PushNotificationService
    {
        private readonly HttpClient _http;
        private const string ExpoEndpoint = "https://exp.host/--/api/v2/push/send";

        public PushNotificationService(HttpClient http)
        {
            _http = http;
        }

        public async Task<bool> SendExpoPushAsync(string toToken, string title, string body, object? data = null)
        {
            if (string.IsNullOrWhiteSpace(toToken)) return false;
            var payload = new
            {
                to = toToken,
                sound = "default",
                title,
                body,
                data
            };

            using var req = new HttpRequestMessage(HttpMethod.Post, ExpoEndpoint)
            {
                Content = new StringContent(JsonSerializer.Serialize(payload), Encoding.UTF8, "application/json")
            };

            var resp = await _http.SendAsync(req);
            return resp.IsSuccessStatusCode;
        }
    }
}
