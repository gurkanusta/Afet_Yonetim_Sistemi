using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using AfetYonetim.API.Mapping;
using AfetYonetim.Application.Common.DTOs;
using AfetYonetim.Application.Common.Interfaces;
using AfetYonetim.Application.Reports.Commands.CreateReport;
using AfetYonetim.Application.Offers.Commands.CreateOffer;
using AfetYonetim.Application.Offers.Commands.MatchOffer;
using AfetYonetim.Application.Reports.Commands.VerifyReport;
using AfetYonetim.Application.Reports.Commands.MarkFake;
using AfetYonetim.Application.Reports.Commands.CloseReport;
using AfetYonetim.Infrastructure.Persistence;

namespace AfetYonetim.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class IncidentsController : ControllerBase
{
    private readonly IMediator _mediator;
    private readonly AppDbContext _db;

    public IncidentsController(IMediator mediator, AppDbContext db)
    {
        _mediator = mediator;
        _db = db;
    }

    [HttpGet]
    public async Task<IActionResult> List([FromQuery] int page = 1, [FromQuery] int pageSize = 50)
    {
        var reports = await _db.Reports.IgnoreQueryFilters()
            .Where(r => !r.IsDeleted && r.Status != "Fake")
            .Include(r => r.User)
            .OrderByDescending(r => r.CreatedAt)
            .Skip((page - 1) * pageSize).Take(pageSize)
            .ToListAsync();

        var offers = await _db.Offers.IgnoreQueryFilters()
            .Where(o => !o.IsDeleted && o.Status == "Active")
            .Include(o => o.User)
            .OrderByDescending(o => o.CreatedAt)
            .Skip((page - 1) * pageSize).Take(pageSize)
            .ToListAsync();

        var items = new List<FeIncident>();
        foreach (var r in reports) items.Add(FrontendMapper.ToFeIncident(r));
        foreach (var o in offers) items.Add(FrontendMapper.ToFeIncidentFromOffer(o));

        var total = await _db.Reports.CountAsync(r => !r.IsDeleted) + await _db.Offers.CountAsync(o => !o.IsDeleted);
        items = items.OrderByDescending(i => i.CreatedAt).ToList();

        return Ok(new FePaginatedIncidents(items, total, page, pageSize));
    }

    [HttpPost("need")]
    public async Task<IActionResult> CreateNeed([FromBody] FeCreateNeedPayload payload)
    {
        var category = FrontendMapper.TrToEnCategory.GetValueOrDefault(payload.Category, "Other");
        var urgency = FrontendMapper.TrToEnUrgency.GetValueOrDefault(payload.Urgency, "Medium");

        var command = new CreateReportCommand(category, urgency, payload.Description,
            payload.Location.Lat, payload.Location.Lng, null);

        var result = await _mediator.Send(command);

        var report = await _db.Reports.Include(r => r.User)
            .FirstOrDefaultAsync(r => r.Id == result.Id);

        return report != null ? Ok(FrontendMapper.ToFeIncident(report)) : NotFound();
    }

    [HttpPost("offer")]
    public async Task<IActionResult> CreateOffer([FromBody] FeCreateOfferPayload payload)
    {
        var offerType = FrontendMapper.TrToEnOfferCategory.GetValueOrDefault(payload.Category, "Other");
        var command = new CreateOfferCommand(offerType, payload.HelpersCount,
            payload.Location.Lat, payload.Location.Lng);

        var result = await _mediator.Send(command);

        var offer = await _db.Offers.Include(o => o.User)
            .FirstOrDefaultAsync(o => o.Id == result.Id);

        return offer != null ? Ok(FrontendMapper.ToFeIncidentFromOffer(offer)) : NotFound();
    }

    [HttpPatch("{id}/verify")]
    [Authorize(Roles = "COORDINATOR,ADMIN")]
    public async Task<IActionResult> Verify(string id)
    {
        if (!Guid.TryParse(id, out var guid)) return BadRequest();
        var command = new VerifyReportCommand(guid, null);
        var result = await _mediator.Send(command);
        var report = await _db.Reports.Include(r => r.User).FirstOrDefaultAsync(r => r.Id == guid);
        return report != null ? Ok(FrontendMapper.ToFeIncident(report)) : NotFound();
    }

    [HttpPatch("{id}/fake")]
    [Authorize(Roles = "COORDINATOR,ADMIN")]
    public async Task<IActionResult> MarkFake(string id)
    {
        if (!Guid.TryParse(id, out var guid)) return BadRequest();
        var command = new MarkFakeReportCommand(guid, "Sahte ihbar işaretlendi");
        var result = await _mediator.Send(command);
        var report = await _db.Reports.Include(r => r.User).FirstOrDefaultAsync(r => r.Id == guid);
        return report != null ? Ok(FrontendMapper.ToFeIncident(report)) : NotFound();
    }

    [HttpPatch("{id}/close")]
    [Authorize(Roles = "COORDINATOR,ADMIN")]
    public async Task<IActionResult> Close(string id)
    {
        if (!Guid.TryParse(id, out var guid)) return BadRequest();
        var command = new CloseReportCommand(guid, "Yardım ulaştırıldı", null);
        var result = await _mediator.Send(command);
        var report = await _db.Reports.Include(r => r.User).FirstOrDefaultAsync(r => r.Id == guid);
        return report != null ? Ok(FrontendMapper.ToFeIncident(report)) : NotFound();
    }
}
