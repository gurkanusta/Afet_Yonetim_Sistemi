using FluentValidation;

namespace AfetYonetim.Application.Reports.Commands.CreateReport;

public class CreateReportValidator : AbstractValidator<CreateReportCommand>
{
    public CreateReportValidator()
    {
        RuleFor(x => x.Category)
            .NotEmpty().WithMessage("Kategori zorunludur.")
            .Must(c => c is "Water" or "Food" or "Medical" or "Shelter" or "Other")
            .WithMessage("Geçersiz kategori. Water, Food, Medical, Shelter, Other olabilir.");

        RuleFor(x => x.UrgencyLevel)
            .NotEmpty().WithMessage("Aciliyet seviyesi zorunludur.")
            .Must(u => u is "Low" or "Medium" or "High")
            .WithMessage("Geçersiz aciliyet. Low, Medium, High olabilir.");

        RuleFor(x => x.Description)
            .NotEmpty().WithMessage("Açıklama zorunludur.")
            .MaximumLength(1000).WithMessage("Açıklama en fazla 1000 karakter olabilir.");

        RuleFor(x => x.Latitude)
            .InclusiveBetween(-90, 90).WithMessage("Enlem -90 ile 90 arasında olmalıdır.");

        RuleFor(x => x.Longitude)
            .InclusiveBetween(-180, 180).WithMessage("Boylam -180 ile 180 arasında olmalıdır.");
    }
}
