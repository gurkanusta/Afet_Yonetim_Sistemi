using MediatR;
using AutoMapper;
using AfetYonetim.Application.Common.DTOs;
using AfetYonetim.Domain.Interfaces;

namespace AfetYonetim.Application.Admin.Queries.GetUsers;

public record GetUsersQuery(string? Role, string? Reputation, int Page = 1, int Limit = 100) : IRequest<PaginatedUserDto>;

public class GetUsersQueryHandler : IRequestHandler<GetUsersQuery, PaginatedUserDto>
{
    private readonly IUserRepository _userRepository;
    private readonly IMapper _mapper;

    public GetUsersQueryHandler(IUserRepository userRepository, IMapper mapper)
    {
        _userRepository = userRepository;
        _mapper = mapper;
    }

    public async Task<PaginatedUserDto> Handle(GetUsersQuery request, CancellationToken cancellationToken)
    {
        var allUsers = await _userRepository.ListAsync(cancellationToken);
        var filtered = allUsers.AsEnumerable();

        if (!string.IsNullOrWhiteSpace(request.Role))
            filtered = filtered.Where(u => u.Role == request.Role.ToUpperInvariant());

        if (!string.IsNullOrWhiteSpace(request.Reputation))
        {
            filtered = request.Reputation.ToLower() switch
            {
                "low" => filtered.Where(u => u.ReputationScore < 30),
                "medium" => filtered.Where(u => u.ReputationScore is >= 30 and < 70),
                "high" => filtered.Where(u => u.ReputationScore >= 70),
                _ => filtered
            };
        }

        var list = filtered.OrderByDescending(u => u.ReputationScore).ToList();
        var total = list.Count;

        var paged = list
            .Skip((request.Page - 1) * request.Limit)
            .Take(request.Limit)
            .ToList();

        var data = _mapper.Map<IReadOnlyList<UserDto>>(paged);
        return new PaginatedUserDto(data, total, request.Page, request.Limit);
    }
}
