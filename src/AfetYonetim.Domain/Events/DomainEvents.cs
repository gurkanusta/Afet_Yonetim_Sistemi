using MediatR;

namespace AfetYonetim.Domain.Events;

public record ReportCreatedEvent(Guid ReportId, Guid UserId, double Latitude, double Longitude, string Category, string Urgency) : INotification;

public record ReportVerifiedEvent(Guid ReportId, Guid VerifiedBy, double Latitude, double Longitude) : INotification;

public record ReportClosedEvent(Guid ReportId, double Latitude, double Longitude) : INotification;

public record ReportMarkedFakeEvent(Guid ReportId, Guid UserId) : INotification;

public record OfferCreatedEvent(Guid OfferId, Guid UserId, double Latitude, double Longitude) : INotification;

public record OfferMatchedEvent(Guid OfferId, List<Guid> ReportIds) : INotification;

public record ClusterUpdatedEvent(Guid ClusterId, double Latitude, double Longitude, int ReportCount) : INotification;
