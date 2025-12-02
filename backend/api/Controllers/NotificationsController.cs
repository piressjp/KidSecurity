using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Authorization;
using api.Data;
using api.Models;
using api.Services;
using System.Security.Claims;

namespace api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class NotificationsController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly PushNotificationService _push;

        public NotificationsController(AppDbContext context, PushNotificationService push)
        {
            _context = context;
            _push = push;
        }

        // GET: api/notifications/{responsavelId}
        [HttpGet("{responsavelId}")]
        public async Task<ActionResult<IEnumerable<Notification>>> GetByResponsavel(int responsavelId)
        {
            var list = await _context.Notifications
                .Where(n => n.ResponsavelId == responsavelId)
                .OrderByDescending(n => n.CreatedAt)
                .ToListAsync();
            return Ok(list);
        }

        // POST: api/notifications/sos
        // Filho aciona um alerta SOS que notifica seu responsável (push + registro em banco)
        [HttpPost("sos")]
        public async Task<IActionResult> SendSOS()
        {
            // Identificar usuário autenticado
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrWhiteSpace(userIdClaim)) return Unauthorized();
            if (!int.TryParse(userIdClaim, out var userId)) return Unauthorized();

            var child = await _context.Users.FindAsync(userId);
            if (child == null) return Unauthorized();
            if (!string.Equals(child.AccountType, "filho", StringComparison.OrdinalIgnoreCase))
                return Forbid();

            if (child.ResponsavelId == null)
                return BadRequest(new { message = "Filho sem responsável vinculado." });

            var responsavelId = child.ResponsavelId.Value;

            // Anti-spam: verifica se já houve SOS nos últimos 2 minutos para este filho
            var spamWindow = DateTime.UtcNow.AddMinutes(-2);
            var recentSOS = await _context.Notifications.AnyAsync(n =>
                n.ChildId == child.Id && n.ResponsavelId == responsavelId && n.Type == "sos" && n.CreatedAt >= spamWindow);
            if (recentSOS)
            {
                return StatusCode(429, new { message = "SOS já enviado recentemente. Aguarde alguns instantes antes de reenviar." });
            }

            var parent = await _context.Users.FindAsync(responsavelId);
            var message = $"{child.Nome ?? child.Email} solicitou SOS";

            var notification = new Notification
            {
                ResponsavelId = responsavelId,
                ChildId = child.Id,
                Type = "sos",
                Message = message,
                CreatedAt = DateTime.UtcNow,
                IsRead = false
            };
            _context.Notifications.Add(notification);
            await _context.SaveChangesAsync();

            // Envia push se responsável tiver token
            if (!string.IsNullOrWhiteSpace(parent?.PushToken))
            {
                // Ignorar resultado (não bloqueante). Poderíamos logar falha se necessário.
                _ = _push.SendExpoPushAsync(parent.PushToken, "SOS", $"{child.Nome ?? child.Email} pode estar em perigo!", new { childId = child.Id, type = "sos" });
            }

            return StatusCode(201, notification);
        }

        // POST: api/notifications/{id}/read
        [HttpPost("{id}/read")]
        public async Task<IActionResult> MarkRead(int id)
        {
            var n = await _context.Notifications.FindAsync(id);
            if (n == null) return NotFound();
            n.IsRead = true;
            await _context.SaveChangesAsync();
            return Ok();
        }
    }
}
