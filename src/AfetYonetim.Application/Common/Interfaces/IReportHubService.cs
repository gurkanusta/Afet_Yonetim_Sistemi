namespace AfetYonetim.Application.Common.Interfaces;

public interface IReportHubService
{
    Task SendReportCreatedAsync(Guid reportId, double latitude, double longitude, string category, string urgency);
    Task SendReportVerifiedAsync(Guid reportId, double latitude, double longitude);
    Task SendReportClosedAsync(Guid reportId, double latitude, double longitude);
    Task SendReportMarkedFakeAsync(Guid reportId);
    Task SendClusterUpdatedAsync(Guid clusterId, double latitude, double longitude, int reportCount);
    Task SendOfferCreatedAsync(Guid offerId, double latitude, double longitude);
    Task SendOfferMatchedAsync(Guid offerId, List<Guid> reportIds);
}
