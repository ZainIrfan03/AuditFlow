"""The part of robots.txt that audits need (RFC 9309)."""

import re
from dataclasses import dataclass, field


@dataclass
class RobotsFile:
    groups: dict[str, list[tuple[bool, str]]] = field(default_factory=dict)
    sitemaps: list[str] = field(default_factory=list)

    def allows(self, path: str, agent: str = "*") -> bool:
        """The longest matching rule wins; Allow wins a tie."""
        rules = self.groups.get(agent.lower(), self.groups.get("*", []))
        matches = [(len(pattern), allowed) for allowed, pattern in rules if matches_pattern(pattern, path)]
        return max(matches)[1] if matches else True


def matches_pattern(pattern: str, path: str) -> bool:
    is_anchored = pattern.endswith("$")
    parts = re.sub(r"\*+", "*", pattern.removesuffix("$")).split("*")
    # Plain searches instead of a regular expression: a hostile file cannot make this slow.
    if not path.startswith(parts[0]):
        return False
    position = len(parts[0])
    for part in parts[1:-1]:
        found = path.find(part, position)
        if found < 0:
            return False
        position = found + len(part)
    if len(parts) == 1:
        return not is_anchored or position == len(path)
    if is_anchored:
        return path.endswith(parts[-1]) and len(path) - len(parts[-1]) >= position
    return path.find(parts[-1], position) >= 0


def parse_robots(body: bytes) -> RobotsFile:
    robots = RobotsFile()
    agents: list[str] = []
    has_rules = False
    for line in body[: 512 * 1024].decode("utf-8-sig", errors="replace").splitlines():
        name, separator, value = line.split("#")[0].partition(":")
        if not separator:
            continue
        name, value = name.strip().lower(), value.strip()
        if name == "sitemap" and value:
            robots.sitemaps.append(value)
        elif name == "user-agent":
            if has_rules:
                agents, has_rules = [], False
            agents.append(value.lower())
            robots.groups.setdefault(value.lower(), [])
        elif name in ("allow", "disallow"):
            has_rules = True
            for agent in agents if value else []:
                robots.groups[agent].append((name == "allow", value))
    return robots
