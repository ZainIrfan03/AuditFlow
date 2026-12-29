from redis import Redis


def allow_request(redis: Redis, name: str, limit: int, window_seconds: int) -> bool:
    """Allow a fixed number of requests in each time window."""
    key = f"requests:{name}"
    with redis.pipeline() as pipeline:
        pipeline.incr(key)
        pipeline.expire(key, window_seconds, nx=True)
        count, _ = pipeline.execute()
    return count <= limit
