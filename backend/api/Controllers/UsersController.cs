using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using api.Data;
using api.Models;
using Microsoft.AspNetCore.Authorization;
using api.Services;

namespace api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class UsersController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly IWebHostEnvironment _env;
        private readonly PushNotificationService _push;

        public UsersController(AppDbContext context, IWebHostEnvironment env, PushNotificationService push)
        {
            _context = context;
            _env = env;
            _push = push;
        }

        // GET: api/users/{id}
        [HttpGet("{id}")]
        public async Task<ActionResult<object>> GetUser(int id)
        {
            var user = await _context.Users.FindAsync(id);
            if (user == null)
                return NotFound(new { message = "Usuário não encontrado." });

            return Ok(new
            {
                user.Id,
                user.Nome,
                user.Email,
                user.AccountType,
                user.DataNascimento,
                user.FotoPerfilUrl,
                user.TempoUsoHoje,
                user.BateriaNivel,
                user.UltimaAtualizacao,
                user.PushToken
            });
        }

        // POST: api/users/{id}/push-token
        [HttpPost("{id}/push-token")]
        public async Task<IActionResult> SavePushToken(int id, [FromBody] PushTokenRequest request)
        {
            var user = await _context.Users.FindAsync(id);
            if (user == null) return NotFound(new { message = "Usuário não encontrado." });

            user.PushToken = request.PushToken;
            await _context.SaveChangesAsync();
            return Ok(new { message = "Push token salvo." });
        }

        // POST: api/users/{id}/device-status
        [HttpPost("{id}/device-status")]
        public async Task<IActionResult> UpdateDeviceStatus(int id, [FromBody] DeviceStatusRequest request)
        {
            var user = await _context.Users.Include(u => u.Responsavel).FirstOrDefaultAsync(u => u.Id == id);
            if (user == null)
                return NotFound(new { message = "Usuário não encontrado." });

            if (user.AccountType != "filho")
                return BadRequest(new { message = "Apenas contas filho podem atualizar status do dispositivo." });

            // Atualizar dados
            user.TempoUsoHoje = request.TempoUsoHoje;
            user.BateriaNivel = request.BateriaNivel;
            user.UltimaAtualizacao = DateTime.UtcNow;

            // Registrar histórico
            _context.DeviceUsageLogs.Add(new DeviceUsageLog
            {
                ChildId = id,
                UsageMinutes = request.TempoUsoHoje,
                BatteryLevel = request.BateriaNivel,
                Timestamp = DateTime.UtcNow
            });

            // Criar notificação para o responsável se bateria estiver baixa
            if (user.ResponsavelId.HasValue && request.BateriaNivel < 15)
            {
                var notification = new Notification
                {
                    ResponsavelId = user.ResponsavelId.Value,
                    ChildId = id,
                    Type = "battery_low",
                    Message = $"Bateria baixa do filho {user.Nome}: {request.BateriaNivel}%",
                    CreatedAt = DateTime.UtcNow,
                    IsRead = false
                };
                _context.Notifications.Add(notification);

                // Tentar push imediato via Expo
                if (user.Responsavel != null && !string.IsNullOrWhiteSpace(user.Responsavel.PushToken))
                {
                    _ = _push.SendExpoPushAsync(
                        user.Responsavel.PushToken,
                        "Bateria baixa",
                        notification.Message,
                        new { childId = id, type = notification.Type }
                    );
                }
            }

            await _context.SaveChangesAsync();

            return Ok(new { message = "Status atualizado com sucesso." });
        }

        // PUT: api/users/{id}/profile-photo
        [HttpPut("{id}/profile-photo")]
        public async Task<IActionResult> UpdateProfilePhoto(int id, [FromBody] ProfilePhotoRequest request)
        {
            var user = await _context.Users.FindAsync(id);
            if (user == null)
                return NotFound(new { message = "Usuário não encontrado." });

            user.FotoPerfilUrl = request.FotoPerfilUrl;
            await _context.SaveChangesAsync();

            return Ok(new { message = "Foto de perfil atualizada.", fotoPerfilUrl = user.FotoPerfilUrl });
        }

        // POST: api/users/{id}/upload-photo
        [HttpPost("{id}/upload-photo")]
        [RequestSizeLimit(10_000_000)] // 10 MB
        public async Task<IActionResult> UploadProfilePhoto(int id, IFormFile file)
        {
            var user = await _context.Users.FindAsync(id);
            if (user == null)
                return NotFound(new { message = "Usuário não encontrado." });

            if (file == null || file.Length == 0)
                return BadRequest(new { message = "Arquivo inválido." });

            var uploadsPath = Path.Combine(_env.WebRootPath ?? Path.Combine(_env.ContentRootPath, "wwwroot"), "uploads");
            if (!Directory.Exists(uploadsPath)) Directory.CreateDirectory(uploadsPath);

            var ext = Path.GetExtension(file.FileName);
            var fileName = $"user_{id}_{Guid.NewGuid():N}{ext}";
            var fullPath = Path.Combine(uploadsPath, fileName);

            using (var stream = System.IO.File.Create(fullPath))
            {
                await file.CopyToAsync(stream);
            }

            var baseUrl = $"{Request.Scheme}://{Request.Host}";
            var relativePath = $"/uploads/{fileName}";
            user.FotoPerfilUrl = baseUrl + relativePath;
            await _context.SaveChangesAsync();

            return Ok(new { message = "Upload realizado.", fotoPerfilUrl = user.FotoPerfilUrl });
        }
    }

    public class DeviceStatusRequest
    {
        public int TempoUsoHoje { get; set; }
        public int BateriaNivel { get; set; }
    }

    public class ProfilePhotoRequest
    {
        public string FotoPerfilUrl { get; set; } = string.Empty;
    }

    public class PushTokenRequest
    {
        public string PushToken { get; set; } = string.Empty;
    }
}
