"""Plain-language text for each problem. Observed values come from the saved evidence."""

from dataclasses import dataclass
from typing import Literal

from app.audits.checks import CheckState


@dataclass(frozen=True)
class FindingText:
    title: str
    severity: Literal["high", "medium", "low"]
    explanation: str
    recommendation: str


FINDINGS: dict[tuple[str, CheckState], FindingText] = {
    ("TS-01", "failed"): FindingText(
        "The page has no title", "high", "Search engines show the title as the main line of a result. Without one, they have to guess.",
        "Add a title of 30 to 60 characters with the business name and main service."),
    ("TS-01", "warning"): FindingText(
        "The page title has an unusual length", "low", "Very short titles say little, and long titles are cut off in search results.",
        "Use a title of 30 to 60 characters."),
    ("TS-02", "failed"): FindingText(
        "The page has no meta description", "medium", "Search engines often show this text below the title. Without it, they pick text from the page.",
        "Add a description of 70 to 160 characters that says what the business offers."),
    ("TS-02", "warning"): FindingText(
        "The meta description has an unusual length", "low", "A short description gives little reason to visit, and a long one is cut off.",
        "Use a description of 70 to 160 characters."),
    ("TS-03", "failed"): FindingText(
        "The page has no main heading", "medium", "The main heading (H1) tells visitors and search engines what the page is about.",
        "Add one H1 heading that names the main service or topic."),
    ("TS-03", "warning"): FindingText(
        "The page has more than one main heading", "low", "Several H1 headings make the main topic less clear.",
        "Keep one H1 heading and change the others to H2."),
    ("TS-04", "warning"): FindingText(
        "Heading levels are skipped", "low", "People who use screen readers move through a page by its headings. A skipped level is confusing.",
        "Use the heading levels in order: H1, then H2, then H3."),
    ("TS-05", "failed"): FindingText(
        "The page does not open correctly", "high", "Visitors and search engines receive an error instead of the page.",
        "Fix the error or the redirects so that the address opens the page."),
    ("TS-05", "warning"): FindingText(
        "The page is reached through several redirects", "medium", "Each redirect makes the page slower to open.",
        "Redirect the address straight to the final page."),
    ("TS-06", "failed"): FindingText(
        "The canonical URL is wrong", "high", "The canonical URL tells search engines which address to show. This one redirects, returns an error, or belongs to another website.",
        "Set the canonical URL to the final address of this page."),
    ("TS-06", "warning"): FindingText(
        "The page has no clear canonical URL", "medium", "When one page has several addresses, search engines may not know which one to show.",
        "Add one canonical URL with the preferred address of the page."),
    ("TS-07", "failed"): FindingText(
        "Search engines are blocked from the page", "high", "The robots.txt file tells all search engines not to open this page.",
        "Remove the rule that blocks this page from robots.txt."),
    ("TS-07", "warning"): FindingText(
        "The website has no robots.txt file", "low", "This file tells search engines which pages they may open and where the sitemap is.",
        "Add a robots.txt file that allows public pages and lists the sitemap."),
    ("TS-08", "failed"): FindingText(
        "The sitemap has an error", "medium", "Search engines cannot use this sitemap to find the pages of the website.",
        "Create the sitemap again and check that it is valid XML."),
    ("TS-08", "warning"): FindingText(
        "No sitemap was found", "low", "A sitemap helps search engines find every page.",
        "Create a sitemap and list its address in robots.txt."),
    ("TS-09", "warning"): FindingText(
        "Business details are not marked up for search engines", "medium",
        "Structured data gives search engines the business name, address, and contact details in a form they can read.",
        "Add JSON-LD structured data of type Organization or LocalBusiness."),
    ("TS-10", "failed"): FindingText(
        "Some internal links are broken", "high", "Visitors who follow these links reach an error page.",
        "Correct or remove the broken links."),
    ("TS-10", "warning"): FindingText(
        "The page has few internal links", "low", "Links to other pages help visitors and search engines find the rest of the website.",
        "Link to at least three important pages, such as services and contact."),
}
