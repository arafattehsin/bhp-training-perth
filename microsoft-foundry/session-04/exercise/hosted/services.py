"""Foundry model, user memory, Toolbox and Azure Speech adapters."""

import base64
import json
import os
from pathlib import Path
from xml.sax.saxutils import escape

import httpx
from mcp import ClientSession
from mcp.client.streamable_http import streamable_http_client

MEMORY_API = "2025-11-15-preview"
INSTRUCTIONS = Path(__file__).with_name("instructions.txt").read_text(encoding="utf-8")


class Services:
    def __init__(self, client, identity, call_id):
        self.http = client
        self.identity = identity
        self.project = os.environ["FOUNDRY_PROJECT_ENDPOINT"].rstrip("/")
        self.call_id = call_id

    async def headers(self, audience="https://ai.azure.com"):
        token = await self.identity.get_token(audience + "/.default")
        return {
            "Authorization": "Bearer " + token.token,
            "x-agent-foundry-call-id": self.call_id,
        }

    async def intent(self, text):
        account = self.project.split("/api/projects/")[0]
        response = await self.http.post(
            account + "/openai/v1/chat/completions",
            headers=await self.headers("https://cognitiveservices.azure.com"),
            json={
                "model": "chat",
                "messages": [
                    {"role": "system", "content": INSTRUCTIONS},
                    {"role": "user", "content": text},
                ],
                "response_format": {
                    "type": "json_schema",
                    "json_schema": {
                        "name": "collection_request",
                        "strict": True,
                        "schema": {
                            "type": "object",
                            "additionalProperties": False,
                            "properties": {
                                "intent": {
                                    "type": "string",
                                    "enum": [
                                        "remember",
                                        "forget",
                                        "move",
                                        "lookup",
                                        "preference",
                                        "help",
                                    ],
                                },
                                "order_id": {"type": "string"},
                                "desk": {
                                    "type": "string",
                                    "enum": [
                                        "East Desk",
                                        "West Desk",
                                        "usual",
                                        "other",
                                        "",
                                    ],
                                },
                            },
                            "required": ["intent", "order_id", "desk"],
                        },
                    },
                },
            },
        )
        return json.loads(
            response.raise_for_status().json()["choices"][0]["message"]["content"]
        )

    async def memory(self, scope, operation="read", desk=None):
        base = self.project + "/memory_stores/collection_preferences/items"
        params = {"api-version": MEMORY_API}
        headers = await self.headers()
        response = await self.http.post(
            base + ":list", params=params, headers=headers, json={"scope": scope}
        )
        listing = response.raise_for_status().json()
        items = listing.get("data")
        if not isinstance(items, list):
            raise TypeError("The memory store returned an unreadable item list.")
        # This dedicated store holds a single explicit collection preference per learner.
        if operation == "forget":
            for item in items:
                (
                    await self.http.delete(
                        base + "/" + item["memory_id"], params=params, headers=headers
                    )
                ).raise_for_status()
            return None
        if operation == "save":
            content = f"Preferred collection desk: {desk}"
            if items:
                r = await self.http.post(
                    base + "/" + items[0]["memory_id"],
                    params=params,
                    headers=headers,
                    json={"content": content},
                )
            else:
                r = await self.http.post(
                    base,
                    params=params,
                    headers=headers,
                    json={"scope": scope, "kind": "user_profile", "content": content},
                )
            r.raise_for_status()
            for duplicate in items[1:]:
                (
                    await self.http.delete(
                        base + "/" + duplicate["memory_id"],
                        params=params,
                        headers=headers,
                    )
                ).raise_for_status()
            return desk
        if not items:
            return None
        value = items[0]["content"].removeprefix("Preferred collection desk: ")
        if value not in ("East Desk", "West Desk"):
            raise ValueError(
                "The saved preference is unreadable. Ask to forget it and save it again."
            )
        return value

    async def tool(self, name, args, *, approved=False):
        async with (
            httpx.AsyncClient(headers=await self.headers(), timeout=55) as transport,
            streamable_http_client(
                os.environ["TOOLBOX_ENDPOINT"], http_client=transport
            ) as (read, write, _),
            ClientSession(read, write) as session,
        ):
            await session.initialize()
            tools = (await session.list_tools()).tools
            matches = [t for t in tools if t.name.split("___")[-1] == name]
            if len(matches) != 1:
                raise ValueError(f"The connected Toolbox must expose one {name} tool.")
            tool = matches[0]
            rule = (
                (tool.meta or {}).get("tool_configuration", {}).get("require_approval")
            )
            expected = "always" if name == "change_collection_desk" else "never"
            if rule != expected or (rule == "always" and not approved):
                raise ValueError(
                    f"Check the approval setting for {name} in the Toolbox."
                )
            result = await session.call_tool(tool.name, args)
            if result.isError:
                raise ValueError(
                    "The order service declined the call. Refresh the order before trying again."
                )
            data = result.structuredContent
            if not data:
                text = next(
                    (part.text for part in result.content if part.type == "text"),
                    None,
                )
                if not text:
                    raise ValueError("The order service returned no record.")
                data = json.loads(text)
            if "order_id" not in data and isinstance(data.get("result"), dict):
                data = data["result"]
            return data, {"name": tool.name, "arguments": args, "result": data}

    async def speech(self, *, recording=None, answer=None):
        region = os.environ["SPEECH_REGION"]
        token = await self.identity.get_token(
            "https://cognitiveservices.azure.com/.default"
        )
        auth = {
            "Authorization": f"Bearer aad#{os.environ['SPEECH_RESOURCE_ID']}#{token.token}"
        }
        if recording is not None:
            url = f"https://{region}.stt.speech.microsoft.com/speech/recognition/conversation/cognitiveservices/v1"
            response = await self.http.post(
                url,
                params={"language": "en-AU"},
                headers={
                    **auth,
                    "Content-Type": "audio/wav; codecs=audio/pcm; samplerate=16000",
                },
                content=recording,
            )
            data = response.raise_for_status().json()
            if not data.get("DisplayText"):
                raise ValueError(
                    "No speech was recognised. Try again or type your question."
                )
            return data["DisplayText"]
        xml = f'<speak version="1.0" xml:lang="en-AU"><voice name="en-AU-NatashaNeural">{escape(answer)}</voice></speak>'
        response = await self.http.post(
            f"https://{region}.tts.speech.microsoft.com/cognitiveservices/v1",
            headers={
                **auth,
                "Content-Type": "application/ssml+xml",
                "X-Microsoft-OutputFormat": "audio-16khz-32kbitrate-mono-mp3",
                "User-Agent": "CollectionExercise",
            },
            content=xml.encode(),
        )
        return base64.b64encode(response.raise_for_status().content).decode()
