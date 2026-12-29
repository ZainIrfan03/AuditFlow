"""Reads the facts that the on-page checks need from an HTML document."""

import json
import re
from collections.abc import Iterator
from dataclasses import dataclass
from typing import Any

from bs4 import BeautifulSoup, Tag

from app.audits.fetcher import FetchedPage, clean_link

CHALLENGE_TITLES = ("just a moment", "attention required! | cloudflare", "access denied", "are you a robot", "robot or human", "security check")
# Opening these links could change something on the website.
UNSAFE_LINK = re.compile(r"log-?_?out|sign-?_?out|delete|remove|unsubscribe|add-to-cart|add_to_cart", re.IGNORECASE)
MINIMUM_TEXT_LENGTH = 200

# Common schema.org Organization types.
ORGANIZATION_TYPES = frozenset("""
Organization Corporation NGO EducationalOrganization GovernmentOrganization MedicalOrganization NewsMediaOrganization OnlineBusiness OnlineStore
PerformingGroup SportsOrganization CollegeOrUniversity School Airline Consortium Cooperative LibrarySystem ResearchOrganization
""".split())
# LocalBusiness and its subtypes.
LOCAL_BUSINESS_TYPES = frozenset("""
LocalBusiness AnimalShelter ArchiveOrganization AutomotiveBusiness AutoBodyShop AutoDealer AutoPartsStore AutoRental AutoRepair AutoWash GasStation
MotorcycleDealer MotorcycleRepair ChildCare Dentist DryCleaningOrLaundry EmergencyService FireStation Hospital PoliceStation EmploymentAgency
EntertainmentBusiness AdultEntertainment AmusementPark ArtGallery Casino ComedyClub MovieTheater NightClub FinancialService AccountingService
AutomatedTeller BankOrCreditUnion InsuranceAgency FoodEstablishment Bakery BarOrPub Brewery CafeOrCoffeeShop Distillery FastFoodRestaurant
IceCreamShop Restaurant Winery GovernmentOffice PostOffice HealthAndBeautyBusiness BeautySalon DaySpa HairSalon HealthClub NailSalon TattooParlor
HomeAndConstructionBusiness Electrician GeneralContractor HVACBusiness HousePainter Locksmith MovingCompany Plumber RoofingContractor InternetCafe
LegalService Attorney Notary Library LodgingBusiness BedAndBreakfast Campground Hostel Hotel Motel Resort SkiResort VacationRental MedicalBusiness
CommunityHealth Dermatology DietNutrition Emergency Geriatric Gynecologic MedicalClinic Midwifery Nursing Obstetric Oncologic Optician Optometric
Otolaryngologic Pediatric Pharmacy Physician IndividualPhysician PhysiciansOffice Physiotherapy PlasticSurgery Podiatric PrimaryCare Psychiatric
PublicHealth VeterinaryCare CovidTestingFacility DiagnosticLab ProfessionalService RadioStation RealEstateAgent RecyclingCenter SelfStorage
ShoppingCenter SportsActivityLocation BowlingAlley ExerciseGym GolfCourse PublicSwimmingPool SportsClub StadiumOrArena TennisComplex Store BikeStore
BookStore ClothingStore ComputerStore ConvenienceStore DepartmentStore ElectronicsStore Florist FurnitureStore GardenStore GroceryStore HardwareStore
HobbyShop HomeGoodsStore JewelryStore LiquorStore MensClothingStore MobilePhoneStore MovieRentalStore MusicStore OfficeEquipmentStore OutletStore
PawnShop PetStore ShoeStore SportingGoodsStore TireShop ToyStore WholesaleStore TelevisionStation TouristInformationCenter TravelAgency
""".split())


def host_of(url: str) -> str:
    return url.split("/")[2].split(":")[0].removeprefix("www.")


def is_same_site(first_url: str, second_url: str) -> bool:
    first, second = host_of(first_url), host_of(second_url)
    return first == second or first.endswith(f".{second}") or second.endswith(f".{first}")


def collapse(value: Any) -> str:
    return " ".join(str(value or "").split())


@dataclass(frozen=True)
class LocalBusinessData:
    type: str
    has_address: bool
    has_telephone: bool


@dataclass(frozen=True)
class StructuredData:
    business_type: str | None
    local_business: LocalBusinessData | None
    has_invalid_block: bool


class HtmlPage:
    def __init__(self, page: FetchedPage) -> None:
        charset = re.search(r"charset=[\"']?([\w-]+)", page.headers.get("content-type", ""), re.IGNORECASE)
        self.url = page.url
        self._header_canonical = (page.links.get("canonical") or {}).get("url")
        self._soup = BeautifulSoup(page.body, "lxml", from_encoding=charset.group(1) if charset else None)
        base = self._soup.find("base", href=True)
        self._base_url = (clean_link(page.url, str(base["href"])) if base else None) or page.url

    @property
    def title(self) -> str:
        titles = (tag for tag in self._soup.find_all("title") if not tag.find_parent("svg"))
        return collapse(next((tag.get_text() for tag in titles), ""))

    @property
    def description(self) -> str:
        tags = self._soup.find_all("meta", attrs={"name": re.compile(r"^\s*description\s*$", re.IGNORECASE)})
        return next((text for tag in tags if (text := collapse(tag.get("content")))), "")

    @property
    def heading_levels(self) -> list[int]:
        """Levels in document order. A heading with no text and no described image is not a heading for readers."""
        headings = self._soup.find_all(re.compile(r"^h[1-6]$"))
        return [int(tag.name[1]) for tag in headings if collapse(tag.get_text()) or tag.find("img", alt=re.compile(r"\S"))]

    @property
    def canonicals(self) -> list[str]:
        """Raw canonical addresses, from the document or the HTTP header."""
        found = [str(tag["href"]).strip() for tag in self._soup.find_all("link", href=True) if "canonical" in _rel(tag)]
        if self._header_canonical:
            found.append(self._header_canonical)
        return list(dict.fromkeys(address for address in found if address))

    def resolve(self, link: str) -> str | None:
        return clean_link(self._base_url, link)

    @property
    def is_challenge(self) -> bool:
        return self.title.lower().startswith(CHALLENGE_TITLES) and self._text_length() < 1500

    @property
    def needs_browser(self) -> bool:
        """The server sent an almost empty page that JavaScript fills in later."""
        return not self.heading_levels and self._text_length() < MINIMUM_TEXT_LENGTH and self._soup.find("script", src=True) is not None

    @property
    def has_mobile_viewport(self) -> bool:
        tags = self._soup.find_all("meta", attrs={"name": re.compile(r"^\s*viewport\s*$", re.IGNORECASE)})
        return any(re.search(r"width\s*=\s*device-width", str(tag.get("content", "")), re.IGNORECASE) for tag in tags)

    @property
    def language(self) -> str:
        """The two-letter language that the page declares, or an empty string."""
        return collapse(self._soup.html.get("lang") if self._soup.html else "")[:2].lower()

    @property
    def contact_text(self) -> str:
        """Text where a name, address, or phone number can appear, including link targets and structured data."""
        targets = [str(tag["href"]) for tag in self._soup.find_all("a", href=re.compile(r"^\s*tel:", re.IGNORECASE))]
        data = [tag.get_text() for tag in self._soup.find_all("script", type=re.compile(r"^\s*application/ld\+json", re.IGNORECASE))]
        return " ".join([self.title, self._visible_text(), *targets, *data])

    @property
    def internal_links(self) -> list[str]:
        """Different pages of this website, in document order."""
        links: dict[str, None] = {}
        for tag in self._soup.find_all("a", href=True):
            url = self.resolve(str(tag["href"]))
            if url and url.rstrip("/") != self.url.rstrip("/") and host_of(url) == host_of(self.url):
                links[url] = None
        return list(links)

    @property
    def structured_data(self) -> StructuredData:
        has_invalid_block = False
        business_type = None
        local_businesses = []
        for tag in self._soup.find_all("script", type=re.compile(r"^\s*application/ld\+json", re.IGNORECASE)):
            try:
                for item in _objects(json.loads(tag.get_text(), strict=False)):
                    business_type = business_type or _business_type(item, ORGANIZATION_TYPES | LOCAL_BUSINESS_TYPES)
                    if local_type := _business_type(item, LOCAL_BUSINESS_TYPES):
                        local_businesses.append(LocalBusinessData(local_type, bool(item.get("address")), bool(collapse(item.get("telephone")))))
            except (ValueError, RecursionError):
                has_invalid_block = True
        most_complete = max(local_businesses, key=lambda item: item.has_address + item.has_telephone, default=None)
        return StructuredData(business_type, most_complete, has_invalid_block)

    def _text_length(self) -> int:
        return len(self._visible_text())

    def _visible_text(self) -> str:
        body = self._soup.body
        if not body:
            return ""
        hidden = ("script", "style", "noscript", "template")
        return collapse(" ".join(text for text in body.find_all(string=True) if text.parent.name not in hidden))


def _rel(tag: Tag) -> list[str]:
    value = tag.get("rel") or []
    return [part.lower() for part in (value.split() if isinstance(value, str) else value)]


def _objects(value: Any) -> Iterator[dict]:
    if isinstance(value, dict):
        yield value
        value = list(value.values())
    if isinstance(value, list):
        for item in value:
            yield from _objects(item)


def _business_type(item: dict, allowed: frozenset[str]) -> str | None:
    types = item.get("@type")
    if not collapse(item.get("name")):
        return None
    for name in types if isinstance(types, list) else [types]:
        short_name = str(name).rsplit("/", 1)[-1].removeprefix("schema:")
        if short_name in allowed:
            return short_name
    return None
