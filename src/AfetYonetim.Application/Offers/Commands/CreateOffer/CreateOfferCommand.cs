using MediatR;
using AfetYonetim.Application.Common.Interfaces;
using AfetYonetim.Domain.Entities;
using AfetYonetim.Domain.Events;
using AfetYonetim.Domain.Interfaces;

namespace AfetYonetim.Application.Offers.Commands.CreateOffer;

public record CreateOfferCommand(string OfferType, int PeopleCount, double Latitude, double Longitude) : IRequest<CreateOfferResult>;

public record CreateOfferResult(Guid Id, int MatchedReports);

public class CreateOfferCommandHandler : IRequestHandler<CreateOfferCommand, CreateOfferResult>
{
    private readonly IOfferRepository _offerRepository;
    private readonly IReportRepository _reportRepository;
    private readonly IUserActivityLogger _activityLogger;
    private readonly IReportHubService _hubService;
    private readonly ICurrentUserService _currentUser;
    private readonly IUnitOfWork _unitOfWork;
    private readonly IMediator _mediator;

    public CreateOfferCommandHandler(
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

    public async Task<CreateOfferResult> Handle(CreateOfferCommand request, CancellationToken cancellationToken)
    {
        var offer = new Offer
        {
            UserId = _currentUser.UserId,
            OfferType = request.OfferType,
            PeopleCount = request.PeopleCount,
            Latitude = request.Latitude,
            Longitude = request.Longitude,
            Status = "Active"
        };

        var nearbyReports = await _reportRepository.GetReportsInRadiusAsync(request.Latitude, request.Longitude, 2.0, cancellationToken);
        var matchedIds = nearbyReports.Select(r => r.Id).ToList();

        if (matchedIds.Count > 0)
        {
            offer.MatchedReportIds = System.Text.Json.JsonSerializer.Serialize(matchedIds);
        }

        await _offerRepository.AddAsync(offer, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        await _activityLogger.LogAsync(_currentUser.UserId, "CreateOffer", null, _currentUser.IpAddress, _currentUser.UserAgent, request.Latitude, request.Longitude, "Success", cancellationToken);

        await _hubService.SendOfferCreatedAsync(offer.Id, offer.Latitude, offer.Longitude);
        await _mediator.Publish(new OfferCreatedEvent(offer.Id, _currentUser.UserId, offer.Latitude, offer.Longitude), cancellationToken);

        return new CreateOfferResult(offer.Id, matchedIds.Count);
    }
}
