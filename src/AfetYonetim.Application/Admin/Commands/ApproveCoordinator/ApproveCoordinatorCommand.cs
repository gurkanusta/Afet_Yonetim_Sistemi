using MediatR;
using AfetYonetim.Domain.Entities;
using AfetYonetim.Domain.Interfaces;
using AfetYonetim.Application.Common.Interfaces;

namespace AfetYonetim.Application.Admin.Commands.ApproveCoordinator;

public record ApproveCoordinatorCommand(Guid UserId, string Mahalle, string District) : IRequest<ApproveCoordinatorResult>;

public record ApproveCoordinatorResult(Guid UserId, string Role, DateTime ApprovedAt);

public class ApproveCoordinatorCommandHandler : IRequestHandler<ApproveCoordinatorCommand, ApproveCoordinatorResult>
{
    private readonly IUserRepository _userRepository;
    private readonly ICoordinateAssignmentRepository _coordinateRepository;
    private readonly IUserActivityLogger _activityLogger;
    private readonly ICurrentUserService _currentUser;
    private readonly IUnitOfWork _unitOfWork;

    public ApproveCoordinatorCommandHandler(
        IUserRepository userRepository,
        ICoordinateAssignmentRepository coordinateRepository,
        IUserActivityLogger activityLogger,
        ICurrentUserService currentUser,
        IUnitOfWork unitOfWork)
    {
        _userRepository = userRepository;
        _coordinateRepository = coordinateRepository;
        _activityLogger = activityLogger;
        _currentUser = currentUser;
        _unitOfWork = unitOfWork;
    }

    public async Task<ApproveCoordinatorResult> Handle(ApproveCoordinatorCommand request, CancellationToken cancellationToken)
    {
        var user = await _userRepository.GetByIdAsync(request.UserId, cancellationToken)
            ?? throw new KeyNotFoundException("Kullanıcı bulunamadı.");

        user.Role = "COORDINATOR";
        await _userRepository.UpdateAsync(user, cancellationToken);

        var assignment = new CoordinateAssignment
        {
            UserId = request.UserId,
            MahalleAdi = $"{request.District}/{request.Mahalle}",
            CanDeleteReports = true,
            CanVerifyReports = true,
            CanManageUsers = false,
            ApprovedAt = DateTime.UtcNow,
            ApprovedBy = _currentUser.UserId
        };
        await _coordinateRepository.AddAsync(assignment, cancellationToken);

        await _unitOfWork.SaveChangesAsync(cancellationToken);

        await _activityLogger.LogAsync(_currentUser.UserId, "ApproveCoordinator", null, _currentUser.IpAddress, _currentUser.UserAgent, null, null, "Success", cancellationToken);

        return new ApproveCoordinatorResult(request.UserId, user.Role, DateTime.UtcNow);
    }
}
