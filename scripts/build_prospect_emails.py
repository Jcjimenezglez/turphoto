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
SIGN = "Julio\nShoturo\nhttps://shoturo.com"
CTA = "If you want to try it on one photo, the link is below."
CTA_ES = "Si quieres probarlo con una foto, el link está abajo."
CARLOS = "https://turo.com/us/en/host/27374628"

EMAILS: dict[int, tuple[str, str]] = {
    1: (
        "Amped photos after a trip",
        f"""Hi,

When an Amped car comes back from a trip, the Turo photos are often the ones taken right then. Those are the photos people click first.

Shoturo uses that photo of the real car and gives it a cleaner background.

A Miami host with 15 cars on Turo: {CARLOS}""",
    ),
    2: (
        "BluStreet photos at the shop",
        """Hi BluStreet,

A lot of BluStreet photos are taken at the shop, which is where the cars actually are. That's also the first photo people see.

Shoturo is that same photo of the car, with a cleaner background.""",
    ),
    3: (
        "Rizz photos when a car changes",
        f"""Hi Rizz,

You turn cars often. Sometimes Turo still shows the previous photos until there's time to reshoot.

Shoturo lets you update the listing from a photo of the car as it is now.

A Miami host with 15 cars: {CARLOS}""",
    ),
    4: (
        "Forza's first photo",
        """Hi Forza,

People usually pick a Forza car from the first photo. That photo is often taken next to the rest of the fleet, which is how a shop works.

Shoturo can take that photo of the Forza car and give it a cleaner background.""",
    ),
    5: (
        "Miami Exotic Autos fleet photos",
        f"""Hi,

On a fleet page, one car can look different from the others just because of the photo.

Shoturo uses the photo you already have of that car and gives it a cleaner background so it sits more evenly with the rest.

Carlos in Miami has 15 cars on Turo: {CARLOS}""",
    ),
    6: (
        "Royal photos at MIA",
        """Hi,

Royal is at the airport, so the cars get photographed there. Airport lots are a tough setting for a website photo.

Shoturo takes a regular photo of the Royal car and gives it a cleaner background.""",
    ),
    7: (
        "Miami One airport photos",
        """Hi Miami One,

Your cars live at the airport, so the photos look like the airport. That's normal, and it's also what people see first.

Shoturo takes that Miami One photo of the car and gives it a cleaner background.""",
    ),
    8: (
        "Photos from the MIA garage",
        """Hi,

If the cars sit in the garage at MIA, the photos will look like a garage. Guests see that first.

Shoturo starts from a regular photo of the car and gives the listing a cleaner background.""",
    ),
    9: (
        "Embassy photos",
        """Hi Embassy,

A lot of people comparing rentals now look at Turo listings too, where photos do a lot of the work.

If you have a photo of an Embassy car, Shoturo can make a cleaner listing photo from it.""",
    ),
    10: (
        "Supreme photos",
        """Hi Supreme,

Shop photos on a website don't always show the car as well as it actually looks.

Shoturo takes your photo of the Supreme car and gives it a cleaner background.""",
    ),
    11: (
        "Amani photos",
        f"""Hi Amani,

Amani is the cars. If the listing photo was taken in the lot, people see the lot first.

Shoturo uses your photo of the Amani car and gives it a cleaner background.

A Miami host with 15 cars on Turo: {CARLOS}""",
    ),
    12: (
        "Miami Lusso photos",
        """Hi,

Lusso cars get photographed where they park. On a listing, that can look more like a garage than the car itself.

Shoturo takes that photo of the real Lusso car and gives it a cleaner background.""",
    ),
    13: (
        "Exotic Car Rentals Miami photos",
        """Hi,

A lot of Miami exotic shops use similar shop photos. The cars are different. The pictures often look alike.

If you send Shoturo a photo of that specific car, the listing can look more like that car.""",
    ),
    14: (
        "Rent & Paradise photos",
        f"""Hi,

The name is about a setting. The photos are often taken where the car was parked that day.

Shoturo takes the real Rent & Paradise car from your photo and gives it a cleaner background.

A Miami host with 15 cars on Turo: {CARLOS}""",
    ),
    15: (
        "Lux, new car photos",
        """Hi,

When Lux adds a car, it sometimes waits for a shoot, or it goes up with a quick shop photo.

If you have a photo of that car, Shoturo can turn it into a listing photo.""",
    ),
    16: (
        "mph club photos",
        """Hi,

mph club is the cars. Photos taken in the parking area show the parking area too.

A regular photo of the mph car is enough. Shoturo gives it a cleaner background.""",
    ),
    17: (
        "iRent photos",
        """Hi iRent,

There are a lot of rental sites in Miami. The first photo is often how people tell them apart.

Shoturo takes your photo of the iRent car and gives it a cleaner background.""",
    ),
    18: (
        "Flo photos after a return",
        f"""Hi Flo,

Some cars mainly have the photo from the last return. That's the real car. It just isn't always the strongest listing photo.

Shoturo can use that return photo and give it a cleaner background.

A Miami host with 15 cars: {CARLOS}""",
    ),
    19: (
        "Car ready before the photos",
        """Hi,

Sometimes the car is ready before the photos are. The listing waits, or a quick shot goes up.

If there's a photo of that car on a phone, Shoturo can make the listing from it.""",
    ),
    20: (
        "Miami VIP Exotics photos",
        """Hi,

The site is selling Miami. The photos are often taken where the cars are stored.

Shoturo takes your photo of the real car and gives it a cleaner background.""",
    ),
    21: (
        "Unique Exotics photos",
        """Hi Unique,

A lot of shops nearby use similar lot photos, so it's hard for a listing to stand out.

Your photo of the Unique car, with Shoturo on the background, is a simple way to do that.""",
    ),
    22: (
        "OZ-Miami photos",
        """Hi OZ,

OZ photographs cars between jobs, where they actually sit. That works for operations. It's a bit harder on a website.

Shoturo takes that OZ photo and makes a cleaner listing photo of the same car.""",
    ),
    23: (
        "305 Rent A Car photos",
        """Hi,

You photograph cars where they park, which makes sense. A cleaner background can still help the listing.

Shoturo can do that with a normal 305 / MIA Auto photo of the car.""",
    ),
    24: (
        "Fotos de MEX en Aventura",
        f"""Hola,

En Aventura las fotos salen del lugar donde entregan el carro. El cliente ve eso primero.

Con esa misma foto, Shoturo deja el carro de MEX y pone un fondo más limpio.

Un host en Miami con 15 autos en Turo: {CARLOS}""",
    ),
    25: (
        "Colusa photos",
        """Hi COLRAC,

At a busy desk, photos happen between customers. That's often the photo that goes on the site.

Shoturo can take that Colusa photo of the car and give it a cleaner background for colrac.com.""",
    ),
    26: (
        "United Miami website photos",
        """Hi,

The main photo on the site is how a lot of people judge United. A quick lot shot doesn't always show the operation well.

A photo of the United car is enough. Shoturo gives it a cleaner background.""",
    ),
    27: (
        "HDC photos",
        """Hi HDC,

People look at the first photo, then they call.

Shoturo starts from your HDC photo of the car and gives it a cleaner background.""",
    ),
    28: (
        "Boutique Cars photos",
        """Hi,

Boutique is one car at a time. Shop photos with other cars in the back can get in the way of that.

One photo of the Boutique Cars Miami car is enough. Shoturo gives it a cleaner background.""",
    ),
    29: (
        "Miami Life Cars photos",
        """Hi MLC,

The site talks about a lifestyle. The photos are often taken on the street or lot where the car was.

Shoturo takes your Miami Life Cars photo and gives it a cleaner background.""",
    ),
    30: (
        "Rushing photos after a return",
        f"""Hi Rushing,

If a car comes back at night and needs to be live in the morning, Turo often gets the return photo.

That's the real car. Shoturo can turn it into a cleaner listing photo.

Carlos does this with 15 cars in Miami: {CARLOS}""",
    ),
    31: (
        "NexGen Luxe photos",
        """Hi NexGen,

The name is NexGen Luxe. Shop photos can make the cars look like any other lot.

Shoturo takes your photo of the NexGen car and gives it a cleaner background.""",
    ),
    32: (
        "Sunset Exotics photos",
        """Hi,

Most shops photograph cars in the lot during the day. That's the photo guests get.

A normal photo of the Sunset car is enough. Shoturo gives it a cleaner background.""",
    ),
    33: (
        "Kristin, Lou La Vie photos",
        """Hi Kristin,

Lou La Vie is a specific shop. A generic lot photo doesn't really match that.

If you have a photo of the Lou La Vie car, Shoturo can give it a cleaner background.""",
    ),
    34: (
        "Miami Exotic Cars photos",
        """Hi,

People search Miami Exotic Cars, then they look at the first picture. If that picture is a parking shot, that's what they remember.

Shoturo takes your photo of that car and gives it a cleaner background.""",
    ),
    35: (
        "AGEMBRAND photos",
        """Hi,

AGEMBRAND looks like a brand. Then a quick ops photo sometimes goes on the site.

That photo still has the real car. Shoturo can give it a cleaner background.""",
    ),
    36: (
        "I95 Exotics photos",
        """Hi I95,

Pickup photos are for getting the car out. They aren't always the best listing photos.

Shoturo can use that I95 photo of the real car and give it a cleaner background.""",
    ),
    37: (
        "Eddy, Archie's listing photos",
        f"""Hi Eddy,

You see the cars every day, so the Turo photo is often the last one you took. Either the listing waits, or that shot goes up.

If the car is in the photo, Shoturo can make a cleaner Turo photo.

A Miami host with 15 cars: {CARLOS}""",
    ),
    38: (
        "WS Auto photos",
        """Hi WS,

A lot of shops in that part of Miami use similar lot photos, so it's easy to scroll past.

If you have a photo of the WS car, Shoturo can give it a cleaner background.""",
    ),
    39: (
        "Jason, Rovou photos",
        """Hi Jason,

If a Rovou photo isn't one you'd send a client, and it's still on the site, the site can feel unfinished.

If it's the real car, Shoturo can make a cleaner version of that photo.""",
    ),
    40: (
        "Alpha Exotics photos",
        """Hi Alpha,

Photos land in Gmail. The first photo is what people click.

Shoturo can take that Alpha photo and give it a cleaner background.""",
    ),
    41: (
        "VIP Miami Auto photos",
        """Hi,

When a car needs to go live today, the photo is often the one you can take in the moment. Then people compare the car to the listing.

Shoturo uses that same photo of the real car and gives it a cleaner background.""",
    ),
    42: (
        "Drive Autohouse photos",
        """Hi Drive Autohouse,

Sales and rental share photos, so the first photo of a car can stay up for a long time.

Shoturo can take that photo of the Drive Autohouse car and give it a cleaner background.""",
    ),
    43: (
        "Liv Exotic photos",
        """Hi Liv,

On a small site, the photos are most of the brand. If one listing looks off, people notice.

If that listing still has the Liv car in the photo, Shoturo can give it a cleaner background.""",
    ),
    44: (
        "Apex Exotics photos",
        """Hi Apex,

In South Florida a lot of cars get photographed on a regular street or lot. That's what ends up on the listing.

Shoturo takes your Apex photo of the car and gives it a cleaner background.""",
    ),
    45: (
        "Flex Exotics photos",
        """Hi Flex,

The shop grew. Some photos on the site are still older lot shots.

A current photo of the Flex car is enough. Shoturo gives it a cleaner background.""",
    ),
    46: (
        "Velocity listing photos",
        f"""Hi Velocity,

You're careful with licenses and insurance. Listing photos are still often shop photos, and in LA people compare those first.

Shoturo takes your photo of the Velocity car and gives it a cleaner background.

A Miami host with 15 cars on Turo: {CARLOS}""",
    ),
    47: (
        "777 photos in LA and Vegas",
        """Hi 777,

You have LA and Vegas. Photos get taken in whichever city the car is in, so the two sites can look a little different.

One photo of the 777 car, through Shoturo, can give both a cleaner listing.""",
    ),
    48: (
        "DT Exotics photos",
        """Hi DT,

You rent cars in Las Vegas. The photos are usually taken where you keep the cars.

Shoturo takes your DT photo of the real car and gives it a cleaner background.""",
    ),
    49: (
        "VSSR photos",
        """Hi VSSR,

The desk runs late. The website photos don't always keep up.

The photo you can get of that VSSR car is enough. Shoturo can turn it into a cleaner listing photo.""",
    ),
    50: (
        "LVC photos",
        """Hi LVC,

Someone asks for pics. You send what you have, usually a parking-lot shot.

That's the LVC car. Shoturo can give that pic a cleaner background.""",
    ),
    51: (
        "Gotham fleet photos",
        f"""Hi Gotham,

When a car is added, the first photo on the site is often a delivery or lot shot. It's the real car.

Shoturo can make a cleaner fleet photo from that shot.

A Miami host with 15 Turo cars: {CARLOS}""",
    ),
    52: (
        "AAXOTICS photos from different places",
        """Hi AAXOTICS,

Cars sit in different places depending on the week. The website still needs to look like one company.

Whichever photo you have of the AAXOTICS car, Shoturo can give it a cleaner background.""",
    ),
    53: (
        "Modus photos",
        """Hi Modus,

Some weeks the car is a supercar and the photo still looks like a regular pickup photo.

Shoturo takes that Modus photo of the real car and gives it a cleaner background.""",
    ),
    54: (
        "Royal International photos at MCO",
        f"""Hi,

You drop cars at the airport and hotels. The easy photo is from the drop-off. That's what can end up on the site.

Shoturo takes that Royal International photo of the car and gives it a cleaner background.

A Miami host with 15 Turo cars: {CARLOS}""",
    ),
    55: (
        "Axel car photos",
        """Hi Axel,

You also do jets and yachts. The car photos have to hold up next to that.

A regular photo of the Axel car is enough. Shoturo gives it a cleaner background.""",
    ),
    56: (
        "CHI Exotic photos next to the prices",
        """Hi CHI Exotic,

You show prices next to photos. A quick phone shot next to the rate doesn't always help.

Shoturo can take the CHI car photo on your phone and give it a cleaner background.""",
    ),
    57: (
        "Royal Exotics Houston photos",
        """Hi,

People compare Houston and Dallas shops by the photos. A lot shot is a hard place to start.

Shoturo takes your Royal Exotics photo of the car and gives it a cleaner background.""",
    ),
    58: (
        "Pacific Luxe photos",
        f"""Hi,

Pacific Luxe is a small fleet. Shop or driveway photos don't really match that.

A photo of the Pacific Luxe car is enough. Shoturo gives it a cleaner background.

A Miami host with 15 Turo cars: {CARLOS}""",
    ),
    59: (
        "MTB photos",
        """Hi MTB,

You're a real shop. Photos happen when there's a gap in the day. That's often the photo that goes public.

Shoturo can take that MTB photo of the car and give it a cleaner background.""",
    ),
    60: (
        "Roma photos for a quote",
        """Hi Roma,

Someone wants pics of a car. You send what you have from the shop.

That's Roma's car. Shoturo can give that photo a cleaner background.""",
    ),
    61: (
        "Apex Scottsdale photos",
        """Hi Apex,

You photograph cars when they're available, often midday or after a return.

Both are the real Apex car. Shoturo can give either file a cleaner background for the listing.""",
    ),
    62: (
        "Vertex quote photos",
        """Hi Vertex,

The same few photos go out with quotes. If other cars are in them, the quote shows the lot too.

Shoturo can clean those Vertex photos so the quote is more about that car.""",
    ),
    63: (
        "Elite Tampa photos",
        """Hi Elite,

A car has to go on the site before the weekend. The photo you have is often the one from the shop.

That's the Elite car. Shoturo can give it a cleaner background so it can go up now.""",
    ),
    64: (
        "Seattle Exotic photos",
        f"""Hi,

Seattle light isn't LA. You still post cars. The photos are often just where the car sits that day.

A photo of the Seattle Exotic car plus Shoturo is a cleaner listing.

A Miami host with 15 Turo cars: {CARLOS}""",
    ),
    65: (
        "SD Exotic car photos",
        """Hi SD Exotic,

You also do yachts. Car photos can get less time in the week.

If you have a photo of the SD Exotic car, Shoturo can give it a cleaner background.""",
    ),
    66: (
        "Rent Exotics photos",
        """Hi,

You're in La Jolla. The photos are still often a quick shot from the last return.

That's the Rent Exotics car. Shoturo can give it a cleaner background.""",
    ),
    67: (
        "Pablo, hosts who list when you're in another city",
        f"""Hi Pablo,

You shoot in Tampa, Miami, and Phoenix. A host adds a car when you're in another city. They still list it, usually with a phone photo.

Shoturo is for that photo: their real car, cleaner background.

A Miami host with 15 cars on Turo: {CARLOS}""",
    ),
    68: (
        "Kenneth, hosts who list without a shoot",
        """Hi Kenneth,

You're a Turo photographer. Some hosts still list a car this week without a shoot. That listing sits next to the cars you already photographed.

Shoturo is for their phone photo of the real car.""",
    ),
    69: (
        "Cyrus, listings without a shoot",
        """Hi Cyrus,

Hosts have your email. Some still list without a shoot. Those listings show up in the same search as your work.

Shoturo is for those phone photos of their car.""",
    ),
    70: (
        "Chris, hosts who list tonight",
        """Hi Chris,

Some hosts will list tonight with the photo they have.

Shoturo is for that photo of their car.""",
    ),
    71: (
        "Ed, iPhone photos already on Turo",
        """Hi Ed,

They send an iPhone shot after the car is already live. Next week's shoot doesn't change this week's listing.

Shoturo is for this week's photo of their car.""",
    ),
    72: (
        "Shawn, you're booked Saturday",
        """Hi Shawn,

A host adds a car. You're booked Saturday. They still need it live.

Shoturo is for the photo they have now, until they can shoot with you.""",
    ),
    73: (
        "Yasar, I already listed it",
        """Hi Yasar,

"Please fix this, I already listed it" means the car is live with a photo they aren't happy with. They want help on a file you didn't shoot.

Shoturo is for that photo of their car.""",
    ),
    74: (
        "Bernice, hosts who publish anyway",
        """Hi Bernice,

Hosts who book you will keep booking you. Hosts who publish anyway still show up in the same search.

Shoturo is for the photo they were going to publish.""",
    ),
    75: (
        "Chase, the other listing is a phone photo",
        """Hi Chase,

The other listing next to yours is often a phone photo, already live.

Shoturo is for that phone photo of their car.""",
    ),
    76: (
        "Ed Serecky, they list anyway",
        """Hi Ed,

Some hosts wait for you. Some list anyway.

Shoturo is for the photo the second group already has.""",
    ),
    77: (
        "Erik, Texas hosts and driveway photos",
        """Hi Erik,

Texas hosts add cars often and sometimes shoot them in the driveway, then ask you to help.

Shoturo is for that driveway photo of their car.""",
    ),
    78: (
        "Raymond, iPhone photos to the studio",
        """Hi Raymond,

The studio inbox still gets iPhone photos at night, car already live.

Shoturo is for those photos of their car.""",
    ),
    79: (
        "Antoni, they need it live tonight",
        """Hi Antoni,

If the car has to be live tonight, they publish the photo they have.

Shoturo is for that photo of their car.""",
    ),
    80: (
        "Tom, driveway listings next to your shoot",
        """Hi Tom,

Search can put a driveway listing next to a car you actually shot. Guests tap both.

If they have a photo of their car, Shoturo can give it a cleaner background.""",
    ),
    81: (
        "Guido, other hosts while you're booked",
        """Hi Guido,

When you're booked, other hosts still list. Those listings sit in the same search.

Shoturo is for their phone photo of the car.""",
    ),
    82: (
        "Carlos Ramos, Miami hosts listing from a garage",
        f"""Hi Carlos,

Miami hosts often photograph cars in a garage and go live. You shoot in that same city.

Shoturo is for that garage photo of their car.

A Miami host with 15 cars: {CARLOS}""",
    ),
    83: (
        "Brook, week one before the shoot",
        """Hi Brook,

If they list first and shoot later, week one is the phone photos. That's when people click.

Shoturo is for those photos of their car.""",
    ),
    84: (
        "Jimin, driveway photos next to your files",
        """Hi Jimin,

A quick driveway photo can still go live next to your work.

Shoturo is for that photo of their car.""",
    ),
    85: (
        "John, after the listing is already up",
        """Hi John,

Sometimes the studio only hears after the listing is already up.

Shoturo is for those first photos of their car.""",
    ),
    86: (
        "Pablo, the city you're not in",
        """Hi Pablo,

Tampa, Miami, Phoenix. They list in the city you're not in this week. They have a phone photo.

Shoturo is for that photo of their car.""",
    ),
    87: (
        "Evan, they list first",
        """Hi Evan,

Some hosts list first and worry about photos later. By then those photos are the listing.

Shoturo is for that photo of their car.""",
    ),
    88: (
        "Tomas, they used a photo you asked them not to",
        """Hi Tomas,

You asked them not to use a photo. They used it. It's on Turo.

Shoturo can make a listing from another photo of the same car.""",
    ),
    89: (
        "Dave, they list this week without a shoot",
        """Hi Dave,

Some hosts won't book this week and will still list.

Shoturo is for the photo they have of their car.""",
    ),
    90: (
        "Jahshua, can you make this iPhone photo work",
        """Hi Jahshua,

"Can you make this work" on an iPhone photo is usually a live listing you didn't shoot.

Shoturo is for that iPhone photo of their car.""",
    ),
    91: (
        "Jed, files you didn't shoot",
        """Hi Jed,

Shooting is one job. Helping with a live listing from files you didn't make is another.

Shoturo is for those files of their car.""",
    ),
    92: (
        "Sid, two photos as the gallery",
        """Hi Sid,

Sometimes the whole Turo gallery is two phone photos. That still shows up next to a full shoot.

Shoturo can give those photos of their car a cleaner background.""",
    ),
    93: (
        "Katie, the first gallery",
        """Hi Katie,

If they list before they book you, the first gallery isn't yours. That's the one people click.

Shoturo is for the photos they already have of the car.""",
    ),
    94: (
        "Timothy, live before production",
        """Hi Timothy,

The car has to be live. A shoot isn't booked yet. Live becomes a phone photo.

Shoturo is for that photo of their car.""",
    ),
    95: (
        "Ryan, garage listings in search",
        """Hi Ryan,

A garage listing in search sits next to yours.

Shoturo is for that photo of their car.""",
    ),
    96: (
        "Amanda, listed last night",
        """Hi Amanda,

They listed last night with phone photos. They're not waiting on a session.

Those photos still have the car. Shoturo can give them a cleaner background.""",
    ),
    97: (
        "Jeremy, they will publish anyway",
        """Hi Jeremy,

They will publish without you. Right now that's often a driveway photo next to your work.

Shoturo is for that photo of their car.""",
    ),
    98: (
        "Jessica, week one",
        """Hi Jessica,

If they list first, week one isn't your shoot yet. Week one is still what people see.

Shoturo is for the photos they already have of the car.""",
    ),
    99: (
        "Mohammad, other listings in SNK's market",
        """Hi Mohammad,

If SNK already shoots the market, other hosts still list without a shoot. Those listings sit next to SNK work.

Shoturo is for their photo of the car.""",
    ),
    100: (
        "Rod, they are going to post",
        """Hi Rod,

Hosts who can't wait are going to post. Right now that's often a garage photo next to cars you shot.

Shoturo is for their photo of the real car.""",
    ),
}

RUDE = re.compile(
    r"\b(whatever photo|feels obvious|lousy|kind of a shame|looks smaller|nobody remembers|half-done|tired-looking|unfair)\b",
    re.I,
)
INVENTED = re.compile(
    r"\b(cones?|dumpster|civic|trash cans?|mailbox|porte-cochere|crime scene|bachelor|teaneck|west loop)\b",
    re.I,
)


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
    openings = []
    for i in range(1, 101):
        subj, body = EMAILS[i]
        cta = CTA_ES if i == 24 else CTA
        body = body.strip() + "\n\n" + cta + "\n\n" + SIGN
        if not re.match(r"^(Hi|Hello|Hola)\b", body):
            raise SystemExit(f"missing greeting id={i}")
        if cta not in body:
            raise SystemExit(f"missing CTA id={i}")
        if not body.rstrip().endswith("https://shoturo.com"):
            raise SystemExit(f"missing sign-off id={i}")
        if "Shoturo" not in body:
            raise SystemExit(f"missing Shoturo id={i}")
        blob = subj + "\n" + body
        if RUDE.search(blob):
            raise SystemExit(f"rude phrasing id={i}: {RUDE.search(blob)}")
        if INVENTED.search(blob):
            raise SystemExit(f"invented detail id={i}")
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
        openings.append(re.sub(r"\s+", " ", body).lower()[:60])

    if len(set(subjects)) != 100:
        raise SystemExit("duplicate subjects")
    if len(set(openings)) != 100:
        raise SystemExit("duplicate openings")

    print(f"wrote {len(rows)}")
    with OUT_CSV.open("w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=list(rows[0].keys()))
        w.writeheader()
        w.writerows(rows)
    OUT_JSON.write_text(json.dumps(rows, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    write_readable_md(rows)


if __name__ == "__main__":
    main()
