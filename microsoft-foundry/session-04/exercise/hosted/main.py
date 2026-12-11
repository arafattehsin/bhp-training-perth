import base64
import hashlib
import logging
from pathlib import Path

import httpx
import uvicorn
from assistant import Conversation, respond
from azure.identity.aio import DefaultAzureCredential
from fastapi import FastAPI, HTTPException, Request
from services import Services

app = FastAPI()


@app.get("/readiness")
def ready():
    return {"ready": True}


@app.post("/invocations")
async def invoke(body: dict, request: Request):
    user = request.headers.get("x-agent-user-id")
    call_id = request.headers.get("x-agent-foundry-call-id")
    if not user or not call_id:
        raise HTTPException(403, "Foundry caller context is required.")
    scope = hashlib.sha256(("collection:" + user).encode()).hexdigest()
    state = Conversation(Path.home() / "collection-session.sqlite", scope)
    async with (
        DefaultAzureCredential() as identity,
        httpx.AsyncClient(timeout=65) as client,
    ):
        service = Services(client, identity, call_id)
        try:
            voice = body.get("recording")
            if voice is not None:
                if (
                    body.get("action") != "message"
                    or not isinstance(voice, str)
                    or len(voice) > 1_400_000
                ):
                    raise ValueError("Use Talk to record a short question.")
                body["text"] = await service.speech(
                    recording=base64.b64decode(voice, validate=True)
                )
            if body.get("action") == "message" and not (
                0 < len(body.get("text", "").strip()) <= 2000
            ):
                raise ValueError("Enter a question of up to 2,000 characters.")
            result = await respond(service, state, body)
            if voice is not None:
                result["transcript"] = body["text"]
                try:
                    result["audio"] = await service.speech(answer=result["answer"])
                except httpx.HTTPError:
                    result["audio_error"] = (
                        "Speech playback failed. Your answer is shown below."
                    )
            return result
        except (ValueError, KeyError) as exc:
            raise HTTPException(400, str(exc)) from exc
        except Exception as exc:
            logging.getLogger(__name__).exception("Collection service call failed")
            raise HTTPException(
                502,
                "A lab service could not complete the request. Check the hosted logs, project roles and connections.",
            ) from exc


if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8088)
