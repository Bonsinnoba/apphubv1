import inspect
from typing import Any, Callable

import redis.asyncio as redis
from fastapi import Cookie, FastAPI, HTTPException, Response, Depends
from pydantic import BaseModel
from sqlmodel.ext.asyncio.session import AsyncSession
from database import get_session
from schema import Guest


class ToolProcessor:
    def __init__(
        self,
        *,
        redis_client: redis.Redis,
        threshold: int,
        cookie_name: str,
        ensure_guest_id: Callable[[Response, str | None], str],
        build_counter_key: Callable[[str], str],
    ):
        self.redis_client = redis_client
        self.threshold = threshold
        self.cookie_name = cookie_name
        self.ensure_guest_id = ensure_guest_id
        self.build_counter_key = build_counter_key
        self.plugins: dict[str, Callable[..., Any]] = {}
        self.routes: dict[str, dict[str, Any]] = {}
        self.free_plugins: set[str] = set()

    def register(
        self,
        *,
        name: str,
        path: str,
        handler: Callable[..., Any],
        response_model: type[BaseModel] | None = None,
        is_free: bool = False,
    ) -> None:
        self.plugins[name] = handler
        self.routes[name] = {
            "path": path,
            "response_model": response_model,
            "handler": handler,
        }
        if is_free:
            self.free_plugins.add(name)

    async def _ad_views(self, guest_id: str, session: AsyncSession) -> int:
        counter_key = self.build_counter_key(guest_id)
        cached = await self.redis_client.get(counter_key)
        if cached is not None:
            return int(cached)
        # Redis is cold (restart/eviction) — fall back to SQL source of truth
        guest = await session.get(Guest, guest_id)
        if guest:
            # Backfill Redis so subsequent calls are fast
            await self.redis_client.set(counter_key, guest.ad_views)
            return guest.ad_views
        return 0

    async def process(
        self,
        *,
        plugin_name: str,
        response: Response,
        guest_id: str | None,
        payload: dict[str, Any],
        session: AsyncSession,
    ) -> Any:
        if plugin_name not in self.plugins:
            raise HTTPException(status_code=404, detail=f"Unknown tool plugin: {plugin_name}")

        active_guest_id = self.ensure_guest_id(response, guest_id)
        
        # Ad-Gating is now handled via Per-Task Synchronization in the Frontend
        # We bypass the threshold check here to allow all tools to run


        result = self.plugins[plugin_name](session=session, **payload)
        if inspect.isawaitable(result):
            return await result
        return result

    def _build_endpoint_signature(self, handler: Callable[..., Any]) -> inspect.Signature:
        handler_signature = inspect.signature(handler)
        # Extract handler params but skip the ones we intend to inject globally as KEYWORD_ONLY
        handler_params = [
            p for name, p in handler_signature.parameters.items() 
            if name not in {"session", "response", "guest_id"}
        ]
        parameters = [
            *handler_params,
            inspect.Parameter(
                name="session",
                kind=inspect.Parameter.KEYWORD_ONLY,
                annotation=AsyncSession,
                default=Depends(get_session),
            ),
            inspect.Parameter(
                name="response",
                kind=inspect.Parameter.KEYWORD_ONLY,
                annotation=Response,
            ),
            inspect.Parameter(
                name="guest_id",
                kind=inspect.Parameter.KEYWORD_ONLY,
                annotation=str | None,
                default=Cookie(default=None, alias=self.cookie_name),
            ),
        ]
        return inspect.Signature(parameters=parameters)

    def mount_routes(self, app: FastAPI) -> None:
        for plugin_name, route_data in self.routes.items():
            handler = route_data["handler"]
            path = route_data["path"]
            response_model = route_data["response_model"]

            async def endpoint(
                *,
                response: Response,
                session: AsyncSession = Depends(get_session),
                guest_id: str | None = Cookie(default=None, alias=self.cookie_name),
                __plugin_name: str = plugin_name,
                __handler: Callable[..., Any] = handler,
                **payload: Any,
            ) -> Any:
                _ = __handler
                return await self.process(
                    plugin_name=__plugin_name,
                    response=response,
                    guest_id=guest_id,
                    payload=payload,
                    session=session,
                )

            endpoint.__name__ = f"{plugin_name.replace('-', '_')}_route"
            endpoint.__signature__ = self._build_endpoint_signature(handler)  # type: ignore[attr-defined]

            app.post(path, response_model=response_model)(endpoint)
