using Microsoft.AspNetCore.Mvc;
using api.Data;
using api.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.SignalR;
using api.Hubs;

namespace api.Controllers
{
	[ApiController]
	[Route("api/[controller]")]
	public class MensagensController : ControllerBase
	{
		private readonly AppDbContext _db;
		private readonly IHubContext<RealtimeHub> _hub;

		public MensagensController(AppDbContext db, IHubContext<RealtimeHub> hub)
		{
			_db = db;
			_hub = hub;
		}

		public class EnviarMensagemRequest
		{
			public int RemetenteId { get; set; }
			public int DestinatarioId { get; set; }
			public string Conteudo { get; set; } = string.Empty;
		}

		private object ToDto(Mensagem m) => new {
			m.Id,
			m.Conteudo,
			m.DataEnvio,
			m.RemetenteId,
			m.DestinatarioId,
			m.Lida
		};

		// GET api/mensagens/conversa/1/2?take=50&beforeId=123
		[HttpGet("conversa/{userA:int}/{userB:int}")]
		public async Task<IActionResult> GetConversa(int userA, int userB, [FromQuery]int take = 50, [FromQuery]int? beforeId = null)
		{
			take = Math.Clamp(take, 1, 200);
			var query = _db.Mensagens
				.AsNoTracking()
				.Where(m => (m.RemetenteId == userA && m.DestinatarioId == userB) || (m.RemetenteId == userB && m.DestinatarioId == userA));

			if (beforeId.HasValue)
			{
				query = query.Where(m => m.Id < beforeId.Value);
			}

			var mensagens = await query
				.OrderByDescending(m => m.Id)
				.Take(take)
				.OrderBy(m => m.Id)
				.ToListAsync();

			return Ok(mensagens.Select(ToDto));
		}

		// POST api/mensagens
		[HttpPost]
		public async Task<IActionResult> Enviar([FromBody] EnviarMensagemRequest req)
		{
			if (string.IsNullOrWhiteSpace(req.Conteudo))
				return BadRequest("Conteúdo obrigatório");
			if (req.Conteudo.Length > 1000)
				return BadRequest("Conteúdo excede 1000 caracteres");
			if (req.RemetenteId == req.DestinatarioId)
				return BadRequest("Remetente e destinatário não podem ser iguais");

			var remetente = await _db.Users.FindAsync(req.RemetenteId);
			var destinatario = await _db.Users.FindAsync(req.DestinatarioId);
			if (remetente == null || destinatario == null)
				return NotFound("Usuário não encontrado");

			bool vinculoValido = false;
			if (remetente.AccountType == "responsavel" && destinatario.ResponsavelId == remetente.Id) vinculoValido = true;
			if (destinatario.AccountType == "responsavel" && remetente.ResponsavelId == destinatario.Id) vinculoValido = true;
			if (!vinculoValido)
				return Forbid();

			var mensagem = new Mensagem
			{
				Conteudo = req.Conteudo.Trim(),
				RemetenteId = req.RemetenteId,
				DestinatarioId = req.DestinatarioId,
				DataEnvio = DateTime.UtcNow,
				Lida = false
			};

			_db.Mensagens.Add(mensagem);
			await _db.SaveChangesAsync();

			var dto = ToDto(mensagem);
			await _hub.Clients.Group($"user:{req.DestinatarioId}").SendAsync("mensagemRecebida", dto);
			await _hub.Clients.Group($"user:{req.RemetenteId}").SendAsync("mensagemRecebida", dto);

			return CreatedAtAction(nameof(GetConversa), new { userA = req.RemetenteId, userB = req.DestinatarioId }, dto);
		}

		// POST api/mensagens/{id}/lida
		[HttpPost("{id:int}/lida")]
		public async Task<IActionResult> MarcarLida(int id)
		{
			var msg = await _db.Mensagens.FindAsync(id);
			if (msg == null) return NotFound();
			if (!msg.Lida)
			{
				msg.Lida = true;
				await _db.SaveChangesAsync();
			}
			return Ok(ToDto(msg));
		}
	}
}
