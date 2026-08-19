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
SIGN = "Julio\nShoturo\nhttps://shoturo.com"
CARLOS = "https://turo.com/us/en/host/27374628"

EMAILS: dict[int, tuple[str, str]] = {
    1: (
        "The Amped photo between returns",
        f"""Hi —

On Amped cars, the Turo photo that actually goes live is often the one from between returns at MIA. Wet ground, another unit in the back, garage light. That thumbnail is the listing.

Shoturo is built for that file: same car, background that is not the parking level.

A Miami host with 15 cars keeps his Turo feed looking like one fleet even when units rotate. Useful look: {CARLOS}""",
    ),
    2: (
        "BluStreet's cars vs that warehouse wall",
        """Hi BluStreet —

Your cars are the reason people search you. A few of the public photos still have the warehouse in them — cones, other units, that flat Miami sky — and the first look goes to the wall, not the car.

If you have a phone photo of the actual car, Shoturo can put that same car in a scene that matches the fleet you are renting.""",
    ),
    3: (
        "Rizz, the week the wrap comes off",
        f"""Hi Rizz —

Weekend cars move. The week a wrap or a plate changes, Turo is still showing last week's photos, and there is no shoot on the calendar before the next window.

Shoturo is for updating the live listing from a photo of the car as it sits now.

This Miami host does that across 15 cars: {CARLOS}""",
    ),
    4: (
        "Forza thumbnails that include the next stall",
        """Hi Forza —

If the first photo of a Forza car includes whoever parked next to it, people are looking at the lot. The car is already the product. The stall is not.

Shoturo takes the Forza photo you already have and gets the stall out of the thumbnail.""",
    ),
    5: (
        "The one Miami Exotic Autos car that looks off",
        f"""Hi —

On a VIP fleet page, one car always looks like the cheap one. Usually the car is fine. The photo has cones, a neighbor, and no light.

Shoturo is how that one file catches up to the rest of the fleet, without waiting to reshoot everything.

Carlos in Miami runs 15 Turo cars and the feed stays even: {CARLOS}""",
    ),
    6: (
        "Royal's first image at MIA",
        """Hi —

Royal has been at the airport a long time. The first image still has to do the work. If it reads like the counter lot, guests never get to the car in the stall.

A photo you already took of that car is enough for Shoturo to make a listing image that is about the car.""",
    ),
    7: (
        "Miami One in Economy parking light",
        """Hi Miami One —

Airport cars live in Economy parking, so that is where they get photographed. Guests then clock "airport counter" before they clock the unit.

Shoturo is for that photo: the Miami One car stays, the garage does not have to.""",
    ),
    8: (
        "Fluorescent concrete at Car Rental Airport",
        """Hi —

The garage at MIA is the workplace. It is also terrible listing light: paint, columns, other bumpers. Guests see that first.

If you have a straight photo of the car, Shoturo can turn it into a listing frame that is not the garage.""",
    ),
    9: (
        "Embassy next to Turo galleries",
        """Hi Embassy —

Turo hosts treat the first five photos like the product. An Embassy hero that still looks like the office lot loses that comparison before anyone reads the rate.

Shoturo is the step from the lot photo you have to a listing photo of that same Embassy car.""",
    ),
    10: (
        "Supreme's name and the office-lot shot",
        """Hi Supreme —

The name does a lot of work. A bright, empty lot in front of the office undoes it in a second.

Shoturo starts from the Supreme car in that photo and gives the listing a background that does not fight the name.""",
    ),
    11: (
        "Amani, minus the fence",
        f"""Hi Amani —

The fleet is the brand. A fence or a neighboring unit in the listing photo pulls the eye off the car you actually want booked.

You can use the Amani photo you already shot. Shoturo takes the fence out of the story.

Miami host, 15 cars, feed stays consistent: {CARLOS}""",
    ),
    12: (
        "A Lusso car in a Brickell garage",
        """Hi —

A Lusso listing that was shot between two SUVs in a Brickell garage makes people ask if it is the real car. It is. The garage is the problem.

Shoturo uses that car in the file and gets the garage out of the listing.""",
    ),
    13: (
        "Miami exotic photos that all look like the same noon",
        """Hi —

A lot of Miami exotic pages share one look: front three-quarter, parking lot, noon. Your cars are not the same. The photos often are.

If you send Shoturo the photo of that specific car, the listing can stop looking like the shop two doors down.""",
    ),
    14: (
        "Rent & Paradise in the copy, storage lot in the photo",
        f"""Hi —

The name is a place. A few of the photos still look like storage. People came for the setting and landed on concrete.

Shoturo is the background on the real Rent & Paradise car, so the listing can match the name.

Example of a Miami fleet whose Turo photos hold together: {CARLOS}""",
    ),
    15: (
        "Lux cars waiting on a Saturday shoot",
        """Hi —

New cars at Lux sit, or they go live from the warehouse, because the only shoot is Saturday.

The intake photo of that car is enough. Shoturo turns it into a listing image so the unit does not wait on a camera day.""",
    ),
    16: (
        "mph club, without the Civic in the next stall",
        """Hi —

mph club is the club. A Civic in the next stall in the listing photo is the parking structure.

A clean photo of the mph car is enough. Shoturo drops everything that is not that car.""",
    ),
    17: (
        "Making an iRent listing look like iRent",
        """Hi iRent —

Miami has a dozen shops that look identical until the photos get specific. A generic lot as the first image never gets to be iRent.

Shoturo starts from the iRent car you photographed and builds the listing around that unit.""",
    ),
    18: (
        "The Flo car that only exists as a return photo",
        f"""Hi Flo —

Someone on the desk already knows the car that never photographs well. It lives as a return shot: wet ground, another Flo car behind it.

That file is still the real car. Shoturo is how it becomes a listing instead of a return.

15-car Miami Turo feed for reference: {CARLOS}""",
    ),
    19: (
        "When the Gmail has the car and not the photos yet",
        """Hi —

At a Miami exotic LLC, the inbox gets the new car before anyone has photos. The listing waits, or it goes up with a ladder in the shot.

If there is any photo of that car on a phone, Shoturo can make the listing from it.""",
    ),
    20: (
        "Beach in the name, warehouse in the frame",
        """Hi —

The Beach inbox is selling a place. Some of the photos still look like a warehouse. That is a confusing first five seconds.

Shoturo uses the real VIP car from that file and changes the place in the frame.""",
    ),
    21: (
        "Unique Exotics, not the shared white wall",
        """Hi Unique —

The word unique does not show up in a gray sky and a white wall. That wall is on half the shops near you.

Your car, in your photo, with Shoturo on the background, is how the listing stops sharing that wall.""",
    ),
    22: (
        "OZ photos taken where the keys live",
        """Hi OZ —

The 800 number sounds like a company. Photos taken between deliveries, where the keys live, look like a lot.

The OZ car in that photo is still the car. Shoturo is the listing version of it.""",
    ),
    23: (
        "305 Rent A Car, off the fence",
        """Hi —

You photograph cars where they park. Makes sense. The fence still wins the thumbnail against shops that already cleaned that up.

A straight 305 / MIA Auto photo of the car is what Shoturo needs. The fence does not have to come with it.""",
    ),
    24: (
        "MEX Aventura: el thumbnail del estacionamiento",
        f"""Hola —

En Aventura el carro se foto entre entregas. El huesped no ve el turno. Ve el thumbnail del lote.

Con esa misma foto, Shoturo deja el carro de MEX y saca el estacionamiento del anuncio.

Un host en Miami con 15 autos en Turo: {CARLOS}""",
    ),
    25: (
        "Colusa shots between customers",
        """Hi COLRAC —

The Fort Lauderdale desk shoots cars between customers. That is the only window. It is also clutter and bad light.

The Colusa car in that picture can still be the listing. Shoturo is how colrac.com gets the car without the shop frontage.""",
    ),
    26: (
        "United Miami's hero image",
        """Hi —

A hero shot next to the fence makes United look like a curb listing, even when the operation is a company.

If you have a photo of the United car, Shoturo can make the public image about that car.""",
    ),
    27: (
        "HDC, without the cones in the thumbnail",
        """Hi HDC —

People match the 800 number to the first photo. Cones in the thumbnail win that match.

Shoturo starts from the HDC car you already photographed and leaves the cones off the listing.""",
    ),
    28: (
        "Boutique Cars, not the row",
        """Hi —

Boutique is the promise. Three other rentals in the background make it a row.

One photo of the Boutique Cars Miami vehicle is enough. Shoturo takes the row out.""",
    ),
    29: (
        "MLC lifestyle, minus the alley",
        """Hi MLC —

The copy is lifestyle. A side street with trash cans is the photo. Those two things should not share a listing.

Shoturo uses the Miami Life Cars photo of the actual car and changes the street.""",
    ),
    30: (
        "Rushing going live off last night's return",
        f"""Hi Rushing —

Florida host ops mean a car comes back at night and still needs to be live in the morning. Last night's return photo is what Turo gets.

That photo is the real car. Shoturo is the listing version of it.

Carlos does this across 15 Miami cars: {CARLOS}""",
    ),
    31: (
        "NexGen Luxe on the site, lot light in the files",
        """Hi NexGen —

The name is NexGen Luxe. Some of the files still look like a mixed lot: concrete, two cars, no space.

The NexGen car in the photo can be the listing. Shoturo is the space around it.""",
    ),
    32: (
        "Sunset Exotics, midday files",
        """Hi —

The name is sunset. Most shops shoot at noon on the lot anyway. Guests feel the gap even if they do not name it.

You do not have to wait until 6:30. A midday photo of the real Sunset car is enough for Shoturo to get it off the stained concrete.""",
    ),
    33: (
        "Kristin — Lou La Vie vs a parking stripe",
        """Hi Kristin —

Lou La Vie is not a generic Miami shop. A parking stripe in the listing photo is, and it shows more here than it would at a generic shop.

The Lou La Vie car in your file is the listing. Shoturo is how the stripe leaves.""",
    ),
    34: (
        "After someone googles Miami Exotic Cars",
        """Hi —

People google the name, then they look at the first picture. If that picture is wherever the car was parked, the search did not help.

The Miami Exotic Cars photo you have of that unit is the start. Shoturo is the listing they should have seen.""",
    ),
    35: (
        "AGEMBRAND files that came from ops",
        """Hi —

AGEMBRAND looks like a label. Then an ops photo hits the site and you can tell. Support already knows which ones.

That ops photo still has the real car. Shoturo is the version that can sit with the label.""",
    ),
    36: (
        "I95 Exotics off the warehouse floor",
        """Hi I95 —

The name is a highway. Guests still want a weekend. Pickup photos look like a warehouse.

The I95 car in the pickup photo is enough. Shoturo is the weekend version of that listing.""",
    ),
    37: (
        "Eddy — the Archie's garage shot",
        f"""Eddy —

You see the cars every day, so the photo is whatever happened between returns. You either sit on the listing or you post the garage.

If the car is in the frame, Shoturo can make the Turo photo without the garage.

Miami host, 15 cars, same rotation problem: {CARLOS}""",
    ),
    38: (
        "WS Auto on a NW Miami lot that looks like every other one",
        """Hi WS —

The first photo is easy to scroll past if it looks like every other lot in NW Miami. You know the crop you never quite like.

That crop still has the WS car. Shoturo is how the lot stops being the subject.""",
    ),
    39: (
        "Jason — a Rovou photo you would not send",
        """Jason —

Rovou is a name people remember. A photo you would not send a client, still live, makes the site feel unfinished.

If that file is the real Rovou car, Shoturo can make the image you would send.""",
    ),
    40: (
        "Alpha's first image",
        """Hi Alpha —

The Gmail is where photos land. The click is won or lost on the first image. A driveway file on a good car is a lost click.

Shoturo is that driveway file as a listing of the Alpha car.""",
    ),
    41: (
        "VIP Miami Auto, the today-shot",
        """Hi —

"Need it live today" produces a driveway photo. Then guests ask if the car is as clean as the listing, and you are arguing with the photo.

The car in that today-shot is real. Shoturo is how the driveway leaves before they ask.""",
    ),
    42: (
        "Drive Autohouse intake photos still on the site",
        """Hi Drive Autohouse —

Sales and rental share photos, so intake day sticks. A VIN is still showing the three-quarter from the stall it arrived in.

That stall photo is the real car. Shoturo is the listing that is not still day one.""",
    ),
    43: (
        "Liv: the listing you skip when you share the site",
        """Hi Liv —

The photos are the brand. There is probably one listing you skip when you send the site to someone.

If that listing still has the Liv car in it, Shoturo can make the photo you would actually share.""",
    ),
    44: (
        "Apex 561 and the neighbor's mailbox",
        """Hi Apex —

561 lots sit on residential streets. Listings pick up mailboxes. Guests clock it.

The Apex car is in those photos. Shoturo is how the street drops off the listing.""",
    ),
    45: (
        "Flex cars, older lot files",
        """Hi Flex —

The shop grew. Some of the public photos did not. New cars, old lot files, a thumbnail against shops that refresh constantly.

A current photo of the Flex car is all Shoturo needs to make the listing current.""",
    ),
    46: (
        "Velocity's intake is careful. A few fleet photos are not",
        f"""Hi Velocity —

You already make people send license and insurance to info@. Then a public photo shows someone else's bumper. LA compares you to every tight thumbnail in the city.

The Velocity car in that photo can be the listing. Shoturo takes the bumper out.

How a 15-car Miami host keeps Turo consistent: {CARLOS}""",
    ),
    47: (
        "777 photos from whichever city the car was in",
        """Hi 777 —

LA and Vegas. The photo is wherever the car was that afternoon. The two sites start to look like two companies.

One photo of the 777 car, run through Shoturo, gives both places a listing that is the car, not the warehouse or the curb it happened to be on.""",
    ),
    48: (
        "DT Exotics: Strip in the pitch, industrial park in the file",
        """Hi DT —

You are selling the Strip. A lot of files still look like the park off the 15. That is what bachelor-party traffic sees first.

The DT car is in the file. Shoturo is the listing that matches the pitch.""",
    ),
    49: (
        "VSSR at 2am vs the photos on the site",
        """Hi VSSR —

The desk moves at 2am. The site photos do not. Weekend traffic is looking at the last time someone had daylight.

Whatever photo you can get of that VSSR car is enough. Shoturo makes the listing from it.""",
    ),
    50: (
        "LVC, the pic you almost did not send",
        """Hi LVC —

Someone asks for pics at a bad time. You have the parking-lot original. You send it.

That original is the LVC car. Shoturo is the pic you meant to have.""",
    ),
    51: (
        "Gotham, a delivery photo on the fleet page",
        f"""Hi Gotham —

A car hits the fleet page from a delivery photo. Teaneck stripe, twenty years of brand. Those two things should not share a hero.

The Gotham car is in the delivery shot. Shoturo is the fleet-page version.

Miami, 15 Turo cars, same "lot vs feed" issue: {CARLOS}""",
    ),
    52: (
        "AAXOTICS photos from Montauk and from the lot, same grid",
        """Hi AAXOTICS —

Cars sit in the Hamptons one week and on a lot the next. The site still has to look like one company.

Whichever photo you have of the AAXOTICS car, Shoturo can make a listing image that belongs in one grid.""",
    ),
    53: (
        "Modus: the supercar week with the hotel-curb photo",
        """Hi Modus —

Some weeks the product is a supercar and the photo still looks like chauffeur curb. The grid feels mixed.

The Modus car in that photo is the listing. Shoturo is the scene that matches the week.""",
    ),
    54: (
        "Royal International at the porte-cochere",
        f"""Hi —

You deliver to MCO. The handy photo is the hotel drive. If that file goes on the site, the Ferrari is advertising the porte-cochere.

The Royal International car is in the photo. Shoturo is the listing without the drive.

A Miami Turo fleet that does not let the lot win: {CARLOS}""",
    ),
    55: (
        "Axel's cars next to the jets",
        """Hi Axel —

Jets and yachts make the car photos work harder. A Urus on a garage wall in the West Loop does not keep up.

The Axel car in that garage file is enough. Shoturo is the listing that can sit next to the rest of the brand.""",
    ),
    56: (
        "CHI Exotic's rate grid",
        """Hi CHI Exotic —

Daily rates in a grid only work if the thumbnail is not a Marketplace C8. When the week fills up, the shoot gets skipped and the grid still goes live.

The CHI car on your phone is the thumbnail. Shoturo is how it looks like it belongs under that rate.""",
    ),
    57: (
        "Royal Exotics Houston, first image",
        """Hi —

Houston and Dallas compare photos whether anyone asked them to. Lot lights on a hero car are already behind.

The Royal Exotics car in that lot file is the listing. Shoturo is the first image that can enter the comparison.""",
    ),
    58: (
        "Pacific Luxe, not a shared driveway",
        f"""Hi —

The Santa Monica page already sounds like a small fleet. A Porsche in a shared driveway does not.

The Pacific Luxe car in that driveway photo is what Shoturo needs. The driveway is not.

Same "keep the feed consistent" job: {CARLOS}""",
    ),
    59: (
        "MTB photos from when there was time",
        """Hi MTB —

Carpenter Fwy, real hours, real shop. Photos happen when there is a gap: sun, frontage, other cars. Then a listing is quiet and everyone looks at the rate.

The MTB car is in those gap photos. Shoturo is the listing where the car is the first thing.""",
    ),
    60: (
        "Roma at 9pm, pics of the Urus",
        """Hi Roma —

Someone wants pics of the Urus at 9pm. You have fluorescent showroom. You send it.

That is still Roma's Urus. Shoturo is the image without the ceiling.""",
    ),
    61: (
        "Apex Scottsdale at noon, because that is when the car is free",
        """Hi Apex —

The car is free at noon, so that is the photo. Later, reservations send a garage return. Both files are the real car. Neither is a listing.

Shoturo is either file as a listing of the Apex car.""",
    ),
    62: (
        "Vertex quotes with other inventory in the shot",
        """Hi Vertex —

The three photos on every quote are a habit. If other inventory is in them, the quote is the lot.

Those files still have the Vertex car. Shoturo is the quote photos of that car.""",
    ),
    63: (
        "Elite Tampa before the weekend",
        """Hi Elite —

A car has to be on the site before bachelor weekend. The only file is shop lights. The weekend does not move.

The Elite car is in the shop file. Shoturo is the listing that can go up now.""",
    ),
    64: (
        "Seattle Exotic on a gray Renton day",
        f"""Hi —

Renton is gray most weeks. Guests still look at LA thumbnails. You either wait or you list a wet park.

You do not have to wait. A photo of the Seattle Exotic car, plus Shoturo, is a listing that is not the park.

Miami host keeping a 15-car Turo feed together: {CARLOS}""",
    ),
    65: (
        "SD Exotic cars after the yacht photos are done",
        """Hi SD Exotic —

Yacht photos get the time. Car photos get what is left. A Lambo on a marina stripe is what is left.

The SD Exotic car is in that leftover file. Shoturo is the car listing that can keep up.""",
    ),
    66: (
        "La Jolla on the card, industrial court in the photo",
        """Hi —

Torrey Pines is on the address. The photo is sometimes any San Diego court. Quotes go out with the last return.

The Rent Exotics car in that return photo is the listing. Shoturo is how the court leaves.""",
    ),
    67: (
        "Pablo — Wednesday, another city, a driveway listing",
        f"""Pablo —

You shoot Tampa, Miami, Phoenix. A host adds a car on a Wednesday. You are not in that city. They publish the driveway. That listing sits next to cars you already shot for them.

Shoturo is what they can do with that driveway file: their car, not the driveway.

Carlos in Miami refreshes a 15-car Turo feed the same way when a shoot is not on the calendar: {CARLOS}""",
    ),
    68: (
        "Kenneth — the listing that went live without you",
        """Kenneth —

The problem is not your shoot. It is the host who listed this week with the garage still in the frame, in the same search as the cars you already photographed.

Shoturo is that host's garage photo, turned into a listing of their car.""",
    ),
    69: (
        "Cyrus — leftover listings in your search results",
        """Cyrus —

Hosts already have your email. The ones who list anyway put leftover driveway photos into the same search as your work.

Shoturo is those leftover files: their car, not the leftover driveway.""",
    ),
    70: (
        "Chris — they will list tonight",
        """Chris —

Some hosts still care about files. Some of those hosts will still list tonight. All they have is a driveway photo.

Shoturo is tonight's photo as a listing of that car, so Turo does not get the driveway.""",
    ),
    71: (
        "Ed — the iPhone gallery that is already live",
        """Ed —

They send an iPhone shot after the car is already live. Next week's shoot does not fix this week's gallery.

Shoturo is this week's iPhone file: their car, listing background.""",
    ),
    72: (
        "Shawn — Saturday is booked, the car is already here",
        """Shawn —

Host adds a car. You are Saturday. They still need it live. The driveway becomes the product.

Shoturo is the photo from that driveway, as a listing, until Saturday exists.""",
    ),
    73: (
        "Yasar — please fix this, I already listed it",
        """Yasar —

"Please fix this, I already listed it" is a live driveway, not a shoot. They want a rescue on a file you did not make.

Shoturo is that rescue on their car photo.""",
    ),
    74: (
        "Bernice — the host who publishes anyway",
        """Bernice —

Hosts who book you will keep booking you. Hosts who publish anyway still show up in the same search, then blame "photos" when it does not book.

Shoturo is the photo they were going to publish: their car, not the optional garage shot.""",
    ),
    75: (
        "Chase — the phone photo is already the other listing",
        """Chase —

The other listing in search is often just the phone photo, live. That is what sits next to your work.

Shoturo is that phone photo as a listing of their car.""",
    ),
    76: (
        "Ed Serecky — they list whether they wait or not",
        """Ed —

Some hosts wait. Some list. The ones who list still put a garage on Turo.

Shoturo is the garage photo they already have, as a listing of the car.""",
    ),
    77: (
        "Erik — Texas trucks at suburban noon",
        """Erik —

Texas hosts add trucks constantly and shoot them at suburban noon. Then they ask you to fix a driveway file.

Shoturo is that driveway file: their truck, not suburban noon.""",
    ),
    78: (
        "Raymond — iPhone photos at night to the LLC inbox",
        """Raymond —

The studio inbox still gets iPhone photos at night, car already live.

Shoturo is those iPhone files as listings of their car, so night forwards are not a retouch job.""",
    ),
    79: (
        "Antoni — 9pm publish",
        """Antoni —

A host who wants only pro files will still publish at 9pm if the car has to be live. Right now 9pm is the garage.

Shoturo is 9pm: their car, from the photo on their phone.""",
    ),
    80: (
        "Tom — the driveway next to your shoot",
        """Tom —

Search puts a driveway listing next to a car you actually shot. Guests still tap both.

If they have a photo of that car on their phone, Shoturo can make the listing from it so the driveway is not what sits next to your work.""",
    ),
    81: (
        "Guido — leftovers while you are booked",
        """Guido —

When you are booked, leftover hosts still list. Those leftovers make the whole row in search look messy.

Shoturo is a leftover host's car photo, not leftover driveway.""",
    ),
    82: (
        "Carlos — Miami garage light in the same city you shoot",
        f"""Carlos —

Miami hosts photograph cars in garages and go live. Your listings are in that same city.

Shoturo is the garage file: their car, concrete gone.

A 15-car Miami host dealing with that at fleet scale: {CARLOS}""",
    ),
    83: (
        "Brook — week one, before you get there",
        """Brook —

List first, shoot later means week one is the wrong gallery. Week one is also when people click.

Shoturo is week one from the photo they already have of the car.""",
    ),
    84: (
        "Jimin — noon driveway next to your files",
        """Jimin —

A noon driveway will never look like your work. It still goes live next to your work.

Shoturo is that noon photo as a listing of their car.""",
    ),
    85: (
        "John — the call after the listing is already quiet",
        """John —

The studio call often comes after the listing is quiet. The quiet started with the photos they already posted.

Shoturo is those first photos: their car, from the files they had on day one.""",
    ),
    86: (
        "Pablo — the city you are not in this week",
        """Pablo —

Tampa, Miami, Phoenix. They list in the city you are not in. They have a phone photo.

Shoturo is that phone photo as a listing of their car.""",
    ),
    87: (
        "Evan — optional until it does not book",
        """Evan —

Photography is optional until the car does not book. By then the optional photo is the listing.

Shoturo is the optional photo: their car, not the garage thumbnail.""",
    ),
    88: (
        "Tomas — they used the photo you told them not to",
        """Tomas —

You told them not to use a photo. They used it. It is Turo now.

Shoturo is a listing from a photo of the car that is not the one you killed.""",
    ),
    89: (
        "Dave — they will list this week without Legacy Images",
        """Dave —

Some hosts will not book this week and will still list. Their garage sits next to a studio gallery.

Shoturo is that week's photo of their car, as a listing.""",
    ),
    90: (
        "Jahshua — can you make this iPhone photo work",
        """Jahshua —

"Can you make this work" on an iPhone photo is a live listing you did not shoot.

Shoturo is that iPhone photo as a listing of their car.""",
    ),
    91: (
        "Jed — rescue files you did not make",
        """Jed —

Shooting is one job. Rescuing a listing with files you did not make is another, and it usually lands after the car is already live.

Shoturo is that rescue: their car, from the files they already have.""",
    ),
    92: (
        "Sid — two garage photos, already the gallery",
        """Sid —

Two photos from a parking garage are sometimes the whole Turo gallery. That gallery still shows up next to a full shoot.

Shoturo can take those two photos of their car and get the garage out, so the short gallery is not a garage gallery.""",
    ),
    93: (
        "Katie — the first gallery, before you",
        """Katie —

List first means the first gallery is not yours. That is the gallery people click, and it is live for days.

If they already photographed the car, Shoturo can make that first gallery from those files.""",
    ),
    94: (
        "Timothy — the listing is on the calendar. Production is not",
        """Timothy —

The car has to be live. Production is not booked. Live becomes a driveway, and that driveway is what Turo shows until someone can shoot.

Shoturo is the live listing from the photo they have of that car, so production being late is not a driveway week.""",
    ),
    95: (
        "Ryan — a garage listing that makes photography look optional",
        """Ryan —

A garage listing in search makes the next host think photography is optional. It sits next to yours.

Shoturo is that garage file as a listing of their car.""",
    ),
    96: (
        "Amanda — listed last night from the apartment garage",
        """Amanda —

They listed last night with three photos from the apartment garage. They are not waiting on a session.

Those three photos still have the car. Shoturo is how the garage leaves before morning traffic hits the listing.""",
    ),
    97: (
        "Jeremy — they will publish. The driveway should not look like a crime scene",
        """Jeremy —

They will publish without you. A driveway that looks like a crime scene is what Turo shows next to your work.

Shoturo is their car from that driveway photo, without the crime scene.""",
    ),
    98: (
        "Jessica — week one is already the product",
        """Jessica —

If they list first, week one is the product, and you are not in week one yet.

Shoturo is week one from the car they already have in camera.""",
    ),
    99: (
        "Mohammad — leftovers in a market SNK already shoots",
        """Mohammad —

If SNK already shoots the market, leftover listings are still in search next to that work. Hosts who could not get on the calendar still went live.

A photo of their car is enough for Shoturo to make that leftover listing, so search is not leftover driveway.""",
    ),
    100: (
        "Rod — they are going to post. Right now it is a wall",
        """Rod —

Hosts who will not wait are going to post. Right now a lot of that is a garage wall, next to cars you shot.

Shoturo is their car, from the photo they have, without the wall.""",
    ),
}

SELL = re.compile(
    r"paid credits|no subscription|on your dime|demo call|hop on a|would you pay|buy credits|complimentary|I am not offering|no free|ignore this if|founder rate|trial pack|starter pack|white-label",
    re.I,
)
SLOP = re.compile(
    r"hope this (email )?finds you|I('d| would) love to|game-?chang|unlock your|leverage |circling back|just following up|as an AI|delve |elevate your|we're excited|synergy|cutting-edge|circle back",
    re.I,
)
KEEP_PHRASE = re.compile(r"Shoturo keeps (the |that )", re.I)


def main() -> None:
    prospects = {int(r["id"]): r for r in csv.DictReader(PROSPECTS.open())}
    missing = sorted(set(prospects) - set(EMAILS))
    extra = sorted(set(EMAILS) - set(prospects))
    if missing or extra:
        raise SystemExit(f"id mismatch missing={missing} extra={extra}")

    rows = []
    subjects = []
    bodies = []
    keep_hits = []
    for i in range(1, 101):
        subj, body = EMAILS[i]
        body = body.strip() + "\n\n" + SIGN
        if "Shoturo" not in body:
            raise SystemExit(f"missing Shoturo id={i}")
        if SELL.search(subj) or SELL.search(body):
            raise SystemExit(f"sell-voice in id={i}: {SELL.search(subj) or SELL.search(body)}")
        if SLOP.search(subj) or SLOP.search(body):
            raise SystemExit(f"slop phrase in id={i}: {SLOP.search(subj) or SLOP.search(body)}")
        if KEEP_PHRASE.search(body):
            keep_hits.append(i)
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

    if keep_hits:
        raise SystemExit(f"template phrase Shoturo keeps in ids={keep_hits}")
    if len(set(subjects)) != 100:
        raise SystemExit("duplicate subjects")
    heads = [b[:70] for b in bodies]
    if len(set(heads)) != 100:
        raise SystemExit("duplicate body openings")

    carlos_ids = [r["id"] for r in rows if "27374628" in r["body"]]
    if not (10 <= len(carlos_ids) <= 20):
        raise SystemExit(f"unexpected Carlos count={len(carlos_ids)} {carlos_ids}")

    wc = [len(r["body"].split()) for r in rows]
    print(f"wrote {len(rows)} emails words={min(wc)}-{max(wc)} Carlos={carlos_ids}")
    with OUT_CSV.open("w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=list(rows[0].keys()))
        w.writeheader()
        w.writerows(rows)
    OUT_JSON.write_text(json.dumps(rows, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
