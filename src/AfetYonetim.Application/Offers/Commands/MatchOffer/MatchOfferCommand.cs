using MediatR;
using AfetYonetim.Application.Common.Interfaces;
using AfetYonetim.Domain.Events;
using AfetYonetim.Domain.Interfaces;

namespace AfetYonetim.Application.Offers.Commands.MatchOffer;

public record MatchOfferCommand(Guid OfferId, List<Guid> ReportIds) : IRequest<MatchOfferResult>;

public record MatchOfferResult(Guid Id, string Status, int MatchedReportCount);

public class MatchOfferCommandHandler : IRequestHandler<MatchOfferCommand, MatchOfferResult>
{
    private readonly IOfferRepository _offerRepository;
    private readonly IReportRepository _reportRepository;
    private readonly IUserActivityLogger _activityLogger;
    private readonly IReportHubService _hubService;
    private readonly ICurrentUserService _currentUser;
    private readonly IUnitOfWork _unitOfWork;
    private readonly IMediator _mediator;

    public MatchOfferCommandHandler(
        IOfferRepository offerRepository,
        IReportRepository reportRepository,
        IUserActivityLogger activityLogger,
        IReportHubService hubService,
        ICurrentUserService currentUser,
        IUnitOfWork unitOfWork,
        IMediator mediator)
    {
        _offerRepository = offerRepository;
        _reportRepository = reportRepository;
        _activityLogger = activityLogger;
        _hubService = hubService;
        _currentUser = currentUser;
        _unitOfWork = unitOfWork;
        _mediator = mediator;
    }

    public async Task<MatchOfferResult> Handle(MatchOfferCommand request, CancellationToken cancellationToken)
    {
        var offer = await _offerRepository.GetByIdAsync(request.OfferId, cancellationToken)
            ?? throw new KeyNotFoundException("Yardım sunumu bulunamadı.");

        offer.Status = "Matched";
        offer.MatchedReportIds = System.Text.Json.JsonSerializer.Serialize(request.ReportIds);
        await _offerRepository.UpdateAsync(offer, cancellationToken);

        foreach (var reportId in request.ReportIds)
        {
            var report = await _reportRepository.GetByIdAsync(reportId, cancellationToken);
            if (report != null)
            {
                report.Status = "Matched";
                await _reportRepository.UpdateAsync(report, cancellationToken);
            }
        }

        await _unitOfWork.SaveChangesAsync(cancellationToken);

        await _activityLogger.LogAsync(_currentUser.UserId, "MatchOffer", null, _currentUser.IpAddress, _currentUser.UserAgent, null, null, "Success", cancellationToken);

        await _hubService.SendOfferMatchedAsync(offer.Id, request.ReportIds);
        await _mediator.Publish(new OfferMatchedEvent(offer.Id, request.ReportIds), cancellationToken);

        return new MatchOfferResult(offer.Id, offer.Status, request.ReportIds.Count);
    }
}
