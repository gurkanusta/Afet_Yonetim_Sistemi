using Microsoft.AspNetCore.SignalR;
using AfetYonetim.Application.Common.Interfaces;

namespace AfetYonetim.Infrastructure.RealTime;

public class ReportHubService : IReportHubService
{
    private readonly IHubContext<ReportHub> _hubContext;

    public ReportHubService(IHubContext<ReportHub> hubContext)
    {
        _hubContext = hubContext;
    }

    public async Task SendReportCreatedAsync(Guid reportId, double latitude, double longitude, string category, string urgency)
    {
        await _hubContext.Clients.All.SendAsync("ReportCreated", new
        {
            reportId, latitude, longitude, category, urgency
        });
    }

    public async Task SendReportVerifiedAsync(Guid reportId, double latitude, double longitude)
    {
        await _hubContext.Clients.All.SendAsync("ReportVerified", new
        {
            reportId, latitude, longitude
        });
    }

    public async Task SendReportClosedAsync(Guid reportId, double latitude, double longitude)
    {
        await _hubContext.Clients.All.SendAsync("ReportClosed", new
        {
            reportId, latitude, longitude
        });
    }

    public async Task SendReportMarkedFakeAsync(Guid reportId)
    {
        await _hubContext.Clients.All.SendAsync("ReportMarkedFake", new { reportId });
    }

    public async Task SendClusterUpdatedAsync(Guid clusterId, double latitude, double longitude, int reportCount)
    {
        await _hubContext.Clients.All.SendAsync("ClusterUpdated", new
        {
            clusterId, latitude, longitude, reportCount
        });
    }

    public async Task SendOfferCreatedAsync(Guid offerId, double latitude, double longitude)
    {
        await _hubContext.Clients.All.SendAsync("OfferCreated", new
        {
            offerId, latitude, longitude
        });
    }

    public async Task SendOfferMatchedAsync(Guid offerId, List<Guid> reportIds)
    {
        await _hubContext.Clients.All.SendAsync("OfferMatched", new
        {
            offerId, reportIds
        });
    }
}
