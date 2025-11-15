using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using api.Data;
using api.Models;
using Microsoft.AspNetCore.Authorization;
using api.Services;
using api.Hubs;
using Microsoft.AspNetCore.SignalR;
using BCrypt.Net;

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
        private readonly IHubContext<RealtimeHub> _hub;

        public UsersController(AppDbContext context, IWebHostEnvironment env, PushNotificationService push, IHubContext<RealtimeHub> hub)
        {
            _context = context;
            _env = env;
            _push = push;
            _hub = hub;
        }

        // GET: api/users/{id}
        [HttpGet("{id}")]
        public async Task<ActionResult<object>> GetUser(int id)
        {
            // Buscar apenas campos necessários para o app (evita SELECT *)
            var user = await _context.Users
                .AsNoTracking()
                .Where(u => u.Id == id)
                .Select(u => new
                {
                    u.Id,
                    u.Nome,
                    u.Email,
                    u.AccountType,
                    u.DataNascimento,
                    u.Idade,
                    // u.Genero, // campo não existe no modelo atual
                    u.FotoPerfilUrl,
                    u.TempoUsoHoje,
                    u.BateriaNivel,
                    u.UltimaAtualizacao,
                    u.PushToken,
                    u.ResponsavelId
                })
                .FirstOrDefaultAsync();

            if (user == null)
                return NotFound(new { message = "Usuário não encontrado." });

            return Ok(user);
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

        // GET: api/users/{id}/location
        [HttpGet("{id}/location")]
        [AllowAnonymous]
        public async Task<IActionResult> GetLocation(int id)
        {
            var user = await _context.Users
                .AsNoTracking()
                .Where(u => u.Id == id)
                .Select(u => new
                {
                    u.Id,
                    u.Latitude,
                    u.Longitude,
                    u.LocationUpdatedAt
                })
                .FirstOrDefaultAsync();

            if (user == null)
                return NotFound(new { message = "Usuário não encontrado." });

            if (user.Latitude == null || user.Longitude == null)
                return NotFound(new { message = "Localização indisponível." });

            return Ok(new
            {
                id = user.Id,
                latitude = user.Latitude,
                longitude = user.Longitude,
                locationUpdatedAt = user.LocationUpdatedAt
            });
        }

        public class UpdateLocationRequest
        {
            public double Latitude { get; set; }
            public double Longitude { get; set; }
        }

        // POST: api/users/{id}/location
        [HttpPost("{id}/location")]
        public async Task<IActionResult> UpdateLocation(int id, [FromBody] UpdateLocationRequest request)
        {
            var user = await _context.Users.FirstOrDefaultAsync(u => u.Id == id);
            if (user == null)
                return NotFound(new { message = "Usuário não encontrado." });

            if (user.AccountType != "filho")
                return BadRequest(new { message = "Apenas contas filho podem atualizar localização." });

            // validação simples de faixa
            if (request.Latitude < -90 || request.Latitude > 90 || request.Longitude < -180 || request.Longitude > 180)
                return BadRequest(new { message = "Coordenadas inválidas." });

            user.Latitude = request.Latitude;
            user.Longitude = request.Longitude;
            user.LocationUpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            // Broadcast para o responsável vinculado, se houver
            if (user.ResponsavelId.HasValue)
            {
                await _hub.Clients.Group($"user:{user.ResponsavelId.Value}").SendAsync("locationUpdated", new
                {
                    childId = user.Id,
                    latitude = user.Latitude,
                    longitude = user.Longitude,
                    ts = user.LocationUpdatedAt
                });
            }

            return Ok(new { message = "Localização atualizada com sucesso." });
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

        // PUT: api/users/{id}
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateUser(int id, [FromBody] UpdateUserRequest request)
        {
            // Evita SELECT * (colunas possivelmente ausentes) — consulta mínima para existência
            var exists = await _context.Users.AsNoTracking().AnyAsync(u => u.Id == id);
            if (!exists)
                return NotFound(new { message = "Usuário não encontrado." });

            // Validar email em uso (consulta booleana, sem materializar entidade inteira)
            if (!string.IsNullOrWhiteSpace(request.Email))
            {
                var emailEmUso = await _context.Users.AsNoTracking()
                    .AnyAsync(u => u.Email == request.Email && u.Id != id);
                if (emailEmUso)
                    return BadRequest(new { message = "Este email já está em uso." });
            }

            // Atualização parcial via entidade anexada
            var toUpdate = new User { Id = id };
            _context.Users.Attach(toUpdate);
            var anyChange = false;

            if (!string.IsNullOrWhiteSpace(request.Nome))
            {
                toUpdate.Nome = request.Nome;
                _context.Entry(toUpdate).Property(u => u.Nome).IsModified = true;
                anyChange = true;
            }

            if (!string.IsNullOrWhiteSpace(request.Email))
            {
                toUpdate.Email = request.Email;
                _context.Entry(toUpdate).Property(u => u.Email).IsModified = true;
                anyChange = true;
            }

            if (!anyChange)
                return BadRequest(new { message = "Nenhuma alteração informada." });

            await _context.SaveChangesAsync();
            return Ok(new { message = "Dados atualizados com sucesso." });
        }

        // PUT: api/users/{id}/change-password
        [HttpPut("{id}/change-password")]
        public async Task<IActionResult> ChangePassword(int id, [FromBody] ChangePasswordRequest request)
        {
            // Buscar somente os campos necessários para evitar SELECT de colunas inexistentes no banco (compatibilidade)
            var userBasic = await _context.Users
                .AsNoTracking()
                .Where(u => u.Id == id)
                .Select(u => new { u.Id, u.Senha })
                .SingleOrDefaultAsync();

            if (userBasic == null)
                return NotFound(new { message = "Usuário não encontrado." });

            // Verificar senha atual
            if (!BCrypt.Net.BCrypt.Verify(request.CurrentPassword, userBasic.Senha))
                return BadRequest(new { message = "Senha atual incorreta." });

            // Validar nova senha
            if (string.IsNullOrWhiteSpace(request.NewPassword) || request.NewPassword.Length < 6)
                return BadRequest(new { message = "A nova senha deve ter pelo menos 6 caracteres." });

            // Atualizar senha sem carregar a entidade completa
            var newHashed = BCrypt.Net.BCrypt.HashPassword(request.NewPassword);
            var toUpdate = new User { Id = id, Senha = newHashed };
            _context.Users.Attach(toUpdate);
            _context.Entry(toUpdate).Property(u => u.Senha).IsModified = true;
            await _context.SaveChangesAsync();

            return Ok(new { message = "Senha alterada com sucesso." });
        }
    }

    public class UpdateUserRequest
    {
        public string? Nome { get; set; }
        public string? Email { get; set; }
    }

    public class ChangePasswordRequest
    {
        public string CurrentPassword { get; set; } = string.Empty;
        public string NewPassword { get; set; } = string.Empty;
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
