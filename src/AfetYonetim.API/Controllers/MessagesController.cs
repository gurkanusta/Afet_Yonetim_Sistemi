using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using AfetYonetim.Application.Common.Interfaces;
using AfetYonetim.Domain.Entities;
using AfetYonetim.Infrastructure.Persistence;

namespace AfetYonetim.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class MessagesController : ControllerBase
{
    private readonly AppDbContext _db;
    private readonly ICurrentUserService _currentUser;

    public MessagesController(AppDbContext db, ICurrentUserService currentUser)
    {
        _db = db;
        _currentUser = currentUser;
    }

    [HttpPost]
    public async Task<IActionResult> Send([FromBody] SendMessageRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.Text) || request.Text.Length > 500)
            return BadRequest("Mesaj 1-500 karakter arasında olmalıdır.");

        if (string.IsNullOrWhiteSpace(request.IncidentId))
            return BadRequest("Geçersiz bildirim.");

        var message = new IncidentMessage
        {
            Id = Guid.NewGuid(),
            FromUserId = _currentUser.UserId,
            ToIncidentId = request.IncidentId,
            Text = request.Text.Trim(),
            CreatedAt = DateTime.UtcNow
        };

        _db.IncidentMessages.Add(message);
        await _db.SaveChangesAsync();

        return Ok(new SendMessageResponse(message.Id, message.Text, message.CreatedAt));
    }
}

public class SendMessageRequest
{
    public string IncidentId { get; set; } = null!;
    public string Text { get; set; } = null!;
}

public record SendMessageResponse(Guid Id, string Text, DateTime CreatedAt);
