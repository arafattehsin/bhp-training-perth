using System.ClientModel;
using Azure.Identity;
using Microsoft.AspNetCore.Diagnostics;

internal static class ChatErrors
{
    public static async Task WriteAsync(HttpContext context)
    {
        var exception = context.Features.Get<IExceptionHandlerFeature>()?.Error;
        var (status, message) = exception switch
        {
            AuthenticationFailedException => (503, "Your lab sign-in is unavailable. Restart the exercise and sign in with your issued account."),
            ClientResultException { Status: 401 or 403 } => (503, "Foundry denied access. Check the lab sign-in and Foundry User role with your trainer."),
            ClientResultException { Status: 404 } => (503, "Foundry could not find the configured project or deployment. Check the project in Foundry Toolkit."),
            ClientResultException { Status: 429 } => (429, "Foundry limited this request. Check the lab quota and budget with your trainer before retrying."),
            OperationCanceledException => (504, "The stores assistant took too long to answer. Please retry."),
            IOException => (503, "The stores note is unavailable. Restore the file, save and retry."),
            _ => (502, "The stores assistant is temporarily unavailable. Please retry.")
        };
        context.Response.StatusCode = status;
        await context.Response.WriteAsJsonAsync(new { error = message });
    }
}
