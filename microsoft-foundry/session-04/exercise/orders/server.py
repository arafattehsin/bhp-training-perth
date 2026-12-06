"""Authenticated, stateless MCP transport over the persistent collection register."""

from contextlib import asynccontextmanager

import register
from mcp.server.fastmcp import Context, FastMCP
from mcp.server.transport_security import TransportSecuritySettings
from starlette.applications import Starlette
from starlette.middleware import Middleware
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.responses import PlainTextResponse
from starlette.routing import Mount

# The public App Service terminates TLS. Each project connection authenticates here.
mcp = FastMCP(
    "Collection service",
    stateless_http=True,
    json_response=True,
    transport_security=TransportSecuritySettings(enable_dns_rebinding_protection=False),
)


@mcp.tool()
def lookup_order(order_id: str, ctx: Context) -> dict:
    """Read an order's readiness, current collection desk and number of changes."""
    return register.lookup(ctx.request_context.request.state.customer, order_id)


@mcp.tool()
def change_collection_desk(
    order_id: str, desk: str, revision: str, request_id: str, ctx: Context
) -> dict:
    """Move an order to the approved desk, once, against the reviewed revision."""
    return register.change(
        ctx.request_context.request.state.customer, order_id, desk, revision, request_id
    )


mcp_app = mcp.streamable_http_app()


@asynccontextmanager
async def lifespan(app):
    async with mcp.session_manager.run():
        yield


async def authenticate(request, call_next):
    label = register.customer(request.headers.get("x-collection-key", ""))
    if not label:
        return PlainTextResponse(
            "A class project connection is required.", status_code=401
        )
    request.state.customer = label
    return await call_next(request)


app = Starlette(
    routes=[Mount("/", app=mcp_app)],
    lifespan=lifespan,
    middleware=[Middleware(BaseHTTPMiddleware, dispatch=authenticate)],
)
