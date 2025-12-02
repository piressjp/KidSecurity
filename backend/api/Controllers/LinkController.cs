using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using api.Data;
using api.Models;
using api.DTO.Requests;
using api.DTO.Responses;

namespace api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class LinkController : ControllerBase
    {
        private readonly AppDbContext _context;

        public LinkController(AppDbContext context)
        {
            _context = context;
        }

        // POST: api/link/generate
        [HttpPost("generate")]
        public async Task<ActionResult<LinkCodeResponse>> GenerateLinkCode([FromQuery] int responsavelId)
        {
            // Verificar se o usuário é responsável
            var responsavel = await _context.Users.FindAsync(responsavelId);
            if (responsavel == null || responsavel.AccountType != "responsavel")
                return BadRequest(new { message = "Usuário não encontrado ou não é responsável." });

            // Gerar código único de 6 caracteres
            string code;
            bool codeExists;
            do
            {
                code = GenerateRandomCode(6);
                codeExists = await _context.LinkCodes.AnyAsync(lc => lc.Code == code && !lc.IsUsed);
            } while (codeExists);

            // Criar código de vinculação
            var linkCode = new LinkCode
            {
                Code = code,
                ResponsavelId = responsavelId,
                CreatedAt = DateTime.UtcNow,
                ExpiresAt = DateTime.UtcNow.AddMinutes(30),
                IsUsed = false
            };

            _context.LinkCodes.Add(linkCode);
            await _context.SaveChangesAsync();

            return Ok(new LinkCodeResponse
            {
                Code = code,
                ExpiresAt = linkCode.ExpiresAt,
                MinutesValid = 30
            });
        }

        // POST: api/link/validate
        [HttpPost("validate")]
        public async Task<IActionResult> ValidateLinkCode([FromBody] ValidateLinkCodeRequest request)
        {
            if (string.IsNullOrWhiteSpace(request.Code))
                return BadRequest(new { message = "Código é obrigatório." });

            // Buscar código
            var linkCode = await _context.LinkCodes
                .Include(lc => lc.Responsavel)
                .FirstOrDefaultAsync(lc => lc.Code == request.Code.ToUpper());

            if (linkCode == null)
                return NotFound(new { message = "Código inválido." });

            if (linkCode.IsUsed)
                return BadRequest(new { message = "Código já foi utilizado." });

            if (linkCode.ExpiresAt < DateTime.UtcNow)
                return BadRequest(new { message = "Código expirado." });

            // Buscar filho
            var child = await _context.Users.FindAsync(request.ChildId);
            if (child == null || child.AccountType != "filho")
                return BadRequest(new { message = "Usuário filho não encontrado." });

            // Realizar vinculação
            child.ResponsavelId = linkCode.ResponsavelId;
            linkCode.IsUsed = true;
            linkCode.UsedByChildId = request.ChildId;

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Vinculação realizada com sucesso!",
                responsavel = new
                {
                    linkCode.Responsavel.Id,
                    linkCode.Responsavel.Nome,
                    linkCode.Responsavel.Email
                }
            });
        }

        // GET: api/link/children/{responsavelId}
        [HttpGet("children/{responsavelId}")]
        public async Task<ActionResult<IEnumerable<object>>> GetChildren(int responsavelId)
        {
            var responsavel = await _context.Users
                .Include(u => u.Filhos)
                .FirstOrDefaultAsync(u => u.Id == responsavelId);

            if (responsavel == null || responsavel.AccountType != "responsavel")
                return NotFound(new { message = "Responsável não encontrado." });

            var children = responsavel.Filhos.Select(f => new
            {
                f.Id,
                f.Nome,
                f.Email,
                f.DataNascimento,
                f.FotoPerfilUrl,
                f.TempoUsoHoje,
                f.BateriaNivel,
                f.UltimaAtualizacao
            });

            return Ok(children);
        }

        private string GenerateRandomCode(int length)
        {
            const string chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
            var random = new Random();
            return new string(Enumerable.Repeat(chars, length)
                .Select(s => s[random.Next(s.Length)]).ToArray());
        }
    }
}
