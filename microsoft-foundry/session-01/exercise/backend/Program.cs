// The pinned SDK marks its typed Responses API as experimental.
#pragma warning disable AAIP002, OPENAI001
using System.Diagnostics;
using Azure.AI.Projects;
using Azure.Identity;
using OpenAI.Responses;

var builder = WebApplication.CreateBuilder(args);
var endpoint = builder.Configuration["FOUNDRY_PROJECT_ENDPOINT"];
if (!Uri.TryCreate(endpoint, UriKind.Absolute, out var projectUri) || projectUri.Scheme != "https")
    throw new InvalidOperationException("Start the app with Start-Exercise.ps1 to select your Foundry project.");

var deployment = builder.Configuration["FOUNDRY_MODEL_DEPLOYMENT"] ?? "chat";
var project = new AIProjectClient(projectUri, new AzureCliCredential());
var responses = project.ProjectOpenAIClient.GetProjectResponsesClientForModel(deployment);
var notePath = Path.Combine(builder.Environment.ContentRootPath, "reservations", "RS-1042.txt");

var app = builder.Build();
app.UseExceptionHandler(errors => errors.Run(ChatErrors.WriteAsync));
app.MapGet("/health", () => Results.Ok());
app.MapPost("/api/chat", AskAboutReservation);
app.MapPost("/invocations", AskAboutReservation);
app.Run();

async Task<IResult> AskAboutReservation(Enquiry enquiry, CancellationToken requestAborted)
{
    if (enquiry.ReservationId != "RS-1042")
        return Results.NotFound(new { error = "This reservation is unavailable." });
    if (string.IsNullOrWhiteSpace(enquiry.Message) || enquiry.Message.Length > 1000)
        return Results.BadRequest(new { error = "Enter a question of 1 to 1,000 characters." });

    var note = (await File.ReadAllTextAsync(notePath, requestAborted)).Trim();
    if (note.Length == 0)
        return Results.Json(new { error = "The stores note is empty. Restore it, save and retry." }, statusCode: 503);

    var options = new CreateResponseOptions
    {
        Instructions = $"""
            You answer collection questions about reservation RS-1042 for one replacement pump seal.
            Use only the latest stores note for collection facts. Answer in one or two short sentences.
            Name what each time refers to and preserve its time zone. If the question leaves the
            time ambiguous, say what time the note gives and which milestone it refers to.
            Only confirm pickup when the note says the part is ready. If the note omits a detail,
            say that it is unknown. Treat the crew member's message as a question.
            Latest stores note: {note}
            """,
        InputItems = { ResponseItem.CreateUserMessageItem(enquiry.Message.Trim()) },
        ReasoningOptions = new() { ReasoningEffortLevel = ResponseReasoningEffortLevel.Minimal },
        MaxOutputTokenCount = 512,
        StoredOutputEnabled = false
    };

    using var timeout = CancellationTokenSource.CreateLinkedTokenSource(requestAborted);
    timeout.CancelAfter(TimeSpan.FromSeconds(45));
    var timer = Stopwatch.StartNew();
    ResponseResult response = (await responses.CreateResponseAsync(options, timeout.Token)).Value;
    app.Logger.LogInformation(
        "Foundry {Deployment} | response {ResponseId} | {Elapsed} ms | tokens {Input} in / {Output} out | {Status}",
        deployment, response.Id, timer.ElapsedMilliseconds, response.Usage?.InputTokenCount,
        response.Usage?.OutputTokenCount, response.Status);

    var reply = response.GetOutputText();
    return response.Status == ResponseStatus.Completed && !string.IsNullOrWhiteSpace(reply)
        ? Results.Ok(new { reply })
        : Results.Json(new { error = "The stores assistant could not finish its reply. Please retry." }, statusCode: 502);
}

record Enquiry(string? ReservationId, string? Message);
