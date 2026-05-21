using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using AfetYonetim.Application.Common.DTOs;
using AfetYonetim.Application.Common.Interfaces;

namespace AfetYonetim.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "ADMIN")]
public class SettingsController : ControllerBase
{
    private readonly IRedisCacheService _cache;

    public SettingsController(IRedisCacheService cache) => _cache = cache;

    private static readonly FeSystemSettings DefaultSettings = new(30, 10, 25, 5.0, "generic", true);

    [HttpGet]
    public async Task<IActionResult> Get()
    {
        var json = await _cache.GetAsync("system:settings");
        if (json == null) return Ok(DefaultSettings);
        var settings = System.Text.Json.JsonSerializer.Deserialize<FeSystemSettings>(json);
        return Ok(settings ?? DefaultSettings);
    }

    [HttpPut]
    public async Task<IActionResult> Update([FromBody] FeSystemSettings settings)
    {
        var json = System.Text.Json.JsonSerializer.Serialize(settings);
        await _cache.SetAsync("system:settings", json);
        return Ok(settings);
    }
}
