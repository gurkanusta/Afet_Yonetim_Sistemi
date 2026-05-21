using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using AfetYonetim.API.Mapping;
using AfetYonetim.Application.Common.DTOs;
using AfetYonetim.Infrastructure.Persistence;

namespace AfetYonetim.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class ReportsController : ControllerBase
{
    private readonly AppDbContext _db;

    public ReportsController(AppDbContext db) => _db = db;

    [HttpGet("summary")]
    public async Task<IActionResult> Summary([FromQuery] string? start, [FromQuery] string? end)
    {
        var startDate = DateTime.TryParse(start, out var s) ? s : DateTime.UtcNow.AddDays(-7);
        var endDate = DateTime.TryParse(end, out var e) ? e : DateTime.UtcNow;

        var reports = await _db.Reports.IgnoreQueryFilters()
            .Where(r => !r.IsDeleted && r.CreatedAt >= startDate && r.CreatedAt <= endDate)
            .ToListAsync();

        var byCategory = reports.GroupBy(r => r.Category)
            .Select(g => new FeCategoryCount(FrontendMapper.EnToTrCategory.GetValueOrDefault(g.Key, g.Key), g.Count())).ToList();

        var byUrgency = reports.GroupBy(r => r.UrgencyLevel)
            .Select(g => new FeCategoryCount(FrontendMapper.EnToTrUrgency.GetValueOrDefault(g.Key, g.Key), g.Count())).ToList();

        var total = reports.Count;
        var verified = reports.Count(r => r.Status == "Verified");
        var resolved = reports.Count(r => r.Status == "Closed");

        return Ok(new FeReportSummary(
            new FeReportRange(startDate.ToString("O"), endDate.ToString("O")),
            total, byCategory, byUrgency,
            total > 0 ? (double)verified / total : 0,
            total > 0 ? (double)resolved / total : 0
        ));
    }
}
