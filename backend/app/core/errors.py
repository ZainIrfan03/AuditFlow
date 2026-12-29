from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from redis.exceptions import ConnectionError as RedisConnectionError
from redis.exceptions import TimeoutError as RedisTimeoutError
from sqlalchemy.exc import OperationalError


def describe(message: str) -> str:
    if message.startswith("value is not a valid email address"):
        return "Enter a valid email address."
    return message.removeprefix("Value error, ")


def register_error_handlers(app: FastAPI) -> None:
    @app.exception_handler(RequestValidationError)
    def report_invalid_fields(_: Request, error: RequestValidationError) -> JSONResponse:
        # FastAPI's default response repeats the submitted values, which could include a password.
        fields = [
            {"field": ".".join(str(part) for part in item["loc"][1:]), "message": describe(item["msg"])}
            for item in error.errors()
        ]
        return JSONResponse({"detail": "Check the highlighted fields.", "fields": fields}, status_code=422)

    @app.exception_handler(RedisConnectionError)
    @app.exception_handler(RedisTimeoutError)
    @app.exception_handler(OperationalError)
    def report_unavailable_service(_: Request, __: Exception) -> JSONResponse:
        return JSONResponse({"detail": "The service is temporarily unavailable. Try again."}, status_code=503)
