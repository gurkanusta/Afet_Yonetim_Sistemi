using FluentValidation;

namespace AfetYonetim.Application.Offers.Commands.CreateOffer;

public class CreateOfferValidator : AbstractValidator<CreateOfferCommand>
{
    public CreateOfferValidator()
    {
        RuleFor(x => x.OfferType)
            .NotEmpty().WithMessage("Yardım türü zorunludur.")
            .MaximumLength(100).WithMessage("Yardım türü en fazla 100 karakter olabilir.");

        RuleFor(x => x.PeopleCount)
            .GreaterThan(0).WithMessage("Kişi sayısı 0'dan büyük olmalıdır.");

        RuleFor(x => x.Latitude)
            .InclusiveBetween(-90, 90).WithMessage("Enlem -90 ile 90 arasında olmalıdır.");

        RuleFor(x => x.Longitude)
            .InclusiveBetween(-180, 180).WithMessage("Boylam -180 ile 180 arasında olmalıdır.");
    }
}
