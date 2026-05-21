using MediatR;
using AutoMapper;
using AfetYonetim.Application.Common.DTOs;
using AfetYonetim.Domain.Interfaces;
using AfetYonetim.Domain.Entities;

namespace AfetYonetim.Application.Reports.Queries.GetReports;

public record GetReportsQuery(string? Category, string? Urgency, string? Status, int Page = 1, int Limit = 50) : IRequest<ReportListDto>;

public class GetReportsQueryHandler : IRequestHandler<GetReportsQuery, ReportListDto>
{
    private readonly IReportRepository _reportRepository;
    private readonly IMapper _mapper;

    public GetReportsQueryHandler(IReportRepository reportRepository, IMapper mapper)
    {
        _reportRepository = reportRepository;
        _mapper = mapper;
    }

    public async Task<ReportListDto> Handle(GetReportsQuery request, CancellationToken cancellationToken)
    {
        var allReports = await _reportRepository.ListAsync(cancellationToken);

        var filtered = allReports.AsEnumerable();

        if (!string.IsNullOrWhiteSpace(request.Category))
            filtered = filtered.Where(r => r.Category == request.Category);

        if (!string.IsNullOrWhiteSpace(request.Urgency))
            filtered = filtered.Where(r => r.UrgencyLevel == request.Urgency);

        if (!string.IsNullOrWhiteSpace(request.Status))
            filtered = filtered.Where(r => r.Status == request.Status);

        var list = filtered.OrderByDescending(r => r.CreatedAt).ToList();
        var total = list.Count;

        var paged = list
            .Skip((request.Page - 1) * request.Limit)
            .Take(request.Limit)
            .ToList();

        var data = _mapper.Map<IReadOnlyList<ReportDto>>(paged);
        return new ReportListDto(data, total, request.Page, request.Limit);
    }
}
