using AutoMapper;
using AfetYonetim.Application.Common.DTOs;
using AfetYonetim.Domain.Entities;

namespace AfetYonetim.Application.Common.Mappings;

public class MappingProfile : Profile
{
    public MappingProfile()
    {
        CreateMap<User, UserDto>();

        CreateMap<Report, ReportDto>()
            .ForMember(d => d.ClusterInfo, opt => opt.MapFrom<ClusterInfoResolver>());

        CreateMap<Offer, OfferDto>()
            .ForMember(d => d.MatchedReports, opt => opt.MapFrom(o => GetMatchedCount(o.MatchedReportIds)));

        CreateMap<NlpCluster, ClusterInfoDto>()
            .ForMember(d => d.ClusterId, opt => opt.MapFrom(c => c.Id))
            .ForMember(d => d.ClusterName, opt => opt.MapFrom(c => c.ClusterName ?? ""));
    }

    private static int GetMatchedCount(string? matchedReportIds)
    {
        if (string.IsNullOrEmpty(matchedReportIds)) return 0;
        try
        {
            var ids = System.Text.Json.JsonSerializer.Deserialize<List<Guid>>(matchedReportIds);
            return ids?.Count ?? 0;
        }
        catch
        {
            return 0;
        }
    }
}

public class ClusterInfoResolver : IValueResolver<Report, ReportDto, ClusterInfoDto?>
{
    public ClusterInfoDto? Resolve(Report source, ReportDto destination, ClusterInfoDto? destMember, ResolutionContext context)
    {
        if (source.NlpCluster == null) return null;
        return new ClusterInfoDto(source.NlpCluster.Id, source.NlpCluster.ClusterName ?? "", source.NlpCluster.ReportCount);
    }
}
