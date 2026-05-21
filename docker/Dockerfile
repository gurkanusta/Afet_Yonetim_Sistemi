FROM mcr.microsoft.com/dotnet/sdk:9.0 AS build
WORKDIR /src
COPY Directory.Build.props ./
COPY src/AfetYonetim.Domain/AfetYonetim.Domain.csproj ./src/AfetYonetim.Domain/
COPY src/AfetYonetim.Application/AfetYonetim.Application.csproj ./src/AfetYonetim.Application/
COPY src/AfetYonetim.Infrastructure/AfetYonetim.Infrastructure.csproj ./src/AfetYonetim.Infrastructure/
COPY src/AfetYonetim.API/AfetYonetim.API.csproj ./src/AfetYonetim.API/
RUN dotnet restore ./src/AfetYonetim.API/AfetYonetim.API.csproj
COPY . .
RUN dotnet publish ./src/AfetYonetim.API/AfetYonetim.API.csproj -c Release -o /app --no-restore

FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS runtime
WORKDIR /app
COPY --from=build /app ./
EXPOSE 8080
ENV ASPNETCORE_URLS=http://+:8080
ENV ASPNETCORE_ENVIRONMENT=Production
ENTRYPOINT ["dotnet", "AfetYonetim.API.dll"]
