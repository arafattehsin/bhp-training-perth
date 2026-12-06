using System.ClientModel;
using System.Text.Json;
using Azure.Identity;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddHttpClient();
builder.Services.AddSingleton<DeliveryModels>();
builder.WebHost.ConfigureKestrel(server => server.Limits.MaxRequestBodySize = 16 * 1024);
var app = builder.Build();
var live = Uri.TryCreate(app.Configuration["FOUNDRY_PROJECT_ENDPOINT"], UriKind.Absolute, out var endpoint)
    && endpoint.Scheme == Uri.UriSchemeHttps;
var recordings = Path.Combine(app.Environment.ContentRootPath, "..", "rehearsal", "recorded-runs.json");
app.UseDefaultFiles();
app.UseStaticFiles();
app.MapGet("/api/exercise", () => new {
    live, question = Delivery.Question, instruction = Delivery.Instruction, addition = Delivery.Addition,
    routerDeployment = live ? app.Configuration["FOUNDRY_ROUTER_DEPLOYMENT"] ?? "auto" : null,
    statuses = Delivery.Criteria.Keys, emails = Delivery.Emails
});
app.MapGet("/api/recordings", () => File.Exists(recordings)
    ? Results.File(Path.GetFullPath(recordings), "application/json")
    : Results.Ok(new { runs = Array.Empty<object>() }));

app.MapPost("/api/review/{id}/{path}", async (string id, string path, ReviewRequest input, HttpContext context) => {
    var email = Delivery.Emails.FirstOrDefault(item => item.Id == id);
    if (email is null || path is not ("fixed" or "router" or "decision")) return Results.NotFound();
    if (path != "decision" && (string.IsNullOrWhiteSpace(input.Instruction) || input.Instruction.Length > 2000))
        return Results.BadRequest(new { error = "Enter a chat instruction of up to 2,000 characters." });
    if (!live) return Results.Json(new { error = "This station is in practice mode." }, statusCode: 503);
    using var timeout = CancellationTokenSource.CreateLinkedTokenSource(context.RequestAborted);
    timeout.CancelAfter(TimeSpan.FromSeconds(75));
    try
    {
        var models = context.RequestServices.GetRequiredService<DeliveryModels>();
        return Results.Ok(await models.AskAsync(email, path, input.Instruction, timeout.Token));
    }
    catch (Exception ex) when (!context.RequestAborted.IsCancellationRequested)
    {
        var status = ex switch {
            ClientResultException e => e.Status,
            HttpRequestException { StatusCode: { } code } => (int)code,
            _ => 0
        };
        var (codeToReturn, message) = (status, ex) switch {
            (403, _) when path == "router" && ex.Message.Contains("quota is still being initialized", StringComparison.OrdinalIgnoreCase)
                => (503, "Azure is preparing Model Router Auto for this subscription. Continue with the other models, then retry Auto in a few minutes."),
            (401 or 403, _) or (_, AuthenticationFailedException) => (503, "Foundry denied access. Ask your trainer to check this station’s sign-in and role."),
            (404, _) => (503, "Foundry could not find this model deployment. Ask your trainer to check its name."),
            (429, _) => (429, "Foundry limited this request. Allow a moment and ask your trainer to check quota or budget."),
            (_, OperationCanceledException) => (504, "Foundry took too long to answer."),
            (_, InvalidDataException or JsonException or KeyNotFoundException or InvalidOperationException) => (502, "Foundry returned an incomplete or invalid answer."),
            _ => (502, "The model call failed. Your trainer can check the server terminal.")
        };
        app.Logger.LogWarning("Delivery review failed for {Email}/{Path}: {ErrorType}, provider status {Status}", id, path, ex.GetType().Name, status);
        return Results.Json(new { error = message }, statusCode: codeToReturn);
    }
});
app.Run();
