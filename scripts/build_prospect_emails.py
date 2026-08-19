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

# Problem first, then how Shoturo solves that problem. No pricing, trials, or call talk.
EMAILS: dict[int, tuple[str, str]] = {
    1: (
        "When Amped cars come off a trip at MIA",
        f"""When an Amped car comes back through MIA, the photo that goes on Turo is usually the one someone took between returns: wet pavement, another car in frame, garage light. Guests decide from that thumbnail before they read a word about the car.

Shoturo keeps the real vehicle and replaces the lot, so the listing looks like the car you actually hand over, not the parking level you photographed it on.

Carlos runs 15 cars in Miami and keeps the feed looking like one operation, not 15 different lots: {CARLOS}""",
    ),
    2: (
        "BluStreet cars vs the warehouse behind them",
        """BluStreet's inventory is the kind of fleet people already want. The photo in front of the warehouse tells a different story: cones, other units, that gray South Florida sky. The car loses the first look.

Shoturo takes the photo you already have, keeps that car, and puts it in a scene that matches what BluStreet is selling.

The mismatch is the whole problem. The edit is how you close it.""",
    ),
    3: (
        "Rizz listings the week a wrap or plate changes",
        f"""Rizz turns weekend cars. The week a wrap comes off or a plate changes, the live photos are already wrong, and nobody has time for a full shoot before the next booking window.

Shoturo is how that listing gets a current photo of the actual car without waiting on a Saturday session.

Same gap Carlos hits with a 15-car Miami feed: {CARLOS}""",
    ),
    4: (
        "Forza's cars are the product. The lot is not",
        """People judge Forza on the first thumbnail. If that frame is whoever parked next to the Huracan at noon, they are judging the lot, not the car.

Shoturo keeps Forza's vehicle in the photo and drops the parking lot, so the thumbnail matches the car you are actually renting.""",
    ),
    5: (
        "Which Miami Exotic Autos car looks cheapest",
        f"""On a VIP fleet site, one car always looks cheaper than the rest. Usually it is not the MSRP. It is the photo with cones, a neighboring car, and flat light.

Shoturo takes that real car and gives it the same kind of scene the rest of the fleet should have, so VIP@ is not explaining the photo.

Carlos's 15-car Miami Turo feed is what consistent listing photos look like at that scale: {CARLOS}""",
    ),
    6: (
        "Royal at MIA still has to win the first photo",
        """Royal has been at MIA a long time. Guests still bounce if the first image looks like a counter lot from another decade, even when the car in the stall is fine.

Shoturo turns the photo taken on the property into a listing image of that same car, so the site does not argue with the brand.""",
    ),
    7: (
        "Miami One photos that look like Economy parking",
        """Airport cars get photographed in Economy parking because that is where they live. Guests then assume airport-counter energy before they see the actual unit.

Shoturo keeps Miami One's car and takes the garage out of the story, so a listing or a fleet page is about the vehicle, not level 4.""",
    ),
    8: (
        "The least photogenic real estate at MIA",
        """Car Rental Airport sits in light that was never meant for a listing: fluorescent concrete, other bumpers, painted columns. That is honest. It is also what guests see first.

Shoturo uses the real car from that photo and builds a listing frame that is not the garage.""",
    ),
    9: (
        "Embassy listings competing with obsessed Turo galleries",
        """Embassy is a real rental company. The galleries you compete with are often Turo hosts who treat the first five photos like the whole product. A site hero that looks like the office lot loses that comparison immediately.

Shoturo takes Embassy's actual car and makes a listing photo that can sit next to those galleries.""",
    ),
    10: (
        "Supreme's name vs a washed-out lot shot",
        """Supreme's name sets a bar. A washed-out photo in front of the office does the opposite in one second. Guests feel the mismatch even if they cannot name it.

Shoturo keeps the car you photographed and changes the scene so the thumbnail and the name are telling the same story.""",
    ),
    11: (
        "Amani and the chain-link fence",
        f"""Amani's fleet is the marketing. A listing photo with a fence, a neighboring unit, or a storage lot is arguing with that. The car is fine. The frame is not.

Shoturo keeps Amani's vehicle and removes the frame that is doing the damage.

A Miami host with 15 cars on Turo has the same job: one feed, not 15 different lots. {CARLOS}""",
    ),
    12: (
        "Lusso in a Brickell garage",
        """Lusso and a photo between two SUVs in a Brickell garage do not belong in the same listing. Guests then email to ask if it is the actual car.

Shoturo keeps that car in the file and changes the garage so the listing is not asking that question for you.""",
    ),
    13: (
        "Miami exotic sites that share the same noon lot",
        """A lot of Miami exotic pages could swap logos and you would not notice. Front 3/4, parking lot, harsh noon. The cars are different. The photos are not.

Shoturo takes the Exotic Car Rentals Miami photo you already shot and gives that specific car a scene that is not the shared lot language.""",
    ),
    14: (
        "Rent & Paradise promises a setting. The lot does not",
        f"""The name promises a place. Most of the photos still deliver a storage lot. Guests came for the setting and got concrete.

Shoturo keeps the real car and puts it in a listing scene that matches what Rent & Paradise is selling.

Carlos's Miami feed is a useful look at a fleet that reads as one place: {CARLOS}""",
    ),
    15: (
        "A new Lux car sitting until someone can shoot it",
        """Lux Rentals Miami adds cars faster than it adds photoshoots. A unit sits unpublished, or it goes live with a warehouse photo, because Saturday is the only time someone can shoot.

Shoturo uses the intake photo of that actual car and turns it into a listing image, so the car does not wait on a camera day.""",
    ),
    16: (
        "mph club photos that include the Civic in the next stall",
        """mph club is selling the club. A photo that includes a Civic in the next stall sells the parking structure. Guests feel that in the thumbnail.

Shoturo keeps the mph car and drops everything that is not the car, so the listing matches the pitch.""",
    ),
    17: (
        "iRent looking like every other Miami rental site",
        """iRent is easy to confuse with a dozen other Miami shops until the photos are specific. If the first image is a generic lot, the site never gets to be iRent.

Shoturo takes the car you have and builds a listing photo that is about that unit, not the shared Miami-lot look.""",
    ),
    18: (
        "The Flo car that never photographs well",
        f"""Someone at Flo already knows which cars photograph well and which ones only exist as a return photo: wet ground, another Flo car behind them, gray sky. Those are the listings that sit.

Shoturo keeps that harder car in the frame and gives it a scene that does not waste the unit.

Same fleet-scale problem as a 15-car Miami Turo host: {CARLOS}""",
    ),
    19: (
        "The Gmail inbox where new Miami exotics land without photos",
        """At a Miami LLC exotic shop, the Gmail is where new cars arrive before the photos do. The listing stays down, or it goes up with a ladder in the shot, because the shoot is next week.

Shoturo takes the photo that already exists of that car and makes a listing out of it, so the inbox is not also a photo delay.""",
    ),
    20: (
        "VIP Exotics with Beach in the name and a warehouse in the photo",
        """The Beach inbox is selling a location. A lot of the photos still look inland and fluorescent. Guests booked a beach story and got a warehouse.

Shoturo keeps the real VIP car and changes the scene so the listing and the name agree.""",
    ),
    21: (
        "Unique Exotics using the same gray sky as the shop two streets over",
        """Every shop claims unique. The photos are what actually separate you, and most Palm Beach / Miami feeds share the same gray sky and white wall.

Shoturo keeps Unique's car and gives it a listing scene that is not the shared wall.""",
    ),
    22: (
        "OZ's 800 number vs photos between deliveries",
        """An 800 number plus luxury sets a bar. Photos taken between deliveries, in the same place you store keys, do not meet it. Guests hear the number and see the lot.

Shoturo uses the real OZ car from that photo and builds a listing image that can stand next to the phone number.""",
    ),
    23: (
        "305 Rent A Car photographed where the cars park",
        """Local MIA shops photograph cars where they park them. Honest. Guests still pick the competitor whose thumbnail is not the fence.

Shoturo keeps the 305 / MIA Auto car and takes the parking spot out of the subject, so the public page is about the unit.""",
    ),
    24: (
        "MEX Aventura: el carro bien, el estacionamiento no",
        f"""En Aventura las fotos salen del estacionamiento entre entregas. El carro es el que van a entregar. El fondo es el lote. El huesped decide en el thumbnail.

Shoturo deja el carro real de MEX y cambia el fondo para que el anuncio no sea el estacionamiento.

Un host en Miami con 15 autos en Turo tiene el mismo problema de feed: {CARLOS}""",
    ),
    25: (
        "Colusa photos taken between customers",
        """A Fort Lauderdale desk photographs cars between customers. That is when there is time. It is also the worst light and the most clutter.

Shoturo keeps the Colusa car from that photo and turns it into a listing image for colrac.com that is not the frontage of the shop.""",
    ),
    26: (
        "United Miami looking like a Marketplace post",
        """United has to look like a company. A hero image shot next to the fence reads like a Facebook Marketplace post, and guests treat it that way.

Shoturo takes United's actual car and makes a public photo that belongs on a rental site, not a curb listing.""",
    ),
    27: (
        "HDC's toll-free line and a thumbnail with cones",
        """Toll-free number, local lot. Guests reconcile those two things with the first photo. Cones in the thumbnail win.

Shoturo keeps the HDC car and removes the lot from the story so the photo can keep up with the phone line.""",
    ),
    28: (
        "Boutique Cars with three other rentals in the background",
        """Boutique is a specific promise. Three other rentals in the background breaks it. The car might be the right car. The photo says row.

Shoturo keeps Boutique Cars Miami's vehicle and drops the row, so the listing matches the name.""",
    ),
    29: (
        "Miami Life Cars with trash cans in the lifestyle shot",
        """MLC is selling a lifestyle. Lifestyle dies when the photo is a side street with trash cans. Guests came for the life and got the alley.

Shoturo keeps the MLC car and changes the scene so the listing is the lifestyle you already wrote in the copy.""",
    ),
    30: (
        "Rushing: a new Florida car and yesterday's return photo",
        f"""Rushing turns cars. A new unit, or a car that came back last night, goes live with the return photo because the photographer is not on the calendar until later.

Shoturo uses that real car photo and makes a Turo-ready listing image so the car does not sit, and the gallery is not yesterday's dirt.

Carlos does this across 15 Miami cars: {CARLOS}""",
    ),
    31: (
        "NexGen Luxe copy, 2018 lot photos",
        """NexGen Luxe reads like a future fleet. A lot of Miami "luxe" sites still show 2018 Craigslist light: dirty concrete, mixed inventory, no night between cars.

Shoturo keeps NexGen's actual car and gives the listing a scene that matches the name on the site.""",
    ),
    32: (
        "Sunset Exotics without a sunset in the file",
        """Sunset Exotics implies a time of day most shops never wait for. The files are usually midday lot. Guests feel the name lying.

Shoturo cannot wait for 6:30 with you. It can take the real Sunset car and get it off the stained concrete so the listing is not the lot.""",
    ),
    33: (
        "Kristin: Lou La Vie is not a generic shop. The lot photo is",
        """Lou La Vie is not a generic Miami exotic shop. A generic lot photo is a worse mismatch here than it is for the shops that are generic. The car deserves the brand. The parking stripe does not.

Shoturo keeps Lou La Vie's vehicle and changes the stripe so the listing looks like the company Kristin is already running.""",
    ),
    34: (
        "People search Miami Exotic Cars, then judge the thumbnail",
        """People search the name, then they judge the thumbnail. If that file is the last place the car was parked, the search was wasted.

Shoturo takes the Miami Exotic Cars photo you have of that unit and turns it into a listing image that can hold the search.""",
    ),
    35: (
        "AGEMBRAND ops uploads beating the brand folder",
        """AGEMBRAND reads like a label. Labels break when ops uploads beat the brand folder and a working photo goes on the site. Support already knows which images make you wince.

Shoturo keeps the real AGEMBRAND car from that ops file and makes a listing image that can live next to the brand.""",
    ),
    36: (
        "I95 Exotics: highway name, warehouse photo",
        """I95 is a Florida logistics name. Guests still want the car to look like a weekend, not a shoulder or a warehouse. The photo from pickup does the second thing.

Shoturo keeps the I95 car and builds a listing scene that is the weekend, not the warehouse.""",
    ),
    37: (
        "Eddy: the Archie's car sitting on a garage shot",
        f"""Eddy, you are close to the cars. That also means the photo is whatever happened between returns. A car sits, or it goes live with the garage, because you do not want that file on Turo.

Shoturo keeps Archie's actual car and cleans the scene so the listing can go up without waiting on a full shoot.

Carlos's 15-car Miami feed is the same job at a slightly larger scale: {CARLOS}""",
    ),
    38: (
        "WS Auto looking like every other NW Miami lot",
        """WS Auto is easy to scroll past if the first image looks like every other NW Miami lot. You already know the photo you hesitate to crop.

Shoturo keeps that WS car and changes the lot so the site has a reason to stop the scroll.""",
    ),
    39: (
        "Jason: a Rovou car live with a photo you would not send a client",
        """Jason, Rovou is a name people remember. A photo you would not send a client still going live makes the site feel like a holding page.

Shoturo takes that real Rovou car and makes the listing image you would actually send, without waiting on a full production day.""",
    ),
    40: (
        "Alpha Exotics: the listing that loses the first image",
        """Alpha's Gmail is the photo inbox. The shops that win the click usually win the first image. A driveway file on a good car is how Alpha loses a click it already paid to get.

Shoturo keeps Alpha's car and turns that driveway file into a listing photo.""",
    ),
    41: (
        "VIP Miami Auto and the we-needed-it-live-today shot",
        """VIP Miami Auto has a Gmail that gets "we needed it live today." The photo that goes up is the driveway. Guests then ask if the car is as clean as the listing, and half the time the answer is about the photo.

Shoturo keeps the real VIP car and replaces the driveway so the listing is not creating that question.""",
    ),
    42: (
        "Drive Autohouse photos doing sales and rental at once",
        """Autohouse photos do double duty, sales and rental, and get neglected on both. A VIN sits on the site with the intake three-quarter from the day it arrived.

Shoturo keeps Drive Autohouse's actual car and makes a listing image from that intake file, so the public photo is not still day-one in the stall.""",
    ),
    43: (
        "Liv Exotic: the listing you would not send a friend",
        """Liv is small enough that the photos are the brand. There is a listing you would not send a friend. That listing is still live.

Shoturo keeps Liv's car and changes the scene so the public photo is one you would actually send.""",
    ),
    44: (
        "Apex 561: mailboxes and neighboring driveways",
        """South Florida 561 lots are residential. Public photos pick up mailboxes and the neighbor's driveway. Guests notice. The car did not need that.

Shoturo keeps the Apex car and drops the driveway, so the listing is the unit, not the street.""",
    ),
    45: (
        "Flex grew faster than the photos",
        """Flex's public emails shifted as the shop grew. Photos lag the same way: new cars, old lot files, a thumbnail fighting every shop that obsesses over galleries.

Shoturo keeps the Flex car you already photographed and turns it into a listing image that can fight those galleries.""",
    ),
    46: (
        "Velocity already asks for license files. The car photos should match",
        f"""Velocity makes people email license and insurance to info@. The bar for files is high. Public car photos with another customer's bumper in them do not match that bar. LA guests compare you to every Beverly Hills thumbnail.

Shoturo keeps Velocity's car and removes the lot, so the site is as careful as the intake.

A Miami host running 15 Turo cars has the same consistency problem: {CARLOS}""",
    ),
    47: (
        "777 in LA and Vegas, photos from wherever the car was that afternoon",
        """777 runs two cities. Photos get taken wherever the car is that afternoon, then reused. Vegas looks like a warehouse. LA looks like a different company. Guests feel the split.

Shoturo keeps the real 777 car and gives both sites a listing scene, so Robertson and Highland are not fighting each other in the grid.""",
    ),
    48: (
        "DT Exotics selling the Strip with an industrial-park photo",
        """DT Exotics sells the Strip. A lot of the photography is still the park off the 15. Bachelor-party traffic books off the photo. The warehouse is doing the selling.

Shoturo keeps DT's actual car and puts the listing in a scene that matches the Strip pitch.""",
    ),
    49: (
        "VSSR cars moving at 2am. Site photos from last year",
        """A 24/7 Vegas desk moves cars at 2am. The site photos do not. Peak weekend traffic is looking at a file from the last time someone had daylight.

Shoturo takes the photo VSSR can actually get of that car and makes a listing image, so the site can move as fast as the desk.""",
    ),
    50: (
        "LVC: the photo you hesitated to attach to a quote",
        """lvcexotics@gmail.com gets "can you send pics" at the worst time. The file you have is the parking-lot original. You hesitate, then send it anyway.

Shoturo keeps the LVC car in that file and turns it into the picture you meant to send.""",
    ),
    51: (
        "Gotham adding a car from a Teaneck delivery photo",
        f"""Gotham has twenty years. A hero car still goes on the site with a Teaneck parking stripe when it was added from a delivery photo. The brand is not that stripe.

Shoturo keeps Gotham's actual car and takes the stripe out, so the fleet page matches the name on the door.

A 15-car Miami Turo host has the same "feed vs lot" problem: {CARLOS}""",
    ),
    52: (
        "AAXOTICS: a Montauk photo and a lot photo in the same grid",
        """You deliver NY, NJ, CT, the Hamptons. Cars sit in different places. The website still needs one standard. A Montauk delivery photo next to a lot photo looks like two companies.

Shoturo keeps the AAXOTICS car from whichever photo you have and builds a listing image that can live in one grid.""",
    ),
    53: (
        "Modus mixing Sprinter energy and Huracan energy",
        """Modus sits between chauffeur and exotic. The photography often leans hotel curb even when the product that week is a supercar. The grid feels mixed. Guests feel it.

Shoturo keeps the actual Modus car and puts it in a listing scene that matches what you are selling that week.""",
    ),
    54: (
        "Royal International: a Ferrari photographed at the porte-cochere",
        f"""You deliver to MCO and the parks. Handoffs happen in Terminal parking and hotel drives. If that photo goes on the site, the Ferrari is advertising the porte-cochere.

Shoturo keeps Royal International's car and takes the terminal out of the listing.

Carlos's Miami Turo feed is a look at a fleet that does not let the lot win: {CARLOS}""",
    ),
    55: (
        "Axel's car grid next to jets and yachts",
        """Axel sells cars, jets, yachts. The car photos have to hold up next to the other two. A Urus on a West Loop garage wall does not.

Shoturo keeps Axel's car and changes the garage so the exotic grid can sit next to the rest of the brand.""",
    ),
    56: (
        "CHI Exotic's daily-rate grid with a Marketplace C8 thumbnail",
        """CHI Exotic lists daily rates in a simple grid. That only works if the thumbnail does not look like a Facebook Marketplace C8. A tight team skips the shoot when the calendar fills. The grid still goes live.

Shoturo keeps that Chicago car and turns the file you have into a listing thumbnail the rate can sit under.""",
    ),
    57: (
        "Houston exotic shops competing with Dallas on the first image",
        """Houston shops compete with Dallas on Instagram whether they want to or not. The photos are the fight. A car going out on lot lights is already behind.

Shoturo keeps Royal Exotics' actual vehicle and makes a listing image that can enter that fight.""",
    ),
    58: (
        "Pacific Luxe reads boutique. A shared-driveway Porsche does not",
        f"""The Santa Monica contact page is boutique, text first, not a call center. A Porsche photographed in a shared driveway undoes that in one file.

Shoturo keeps Pacific Luxe's car and drops the driveway, so the listing matches the way you already talk on the site.

Same consistency job as a 15-car Miami host: {CARLOS}""",
    ),
    59: (
        "MTB photographing cars when there is time, which is the worst light",
        """MTB is a real shop on Carpenter Fwy. Real shops photograph cars when there is time: frontage road, hard sun, other inventory. A listing then underperforms and people look at the rate first.

Shoturo keeps the MTB car from that file and builds a listing photo, so the first look is the car, not the frontage.""",
    ),
    60: (
        "Roma quotes at 9pm with a fluorescent Urus",
        """bookings@ gets "got any pics of the Urus?" at 9pm. The file is fluorescent showroom. You send it because that is what exists.

Shoturo keeps Roma's Urus in that file and turns it into a listing-quality image, so the quote is not carrying the ceiling lights.""",
    ),
    61: (
        "Apex Scottsdale shooting at noon because the car is free then",
        """Phoenix light is either perfect or brutal. The car is free at noon, so that is the photo. Reservations then send guests a return shot from a garage.

Shoturo keeps Apex's real car and builds a listing image from the file you have, so noon and the garage are not doing the selling.""",
    ),
    62: (
        "Vertex sending the same three lot photos with every quote",
        """sales@ attaches the same three photos to every quote. If those files include other inventory, you are selling the lot.

Shoturo keeps the Vertex car in those three files and turns them into listing photos, so the quote is about the unit.""",
    ),
    63: (
        "Elite Tampa: a car on the site with shop lights, before bachelor weekend",
        """Tampa inventory turns for events. A car hits the site with shop lights because the shoot missed the window. Bachelor weekend still comes.

Shoturo keeps Elite's car from that shop file and makes a listing photo that can go up before the weekend, not after.""",
    ),
    64: (
        "Seattle Exotic listing in Renton gray against LA thumbnails",
        f"""Renton light is gray more days than not. Guests still compare you to LA shops. Waiting for a clear day means waiting. Listing anyway means a wet industrial park in the thumbnail.

Shoturo keeps the Seattle Exotic car and builds a listing scene that is not the park, so the gray day is not the whole story.

A Miami host with 15 cars has the same "feed vs wherever the car was" problem: {CARLOS}""",
    ),
    65: (
        "SD Exotic: yacht photos win. Car photos get the leftover time",
        """You sell cars and yachts. The yacht photos usually win. The car photos get leftover time. A Lambo on a marina parking stripe is the leftover.

Shoturo keeps SD Exotic's car and fixes the lot so the car grid can keep up with the yachts.""",
    ),
    66: (
        "La Jolla on the address. Any San Diego industrial court in the photo",
        """Torrey Pines is a location people pay for. A photo that looks like any San Diego industrial court wastes it. Quotes go out with a phone photo from the last return.

Shoturo keeps Rent Exotics' car and changes the court, so the listing can use the location you already paid to be in.""",
    ),
    67: (
        "Pablo: the host who adds a car Wednesday when you are in another city",
        f"""You shoot Turo cars in Tampa, Miami, and Phoenix. A host adds a car Wednesday. You are in another city. They publish a driveway photo. That listing then sits next to the cars you already shot for them.

Shoturo is what that host uses on the driveway file: the real car stays, the driveway goes, the feed does not fight your work.

Carlos in Miami runs 15 cars and has to refresh without a shoot on every unit: {CARLOS}""",
    ),
    68: (
        "Kenneth: hosts who hit publish with the garage still in the frame",
        """You are on Turo's photographer list. The failure mode is not your shoot. It is the host who cannot book you this week and still hits publish with the garage in the frame. That listing competes with the cars you already photographed.

Shoturo is how that host gets the garage out of a real car photo so the live gallery is not the garage.""",
    ),
    69: (
        "Cyrus: leftover listings that make the whole category look sloppy",
        """Hosts in your area already have your email. The ones who will not wait still go live. Those leftover listings make every car in the search look sloppy, including the ones you shot.

Shoturo takes their real car and replaces the leftover driveway so the search result next to your work is not the leftover.""",
    ),
    70: (
        "Chris: a Mac.com inbox and a host who will list tonight",
        """Hosts who email a Mac.com address usually care about files. The ones who still list tonight do not wait. They have a driveway photo and a live listing by morning.

Shoturo is the edit on that driveway file. The car stays theirs. The driveway does not make it to Turo.""",
    ),
    71: (
        "Ed: the iPhone shot they already listed",
        """Hosts send iPhone shots after the car is already live. The problem is not getting them to book you next time. The problem is the file that is already the listing.

Shoturo keeps that real car and turns the iPhone shot into a listing image so the live gallery is not the iPhone shot.""",
    ),
    72: (
        "Shawn: Saturday is booked. The new car is already in the driveway",
        """Midweek inventory: host adds a car, you are Saturday, the listing still goes up. The driveway is now the product.

Shoturo is the step between "book Shawn" and "publish the driveway." Same car. Driveway gone.""",
    ),
    73: (
        "Yasar: the folder of please-fix-this-I-already-listed-it",
        """If you have a folder of "please fix this, I already listed it," that folder is the problem. The car is live. The photo is the driveway. They want you to rescue a file you did not shoot.

Shoturo is the rescue on that file: real car, listing scene, so the live page is not waiting on unpaid retouching.""",
    ),
    74: (
        "Bernice: hosts who treat photography as optional until the car does not book",
        """Your Turo hosts who treat photography as a real line item will keep booking you. The ones who treat it as optional still publish. Their thumbnail then sits in the same search as your work, and they blame "photos" when it does not book.

Shoturo is what those hosts use on the optional photo so the thumbnail is not the reason.""",
    ),
    75: (
        "Chase: the cheap version already exists. It is the phone photo",
        """The cheap version of a Turo gallery already exists. They publish the phone photo. That listing is live next to yours.

Shoturo is the other path for that same phone photo: keep the car, lose the driveway, so the live gallery is not the phone photo.""",
    ),
    76: (
        "Ed Serecky: they will not wait. The listing still goes up",
        """You can tell hosts to wait. The ones who will not wait still list. The garage photo is what Turo shows.

Shoturo is the edit on the photo they were going to use anyway, so waiting or not, the garage is not the listing.""",
    ),
    77: (
        "Erik: Texas trucks photographed in the worst suburban light",
        """Texas hosts add trucks and SUVs constantly and photograph them in the worst suburban light. Then they ask you to swap a background on a file from their driveway.

Shoturo is that background job on their real truck, so the listing is not suburban noon, and you are not the emergency editor.""",
    ),
    78: (
        "Raymond: iPhone photos hitting the LLC inbox at night",
        """RS Photography is a studio inbox. Turo hosts still forward iPhone photos at night. The car is already the listing. They want the studio to save it.

Shoturo is the save on that iPhone file: same car, listing scene, so night forwards are not the studio's problem.""",
    ),
    79: (
        "Antoni: they need a reason not to publish the garage shot",
        """Hosts who only want professional files still need something for the night they list anyway. Right now that something is the garage shot.

Shoturo is the something: the real car, not the garage, so "professional files only" does not lose to a 9pm publish.""",
    ),
    80: (
        "Tom: the driveway listing is what sits next to your shoot",
        """The driveway listing is what actually sits next to your Turo work. It does not look like your shoot. It looks like a driveway. Guests still compare.

Shoturo takes that driveway file and keeps the car, so the neighbor listing is not a driveway.""",
    ),
    81: (
        "Guido: leftover listings next to booked calendars",
        """If you already have more Turo work than you want, the leftover listings still go live. They make the category look sloppy.

Shoturo is for those leftover real cars: listing scene instead of leftover driveway, so the category next to your booked work is not the leftover.""",
    ),
    82: (
        "Carlos Ramos: Miami hosts and parking-garage light",
        f"""Miami hosts add cars constantly and photograph them in parking garages. The good hosts wait for you. The rest are live on Turo with concrete and fluorescent lights, in the same city your listings are in.

Shoturo takes the garage file of their real car and gets the concrete out, so Miami search is not all garage.

A 15-car Miami host dealing with that at fleet scale: {CARLOS}""",
    ),
    83: (
        "Brook: they list first and shoot later. Week one is already live",
        """Hosts who list first and shoot later give Turo a week of the wrong gallery. Week one is when people click.

Shoturo is the week-one gallery from the photo they already have of the car, so "shoot later" is not "look like a driveway until Brook arrives." """,
    ),
    84: (
        "Jimin: noon in a driveway vs a photographer who cares about shutter speed",
        """A host who shoots at noon in a driveway will never match someone who cares about shutter speed. They still publish. That noon photo is the listing.

Shoturo keeps their real car and gets noon-driveway out of the listing, so your work is not sitting next to noon-driveway.""",
    ),
    85: (
        "John: they publish, underperform, then call the studio",
        """hello@johnybaldwin.com gets the call after the listing underperforms. The underperformance started with the photos they already posted.

Shoturo is those first photos: the real car, a listing scene, so the studio call is not a rescue of a live garage gallery.""",
    ),
    86: (
        "Pablo (yahoo): three cities, a host listing in the one you are not in",
        """Tampa, Miami, Phoenix. A host lists in the city you are not in this week. They still have a car. They still have a phone photo.

Shoturo is that phone photo turned into a listing of the real car, so the city you are not in does not go live as a garage.""",
    ),
    87: (
        "Evan: photography as optional until the car does not book",
        """Hosts who treat photography as optional still list. They treat it as required after the car does not book. The optional photo is already the listing.

Shoturo is the optional photo done as a listing of the real car, so "optional" is not a garage thumbnail.""",
    ),
    88: (
        "Tomas: you told them not to use that photo. They used it",
        """You have told a host not to use a photo. They used it anyway. That file is Turo now.

Shoturo is what that file becomes: same car, not the photo you told them to kill, so "don't use that" has somewhere to go besides the live listing.""",
    ),
    89: (
        "Dave: hosts who will not book Legacy Images this week",
        """Some hosts will not book Legacy Images this week and will still list the car. They exist. Their garage photo is what Turo shows next to a studio gallery.

Shoturo keeps their real car and builds a listing from that file, so the unbooked week is not a garage week.""",
    ),
    90: (
        "Jahshua: can you make this iPhone photo work",
        """iPhone photos with "can you make this work" are editing labor on a car you did not shoot, often already live.

Shoturo is that labor on their file: real car, listing scene, so the iCloud inbox is not the emergency retouch desk.""",
    ),
    91: (
        "Jed: rescue a listing with files you did not make",
        """Turo hosts pay you to shoot. They also ask you to rescue a listing with files you did not make. That rescue is a different job.

Shoturo is the rescue job: their real car, listing scene, from the files they already have.""",
    ),
    92: (
        "Sid: two photos from a parking garage, already the gallery",
        """Some hosts list a car with two photos from a parking garage. Those two photos are the market. Your full gallery sits next to them.

Shoturo takes those two real-car files and gets the garage out, so the two-photo listing is not a garage listing.""",
    ),
    93: (
        "Katie: they list first. That first gallery is what people click",
        """Hosts who list first give Turo a first gallery that is not Katie Fisher Photography. People click that first gallery.

Shoturo is the first gallery from the car they already photographed, so listing first is not driveway first.""",
    ),
    94: (
        "Timothy: production is not on the calendar. The listing is",
        """tkwongdesigns reads like production. Turo hosts still treat production as optional. Their live listings are the problem. The car is on the calendar. Design is not.

Shoturo is the listing from the photo they have of that car, so optional production is not a live driveway.""",
    ),
    95: (
        "Ryan: a garage photo that teaches the next host photography is optional",
        """A host who goes live with a garage photo teaches the next host that photography is optional. That listing sits in the same search as yours.

Shoturo takes that garage file of their real car and gets the garage out, so the lesson in search is not "optional." """,
    ),
    96: (
        "Amanda: three photos from the apartment garage, listed last night",
        """The host who listed last night with three photos from the apartment garage is already on Turo. They are not waiting for amandamariephoto.

Shoturo is those three photos of the real car, garage gone, so last night's listing is not the apartment.""",
    ),
    97: (
        "Jeremy: they will publish without you. The photos should not look like a crime scene",
        """Hosts will publish without you. The photos they use should not look like a crime scene in a driveway. Right now they often do, next to your work.

Shoturo keeps their car and takes the crime-scene driveway out of the listing.""",
    ),
    98: (
        "Jessica: week one of list-first is already the product",
        """If they list first, week one is the product. Week one is also when they did not have Jessica Shaw Photo yet.

Shoturo is week one from the real car they already have in camera, so list-first is not garage-first.""",
    ),
    99: (
        "SNK: leftover listings still live in the market you already own",
        """If SNK already owns Turo photography in the market, leftover listings are still live. Those leftovers are what search shows next to SNK work.

Shoturo is the leftover real car with a listing scene, so the market you own is not also the leftover driveway.""",
    ),
    100: (
        "Rod: they are going to post something. Right now it is a garage wall",
        """Hosts who will not wait are going to post something. Right now that something is a garage wall. That wall is on Turo next to the cars you shot.

Shoturo is the something that is still their real car, without the wall.""",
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
        body = body.strip() + "\n\n" + SIGN
        if "Shoturo" not in body and "Shoturo" not in subj:
            raise SystemExit(f"missing Shoturo id={i}")
        if SELL.search(subj) or SELL.search(body):
            raise SystemExit(f"sell-voice in id={i}: {SELL.search(subj) or SELL.search(body)}")
        if SLOP.search(subj) or SLOP.search(body):
            raise SystemExit(f"slop phrase in id={i}: {SLOP.search(subj) or SLOP.search(body)}")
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
    heads = [b[:80] for b in bodies]
    if len(set(heads)) != 100:
        raise SystemExit("duplicate body openings")

    carlos_ids = [r["id"] for r in rows if "27374628" in r["body"]]
    if not (12 <= len(carlos_ids) <= 22):
        raise SystemExit(f"unexpected Carlos mention count={len(carlos_ids)} ids={carlos_ids}")

    with OUT_CSV.open("w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=list(rows[0].keys()))
        w.writeheader()
        w.writerows(rows)
    OUT_JSON.write_text(json.dumps(rows, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"wrote {len(rows)} emails -> {OUT_CSV.relative_to(ROOT)}")
    print(f"Carlos example in {len(carlos_ids)} emails: {carlos_ids}")


if __name__ == "__main__":
    main()
