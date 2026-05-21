using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using AfetYonetim.API.Mapping;
using AfetYonetim.Application.Common.DTOs;
using AfetYonetim.Infrastructure.Persistence;

namespace AfetYonetim.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "ADMIN")]
public class UsersController : ControllerBase
{
    private readonly AppDbContext _db;

    public UsersController(AppDbContext db) => _db = db;

    [HttpGet]
    public async Task<IActionResult> List()
    {
        var users = await _db.Users.IgnoreQueryFilters()
            .Where(u => !u.IsDeleted)
            .OrderByDescending(u => u.ReputationScore)
            .ToListAsync();

        return Ok(users.Select(FrontendMapper.ToFeManagedUser).ToList());
    }

    [HttpPatch("{id}/block")]
    public async Task<IActionResult> Block(string id)
    {
        if (!Guid.TryParse(id, out var guid)) return BadRequest();
        var user = await _db.Users.FindAsync(guid);
        if (user == null) return NotFound();
        user.IsBlacklisted = true;
        await _db.SaveChangesAsync();
        return Ok(FrontendMapper.ToFeManagedUser(user));
    }

    [HttpPatch("{id}/unblock")]
    public async Task<IActionResult> Unblock(string id)
    {
        if (!Guid.TryParse(id, out var guid)) return BadRequest();
        var user = await _db.Users.FindAsync(guid);
        if (user == null) return NotFound();
        user.IsBlacklisted = false;
        user.ReputationScore = Math.Max(30, user.ReputationScore);
        await _db.SaveChangesAsync();
        return Ok(FrontendMapper.ToFeManagedUser(user));
    }

    [HttpPost("invite")]
    public IActionResult Invite() => Ok(new { ok = true });
}
