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
    ("LS-01", "failed"): FindingText(
        "No public Google listing was found", "high", "Many customers look for local businesses on Google Maps. Without a listing, they do not see this one there.",
        "Create or claim the Google Business Profile, and use the same business name as on the website."),
    ("LS-01", "warning"): FindingText(
        "The Google listing was not looked up", "low", "The lookup needs the location of the business.",
        "Add the location to the lead and run the audit again."),
    ("LS-02", "failed"): FindingText(
        "Business details do not match the Google listing", "high", "Customers and search engines may not know which name, phone number, or address is right.",
        "Show the same name, phone number, and address on the website and in the listing."),
    ("LS-02", "warning"): FindingText(
        "One business detail does not match the Google listing", "medium", "A detail in the listing was not found on the website, so customers cannot confirm it.",
        "Show this detail on the website exactly as it is in the listing."),
    ("LS-03", "warning"): FindingText(
        "The Google listing has no main category", "medium", "The category tells Google which searches the business fits.",
        "Choose the main category that describes the business best."),
    ("LS-04", "failed"): FindingText(
        "The Google rating is low", "high", "Many customers compare ratings before they choose a business.",
        "Answer recent reviews, fix repeated complaints, and ask satisfied customers for a review."),
    ("LS-04", "warning"): FindingText(
        "The Google rating can improve", "medium", "A rating below 4.0 can make customers choose another business.",
        "Answer recent reviews and ask satisfied customers for a review."),
    ("LS-05", "failed"): FindingText(
        "The Google listing has very few reviews", "medium", "With few reviews, customers cannot judge the business well.",
        "Ask customers for a review after each visit or order."),
    ("LS-05", "warning"): FindingText(
        "The Google listing has few reviews", "low", "More reviews give new customers more confidence.",
        "Keep asking customers for a review. Aim for at least 20."),
    ("LS-06", "failed"): FindingText(
        "The website has no local business markup", "medium", "LocalBusiness structured data gives search engines the address and phone number in a form they can read.",
        "Add JSON-LD structured data of type LocalBusiness with the address and telephone number."),
    ("LS-06", "warning"): FindingText(
        "The local business markup is incomplete", "low", "Search engines need the address and the telephone number to connect the website with the business.",
        "Add the missing details to the LocalBusiness structured data."),
    ("WO-01", "failed"): FindingText(
        "The page is slow on phones", "high", "In Google’s mobile test the page got a low speed score. Visitors may leave before it opens.",
        "Make images smaller and remove scripts that the page does not need."),
    ("WO-01", "warning"): FindingText(
        "The page can be faster on phones", "medium", "Google’s mobile test found delays that visitors can notice.",
        "Make images smaller and load scripts later."),
    ("WO-02", "failed"): FindingText(
        "Real visitors have a poor experience", "high", "Google measures how fast the page opens, answers, and stays still for real Chrome users. At least one of these is poor.",
        "Improve the measurement that is marked as poor first."),
    ("WO-02", "warning"): FindingText(
        "Real visitors have a mixed experience", "medium", "Google’s data from real Chrome users shows that at least one measurement needs improvement.",
        "Improve the measurement that needs it first."),
    ("WO-03", "failed"): FindingText(
        "The page is not set up for phones", "high", "Phones show the page as a small desktop page, so visitors have to zoom in.",
        "Add a viewport setting with width=device-width and check the layout on a phone."),
    ("WO-04", "failed"): FindingText(
        "The website is not secure", "high", "Browsers warn visitors when a page does not use HTTPS.",
        "Install a security certificate and send all visitors to HTTPS."),
    ("WO-04", "warning"): FindingText(
        "The insecure address still opens", "medium", "Visitors who use the HTTP address stay on a connection that others can read.",
        "Redirect every HTTP address to HTTPS."),
    ("WO-05", "failed"): FindingText(
        "The page is very heavy", "medium", "A large download is slow and expensive on a mobile connection.",
        "Compress images and videos, and load them only when they are needed. Aim for less than 3 MB."),
    ("WO-05", "warning"): FindingText(
        "The page is heavy", "low", "A smaller page opens faster on a mobile connection.",
        "Compress the largest images. Aim for less than 3 MB."),
    ("WO-06", "failed"): FindingText(
        "Visitors have no working way to get in touch", "high", "No working phone link, email link, contact form, or contact page was found on the page.",
        "Add a phone link and a link to a contact form that visitors can see on a phone."),
    ("WO-07", "warning"): FindingText(
        "No reviews or testimonials were found", "low", "Words from real customers help new visitors trust the business.",
        "Show a few real customer reviews on the page."),
    ("WO-08", "failed"): FindingText(
        "Visitors cannot book or ask for a quote", "high", "No working booking, appointment, or quote option was found on the page.",
        "Add a clear button that leads to booking or to a quote request."),
    ("WO-09", "failed"): FindingText(
        "Visitors cannot start a purchase", "high", "No working cart, checkout, or buy option was found on the page.",
        "Add a clear buy button or a link to the cart."),
}
