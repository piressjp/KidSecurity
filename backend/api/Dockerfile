
# Dockerfile para backend .NET 9 API (Render/SQL Server)
FROM mcr.microsoft.com/dotnet/sdk:9.0
WORKDIR /app
COPY . .
RUN dotnet restore ./api.csproj
RUN dotnet publish ./api.csproj -c Release -o out
EXPOSE 80
ENV ASPNETCORE_ENVIRONMENT=Production
# O banco SQL Server deve estar acessível externamente (Azure, etc). Não é criado localmente.
ENTRYPOINT ["dotnet", "/app/out/api.dll"]
