using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using api.Data;
using api.Models;
using api.Hubs;
using Microsoft.AspNetCore.SignalR;

namespace api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class LembretesController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly IHubContext<RealtimeHub> _hub;

        public LembretesController(AppDbContext context, IHubContext<RealtimeHub> hub)
        {
            _context = context;
            _hub = hub;
        }

        // GET: api/lembretes/filho/{filhoId}
        [HttpGet("filho/{filhoId}")]
        public async Task<ActionResult<IEnumerable<Lembrete>>> GetByFilho(int filhoId)
        {
            var lembretes = await _context.Lembretes
                .Where(l => l.FilhoId == filhoId)
                .OrderByDescending(l => l.DataCriacao)
                .ToListAsync();
            return Ok(lembretes);
        }

        // POST: api/lembretes
        [HttpPost]
        public async Task<ActionResult<Lembrete>> Post([FromBody] Lembrete lembrete)
        {
            if (string.IsNullOrWhiteSpace(lembrete.Titulo))
            {
                return BadRequest(new { message = "Título é obrigatório" });
            }

            lembrete.DataCriacao = DateTime.UtcNow;
            _context.Lembretes.Add(lembrete);
            await _context.SaveChangesAsync();

            try
            {
                await _hub.Clients.Group($"user:{lembrete.FilhoId}")
                    .SendAsync("lembreteAtualizado", "created", lembrete);
                await _hub.Clients.Group($"user:{lembrete.ResponsavelId}")
                    .SendAsync("lembreteAtualizado", "created", lembrete);
            }
            catch { }

            return CreatedAtAction(nameof(GetByFilho), new { filhoId = lembrete.FilhoId }, lembrete);
        }

        // PUT: api/lembretes/{id}
        [HttpPut("{id}")]
        public async Task<ActionResult> Update(int id, [FromBody] Lembrete updated)
        {
            var lembrete = await _context.Lembretes.FindAsync(id);
            if (lembrete == null)
            {
                return NotFound(new { message = "Lembrete não encontrado" });
            }

            lembrete.Titulo = updated.Titulo;
            lembrete.Descricao = updated.Descricao;
            lembrete.DataLembrete = updated.DataLembrete;
            await _context.SaveChangesAsync();

            try
            {
                await _hub.Clients.Group($"user:{lembrete.FilhoId}")
                    .SendAsync("lembreteAtualizado", "updated", lembrete);
                await _hub.Clients.Group($"user:{lembrete.ResponsavelId}")
                    .SendAsync("lembreteAtualizado", "updated", lembrete);
            }
            catch { }

            return Ok(lembrete);
        }

        // DELETE: api/lembretes/{id}
        [HttpDelete("{id}")]
        public async Task<ActionResult> Delete(int id)
        {
            var lembrete = await _context.Lembretes.FindAsync(id);
            if (lembrete == null) return NotFound(new { message = "Lembrete não encontrado" });

            var filhoId = lembrete.FilhoId;
            var responsavelId = lembrete.ResponsavelId;
            _context.Lembretes.Remove(lembrete);
            await _context.SaveChangesAsync();

            try
            {
                await _hub.Clients.Group($"user:{filhoId}").SendAsync("lembreteDeletado", id);
                await _hub.Clients.Group($"user:{responsavelId}").SendAsync("lembreteDeletado", id);
            }
            catch { }

            return Ok(new { message = "Lembrete removido" });
        }
    }
}
