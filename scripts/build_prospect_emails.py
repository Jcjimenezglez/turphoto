#!/usr/bin/env python3
"""Build customized Shoturo outreach emails for the 100-prospect list."""

from __future__ import annotations

import csv
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PROSPECTS = ROOT / "data" / "shoturo-prospects-100.csv"
OUT_CSV = ROOT / "data" / "shoturo-prospect-emails-100.csv"
OUT_JSON = ROOT / "data" / "shoturo-prospect-emails-100.json"
OUT_MD = ROOT / "docs" / "shoturo-prospect-emails-100-messages.md"
CARLOS = "https://turo.com/us/en/host/27374628"

EMAILS: dict[int, tuple[str, str]] = {
    1: (
        "Amped photos after the trip",
        f"""Amped cars go back on Turo with whatever photo got taken after the last trip. That's the thing people click.

Shoturo is that same car, less parking lot.

There's a Miami host running 15 cars this way: {CARLOS}""",
    ),
    2: (
        "BluStreet photos at the shop",
        """BluStreet photos get taken at the shop because that's where the cars sit. Feels obvious. It's also the first thing people see.

Shoturo is just that photo with the shop out of it.""",
    ),
    3: (
        "Rizz photos after a car changes",
        f"""Rizz turns cars fast. Turo can still be showing last week's photos for a bit. I've seen that a lot.

Shoturo is a photo of the car as it is now.

Miami, 15 cars: {CARLOS}""",
    ),
    4: (
        "Forza's first photo",
        """People pick a Forza car from the first photo. That photo is usually taken next to the rest of the shop. Hard not to.

Shoturo is that Forza car without the rest of the shop.""",
    ),
    5: (
        "One Miami Exotic Autos photo looking off",
        f"""On a fleet page one car always looks worse. Usually it's the photo, not the car. Feels unfair and it happens anyway.

Shoturo is that photo of the real car, cleaned up enough to sit with the others.

Carlos in Miami, 15 Turo cars: {CARLOS}""",
    ),
    6: (
        "Royal photos at the airport",
        """Royal is at MIA. The cars get photographed there. Airport lots are just not a great look on a site.

Shoturo is a regular photo of the Royal car with less lot in it.""",
    ),
    7: (
        "Miami One airport photos",
        """Miami One cars live at the airport so the photos look like the airport. That's the job. It's also what people see first.

Shoturo is that Miami One photo with the airport taken down a notch.""",
    ),
    8: (
        "MIA garage photos",
        """If the cars sit in a garage at MIA, the photos look like a garage. Not a mystery.

Shoturo is a straight photo of the car, less garage.""",
    ),
    9: (
        "Embassy photos vs Turo",
        """People looking at rentals now bounce between company sites and Turo. The photos on Turo are doing a lot of work.

An Embassy photo of the actual car is enough. Shoturo is the cleaner version of it.""",
    ),
    10: (
        "Supreme shop photos",
        """Supreme cars are fine. Shop photos on a website just make them look smaller than they are. I've thought this looking at a lot of Miami sites.

Shoturo is that Supreme photo with less shop.""",
    ),
    11: (
        "Amani lot photos",
        f"""Amani is the cars. Lot photos make people look at the lot. Simple as that.

Shoturo is the Amani photo you already have, less lot.

15 cars on Turo in Miami: {CARLOS}""",
    ),
    12: (
        "Lusso parking photos",
        """Lusso cars get photographed where they park. On a listing that can look like a garage and people hesitate for a second.

Shoturo is that Lusso photo, less garage.""",
    ),
    13: (
        "Miami exotic shop photos all looking the same",
        """A lot of Miami exotic shops use the same kind of shop photo. The cars aren't the same. The pictures often are.

Shoturo is a photo of that specific car, less generic lot.""",
    ),
    14: (
        "Rent & Paradise photos",
        f"""The name is a place. The photos are usually just where the car was that day. That gap is kind of the whole thing.

Shoturo is the real Rent & Paradise car from your photo, less storage lot.

Miami host, 15 Turo cars: {CARLOS}""",
    ),
    15: (
        "Lux, new car, old-looking photos",
        """When Lux adds a car it either waits or goes up with a quick shot. Neither is great.

If there's a photo of that car, Shoturo is the listing version of it.""",
    ),
    16: (
        "mph club parking photos",
        """mph club is the cars. Photos taken in the parking area show the parking area. Kind of circular.

Shoturo is a normal mph photo with less parking area.""",
    ),
    17: (
        "iRent looking like every other lot",
        """Miami has a lot of rental sites. If the first photo looks like a generic lot, nobody remembers it's iRent.

Shoturo is your iRent photo of the car, less generic lot.""",
    ),
    18: (
        "Flo return photos",
        f"""Some Flo cars only have the photo from the last return. That's the car. It's just a lousy listing photo.

Shoturo is that return photo, less return.

15 cars in Miami: {CARLOS}""",
    ),
    19: (
        "Car ready, photos not",
        """Sometimes the car is ready and the photos aren't. The listing waits or a rushed shot goes up.

If there's a phone photo of that car, Shoturo is enough to put it up.""",
    ),
    20: (
        "VIP Exotics storage photos",
        """The site is Miami. The photos are often where the cars are stored. Those are two different pictures.

Shoturo is your photo of the real car, less storage.""",
    ),
    21: (
        "Unique Exotics lot photos",
        """A lot of shops near Unique use the same lot photo language. Hard to look like Unique that way.

Shoturo is your photo of the Unique car, less shared lot.""",
    ),
    22: (
        "OZ photos between jobs",
        """OZ photographs cars between jobs, where they actually sit. Fine for running the shop. Soft on a website.

Shoturo is that OZ photo, less shop.""",
    ),
    23: (
        "305 Rent A Car parking photos",
        """You shoot cars where they park. Makes sense. Other shops already tidy those photos up before they post.

Shoturo is a normal 305 photo of the car, tidied up.""",
    ),
    24: (
        "Fotos MEX Aventura",
        f"""En Aventura las fotos salen de donde entregan el carro. El cliente ve eso primero. No hay misterio.

Shoturo es esa misma foto del carro de MEX, con menos lote.

Un host en Miami con 15 autos: {CARLOS}""",
    ),
    25: (
        "Colusa photos between customers",
        """At a busy desk the photo happens between customers. That's the one that lands on the site.

Shoturo is that Colusa photo of the car, less shop front.""",
    ),
    26: (
        "United Miami lot photo",
        """If the main photo is a quick lot shot, United looks smaller than it is. Happens to a lot of Miami shops.

Shoturo is a United photo of the car, less lot.""",
    ),
    27: (
        "HDC first photo",
        """People look at the first photo, then they call. A messy lot photo doesn't help that call. Pretty straightforward.

Shoturo is the HDC photo of the car, less mess.""",
    ),
    28: (
        "Boutique Cars with other cars in the shot",
        """Boutique is one car. Shop photos with other cars in the back don't feel like that.

Shoturo is a photo of the Boutique Cars Miami car, less row.""",
    ),
    29: (
        "MLC photos vs the copy",
        """The site talks lifestyle. The photos are often just where the car was parked. That mismatch is quiet and it still shows.

Shoturo is the Miami Life Cars photo, less street.""",
    ),
    30: (
        "Rushing photos overnight",
        f"""Car comes back at night, has to be live in the morning. Turo gets the return photo. That's the real car. It's just tired-looking.

Shoturo is that photo, less return.

Carlos, 15 cars in Miami: {CARLOS}""",
    ),
    31: (
        "NexGen Luxe shop photos",
        """The name is NexGen Luxe. Shop photos can make it look like any other lot. Kind of a shame.

Shoturo is your NexGen photo of the car, less lot.""",
    ),
    32: (
        "Sunset Exotics daytime lot photos",
        """Most shops shoot in the lot during the day. That's the photo guests get. Nobody's waiting for magic hour.

A normal Sunset photo is enough. Shoturo is less lot.""",
    ),
    33: (
        "Lou La Vie lot photos",
        """Lou La Vie isn't a generic shop. A generic lot photo sits weird on that site.

A photo of the Lou La Vie car is enough. Shoturo is less lot.""",
    ),
    34: (
        "Googling Miami Exotic Cars",
        """People google Miami Exotic Cars and then look at the first picture. If that's a parking shot, that's the memory.

Shoturo is your photo of that car, less parking.""",
    ),
    35: (
        "AGEMBRAND ops photos",
        """AGEMBRAND looks like a brand, then a quick ops photo goes up. You can tell. The car is still real.

Shoturo is that ops photo, less ops.""",
    ),
    36: (
        "I95 pickup photos",
        """Pickup photos are for getting the car out the door. They're not listing photos, and they still end up as listing photos.

Shoturo is that I95 photo of the real car, less pickup.""",
    ),
    37: (
        "Archie's last shot of the car",
        f"""Eddy sees the cars every day so the Turo photo is often the last shot he took. Either it waits or that shot goes up.

If the car is in the frame, Shoturo is a cleaner Turo photo.

15 cars in Miami: {CARLOS}""",
    ),
    38: (
        "WS Auto lot photos",
        """A lot of shops in that part of Miami use the same lot photo. Easy to scroll past. Not a knock. It's just crowded.

Shoturo is a WS photo of the car, less lot.""",
    ),
    39: (
        "A Rovou photo you wouldn't send",
        """If a Rovou photo isn't one you'd send, and it's still live, the site feels half-done. I've felt that looking at a lot of these sites.

If it's the real car, Shoturo is a cleaner version of that file.""",
    ),
    40: (
        "Alpha photos in Gmail",
        """Photos land in Gmail. The first one is the click. A rushed shot of a good Alpha car still loses.

Shoturo is that photo, less rush.""",
    ),
    41: (
        "VIP Miami Auto, needed it today",
        """Need it live today means whatever photo you can take right now. Then people ask if the car matches. Feels backwards.

Shoturo is that same photo of the real car, less "right now." """,
    ),
    42: (
        "Drive Autohouse first photo sticking around",
        """Sales and rental share photos so the first shot of a car can sit there for months. Nobody meant for that. It happens.

Shoturo is that Drive Autohouse photo, less day-one stall.""",
    ),
    43: (
        "Liv's weaker listing",
        """On a small site one weaker listing shows. You know which one.

If the Liv car is in the photo, Shoturo is that photo, less weak.""",
    ),
    44: (
        "Apex photos on a regular street",
        """South Florida cars get photographed on a regular street because that's where they are. Then that's the listing.

Shoturo is the Apex photo of the car, less street.""",
    ),
    45: (
        "Flex photos that didn't grow with the shop",
        """The shop grew. Some photos didn't. New cars, old lot shots. Pretty common.

A current Flex photo is enough. Shoturo is less old lot.""",
    ),
    46: (
        "Velocity photos vs how careful intake is",
        f"""Velocity is careful with licenses. Listing photos are still often shop photos. In LA people compare those first. Feels like two different standards.

Shoturo is the Velocity photo of the car, less shop.

Miami, 15 Turo cars: {CARLOS}""",
    ),
    47: (
        "777 in two cities",
        """777 has LA and Vegas. Photos get taken wherever the car is that week so the two sites drift. Makes sense operationally. Looks messy publicly.

One 777 photo through Shoturo is less drift.""",
    ),
    48: (
        "DT Exotics storage photos",
        """DT rents in Vegas. Photos are usually where the cars are kept, not where people picture driving. That's just logistics.

Shoturo is the DT photo of the real car, less storage.""",
    ),
    49: (
        "VSSR photos lagging the desk",
        """The desk runs late. The site photos don't always keep up. Weekend people are looking at an old file.

Whatever photo you can get of that VSSR car, Shoturo is the cleaner listing version.""",
    ),
    50: (
        "LVC sending whatever pic you have",
        """Someone asks for pics. You send the parking-lot shot because that's what exists.

That's the LVC car. Shoturo is that pic, less parking lot.""",
    ),
    51: (
        "Gotham delivery photos on the fleet page",
        f"""A car hits the Gotham fleet page from a delivery shot. Real car. Not a fleet-page photo.

Shoturo is that delivery shot, less delivery.

Miami host, 15 Turo cars: {CARLOS}""",
    ),
    52: (
        "AAXOTICS cars in different places",
        """Cars sit in different places depending on the week. The site still has to look like one company. That's the awkward part.

Whatever AAXOTICS photo you have, Shoturo is less "wherever it was." """,
    ),
    53: (
        "Modus pickup photos on a supercar week",
        """Some weeks the car is a supercar and the photo still looks like a regular pickup. The grid feels mixed. Not on purpose.

Shoturo is that Modus photo of the real car, less pickup.""",
    ),
    54: (
        "Royal International drop-off photos",
        f"""You drop cars at MCO. The easy photo is the drop-off. That's what can land on the site.

Shoturo is that Royal International photo of the car, less drop-off.

Miami, 15 Turo cars: {CARLOS}""",
    ),
    55: (
        "Axel car photos next to the rest",
        """Axel also does jets and yachts. The car photos have to sit next to that. A regular shop photo doesn't.

Shoturo is an Axel photo of the car, less shop.""",
    ),
    56: (
        "CHI Exotic photos next to the rate",
        """CHI shows a rate next to a photo. If the photo is a quick phone shot, the rate looks worse too. Kind of bundled.

Shoturo is the CHI photo on your phone, less phone-shot.""",
    ),
    57: (
        "Houston photos vs Dallas",
        """People compare Houston and Dallas shops by the photos whether anyone asked them to. A lot shot is already behind.

Shoturo is a Royal Exotics photo of the car, less lot.""",
    ),
    58: (
        "Pacific Luxe shop photos",
        f"""Pacific Luxe is a small fleet. Shop photos don't really match that.

A photo of the Pacific Luxe car is enough. Shoturo is less shop.

Miami, 15 Turo cars: {CARLOS}""",
    ),
    59: (
        "MTB photos in a gap in the day",
        """MTB is a real shop. Photos happen in a gap. That's the public photo. Nobody scheduled a set.

Shoturo is that MTB photo of the car, less gap.""",
    ),
    60: (
        "Roma sending shop pics",
        """Someone wants pics of a car. You send the shop file. That's Roma's car. It's just a shop file.

Shoturo is that photo, less shop.""",
    ),
    61: (
        "Apex photos when the car is free",
        """You photograph cars when they're free. Midday, or after a return. Both are the real Apex car. Neither is a great listing photo.

Shoturo is either file, less "when we had a minute." """,
    ),
    62: (
        "Vertex quote photos",
        """The same few photos go out with quotes. If other cars are in them, you're sending the lot. Easy habit.

Shoturo is those Vertex photos, less other cars.""",
    ),
    63: (
        "Elite Tampa, photo from the shop",
        """A car has to go up before the weekend. The photo is whatever you took at the shop. Weekend doesn't wait.

That's the Elite car. Shoturo is that shop photo, less shop.""",
    ),
    64: (
        "Seattle photos, not LA light",
        f"""Seattle isn't LA light. You still post cars. The photos are often just where the car sits that day.

Shoturo is a Seattle Exotic photo of the car, less that day.

Miami host, 15 Turo cars: {CARLOS}""",
    ),
    65: (
        "SD Exotic car photos getting less time",
        """SD Exotic also does yachts. Car photos can get less time. Not a complaint. It's just how the week goes.

A photo of the SD Exotic car is enough. Shoturo is less leftover.""",
    ),
    66: (
        "Rent Exotics return photos",
        """La Jolla on the address. The photo is often the last return. Two different stories.

That's the Rent Exotics car. Shoturo is that return photo, less return.""",
    ),
    67: (
        "Hosts listing while Pablo is in another city",
        f"""Pablo shoots Tampa, Miami, Phoenix. A host adds a car when he's in another city and lists it anyway, usually a phone photo.

Shoturo is that phone photo of their real car.

Miami host, 15 Turo cars: {CARLOS}""",
    ),
    68: (
        "Hosts listing without Kenneth",
        """Kenneth's a Turo photographer. Some hosts still list this week without him. That listing sits next to cars he already shot.

Shoturo is their phone photo of the real car.""",
    ),
    69: (
        "Leftover listings next to Cyrus's work",
        """Hosts have Cyrus's email. Some still list without a shoot. Those show up in the same search as his work. A little messy for everyone.

Shoturo is those leftover phone photos.""",
    ),
    70: (
        "Hosts listing tonight",
        """Some hosts are going to list tonight with whatever photo they have. That's just how it goes.

Shoturo is that photo of their car.""",
    ),
    71: (
        "iPhone photos already live",
        """They send Ed an iPhone shot after the car is already live. Next week's shoot doesn't fix this week.

Shoturo is this week's photo of their car.""",
    ),
    72: (
        "Shawn booked Saturday, car here now",
        """Host adds a car. Shawn's Saturday. They still need it live. The in-between is a phone photo.

Shoturo is the photo they have now.""",
    ),
    73: (
        "Already listed it",
        """"Please fix this, I already listed it" means it's live with a bad photo. They want a rescue on a file Yasar didn't shoot.

Shoturo is that photo of their car.""",
    ),
    74: (
        "Hosts who publish anyway",
        """Hosts who book Bernice will keep booking her. Hosts who publish anyway still show up in the same search. Both exist.

Shoturo is the photo the second group was going to post.""",
    ),
    75: (
        "The other listing is a phone photo",
        """The listing next to Chase's work is often just a phone photo, live. That's the comparison, like it or not.

Shoturo is that phone photo of their car.""",
    ),
    76: (
        "Some wait, some list",
        """Some of Ed's hosts wait. Some list anyway.

Shoturo is the photo the second group already has.""",
    ),
    77: (
        "Texas driveway photos",
        """Texas hosts add cars a lot and often shoot in the driveway, then ask Erik to fix it. That's a whole genre.

Shoturo is that driveway photo of their car.""",
    ),
    78: (
        "Night iPhone photos to the studio",
        """Raymond's studio inbox still gets iPhone photos at night, car already live. Nobody planned that workflow. It's the workflow.

Shoturo is those photos of their car.""",
    ),
    79: (
        "Has to be live tonight",
        """If the car has to be live tonight, Antoni's hosts publish the photo they have. Tonight wins.

Shoturo is that photo of their car.""",
    ),
    80: (
        "Driveway listing next to Tom's shoot",
        """Search puts a driveway listing next to a car Tom actually shot. People tap both.

If they have a photo of their car, Shoturo is that photo, less driveway.""",
    ),
    81: (
        "Leftovers while Guido is booked",
        """When Guido's booked, other hosts still list. Those sit in the same search. The calendar doesn't pause the market.

Shoturo is their phone photo of the car.""",
    ),
    82: (
        "Miami garage listings next to Carlos Ramos",
        f"""Miami hosts photograph cars in a garage and go live. Carlos Ramos shoots in that same city. Same search.

Shoturo is that garage photo of their car.

15-car Miami host: {CARLOS}""",
    ),
    83: (
        "Week one before Brook's shoot",
        """List first, shoot later means week one is the phone photos. That's when people click. Bit of a timing problem.

Shoturo is those photos of their car.""",
    ),
    84: (
        "Noon driveway next to Jimin's files",
        """A quick noon driveway photo still goes live next to Jimin's work. It never looks like his work. It still sits there.

Shoturo is that photo of their car.""",
    ),
    85: (
        "John hears after it's already up",
        """Sometimes John only hears after the listing is already up with weak photos. The damage is the first week.

Shoturo is those first photos of their car.""",
    ),
    86: (
        "Pablo not in that city this week",
        """Tampa, Miami, Phoenix. They list in the city Pablo isn't in. They have a phone photo. That's the whole situation.

Shoturo is that photo of their car.""",
    ),
    87: (
        "They skip the shoot until it doesn't book",
        """Some of Evan's hosts skip a shoot, list anyway, then worry when it doesn't book. By then those photos are the listing.

Shoturo is that photo of their car.""",
    ),
    88: (
        "They used the photo Tomas killed",
        """Tomas told them not to use a photo. They used it. It's on Turo. People do that.

Shoturo can use another photo of the same car.""",
    ),
    89: (
        "Listing this week without Dave",
        """Some hosts won't book Dave this week and will still list. The week doesn't wait for the studio.

Shoturo is the photo they have of their car.""",
    ),
    90: (
        "Make this iPhone photo work",
        """"Can you make this work" on an iPhone photo is usually a live listing Jahshua didn't shoot.

Shoturo is that iPhone photo of their car.""",
    ),
    91: (
        "Files Jed didn't shoot",
        """Shooting is one job. Fixing a live listing with files Jed didn't make is another. They get mixed.

Shoturo is those files of their car.""",
    ),
    92: (
        "Two phone photos as the whole gallery",
        """Sometimes Sid's search neighbors are two phone photos. That's the whole gallery. It still shows up next to a real shoot.

Shoturo is those two photos of their car.""",
    ),
    93: (
        "First gallery isn't Katie's",
        """If they list before they book Katie, the first gallery isn't hers. That's the one people click. Feels backwards and it's common.

Shoturo is the photos they already have of the car.""",
    ),
    94: (
        "Live before Timothy's production",
        """The car has to be live. Timothy isn't booked yet. Live becomes a phone photo.

Shoturo is that photo of their car.""",
    ),
    95: (
        "Garage listing next to Ryan",
        """A garage listing in search sits next to Ryan's work. That's the row people scroll.

Shoturo is that photo of their car.""",
    ),
    96: (
        "Listed last night",
        """They listed last night with phone photos. They're not waiting on Amanda. Morning traffic still hits it.

Those photos have the car. Shoturo is less garage.""",
    ),
    97: (
        "They'll publish without Jeremy",
        """They'll publish without Jeremy. Right now that's usually a driveway photo next to his work.

Shoturo is that photo of their car.""",
    ),
    98: (
        "Jessica isn't in week one yet",
        """If they list first, week one isn't Jessica's shoot yet. Week one is still what people see.

Shoturo is the photos they already have of the car.""",
    ),
    99: (
        "Leftovers next to SNK",
        """If SNK already shoots the market, other hosts still list without a shoot. Those sit next to SNK work.

Shoturo is their photo of the car.""",
    ),
    100: (
        "They're going to post anyway",
        """Hosts who won't wait are going to post. Right now that's often a garage photo next to cars Rod already shot.

Shoturo is their photo of the real car.""",
    ),
}

INVENTED = re.compile(
    r"\b(cones?|dumpster|civic|trash cans?|mailbox|porte-cochere|crime scene|bachelor|teaneck|west loop)\b",
    re.I,
)
SELL = re.compile(
    r"paid credits|no subscription|on your dime|demo call|hop on a|would you pay|buy credits|complimentary|I am not offering|no free|founder rate|cleans the background so",
    re.I,
)
SLOP = re.compile(
    r"hope this (email )?finds you|I('d| would) love to|game-?chang|unlock your|leverage |circling back|just following up|as an AI|delve |elevate your|we're excited|synergy|cutting-edge|circle back",
    re.I,
)
GREETING = re.compile(r"^(Hi|Hey|Hello|Hola)\b", re.I | re.M)


def write_readable_md(rows: list[dict]) -> None:
    parts = [
        "# 100 emails (como se envían)\n",
        "Un bloque por contacto: para, asunto, mensaje.\n",
    ]
    for r in rows:
        parts.append(f"## {r['id']}. {r['name']}\n")
        parts.append(f"**Para:** {r['email']}  \n**Asunto:** {r['subject']}\n")
        parts.append("```")
        parts.append(r["body"].strip())
        parts.append("```\n")
    OUT_MD.write_text("\n".join(parts), encoding="utf-8")


def main() -> None:
    prospects = {int(r["id"]): r for r in csv.DictReader(PROSPECTS.open())}
    missing = sorted(set(prospects) - set(EMAILS))
    extra = sorted(set(EMAILS) - set(prospects))
    if missing or extra:
        raise SystemExit(f"id mismatch missing={missing} extra={extra}")

    rows = []
    subjects = []
    bodies = []
    for i in range(1, 101):
        subj, body = EMAILS[i]
        body = body.strip()
        if GREETING.search(body):
            raise SystemExit(f"greeting id={i}")
        if re.search(r"^Julio\s*$", body, re.M) or "https://shoturo.com" == body.splitlines()[-1]:
            raise SystemExit(f"sign-off id={i}")
        if "Shoturo" not in body:
            raise SystemExit(f"missing Shoturo id={i}")
        blob = subj + "\n" + body
        if INVENTED.search(blob):
            raise SystemExit(f"invented detail id={i}: {INVENTED.search(blob)}")
        if SELL.search(blob):
            raise SystemExit(f"sell-voice id={i}")
        if SLOP.search(blob):
            raise SystemExit(f"slop id={i}")
        p = prospects[i]
        rows.append(
            {
                "id": i,
                "name": p["name"],
                "email": p["email"],
                "segment": p["segment"],
                "metro": p["metro"],
                "subject": subj,
                "body": body,
            }
        )
        subjects.append(subj.strip().lower())
        bodies.append(re.sub(r"\s+", " ", body).lower())

    if len(set(subjects)) != 100:
        raise SystemExit("duplicate subjects")
    heads = [b[:50] for b in bodies]
    if len(set(heads)) != 100:
        raise SystemExit("duplicate body openings")

    carlos_ids = [r["id"] for r in rows if "27374628" in r["body"]]
    print(f"wrote {len(rows)} Carlos={carlos_ids}")
    with OUT_CSV.open("w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=list(rows[0].keys()))
        w.writeheader()
        w.writerows(rows)
    OUT_JSON.write_text(json.dumps(rows, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    write_readable_md(rows)


if __name__ == "__main__":
    main()
