# Images

Drop photos into this folder with these exact names and they appear on the site automatically.
Until a file exists, the page shows a hatched placeholder with the filename.

| File | Where it shows | Suggested size | Suggested subject |
|---|---|---|---|
| `hero.mp4` | Full-screen top banner video (muted, loops; the pause button appears once it loads) | 1920 × 1080, MP4 (H.264), ideally under 10 MB | Nanti vehicles on Accra roads |
| `hero.jpg` | Still shown while the video loads, or if there is no video | 1920 × 1080 | A frame from the video |
| `service-1.jpg` | Services carousel + Services page · Organizations | 1600 × 1200 (landscape) | Staff boarding a Nanti bus |
| `service-2.jpg` | Services carousel · Charter & events | 1600 × 1200 (landscape) | Bus at a wedding or event |
| `service-3.jpg` | Services carousel · Last-mile delivery | 1600 × 1200 (landscape) | Dispatch rider with a pharmacy order |
| `service-4.jpg` | Services carousel · Fleet tracking | 1600 × 1200 (landscape) | Trotro / taxi with tracker |
| `service-5.jpg` | Services carousel · Work & pay | 1600 × 1200 (landscape) | Driver with a tricycle or motorbike |
| `vehicle-corolla.jpg` | Book a vehicle · Toyota Corolla | 1600 × 1000 | The actual car |
| `vehicle-prado.jpg` | Book a vehicle · Toyota Prado | 1600 × 1000 | The actual SUV |
| `vehicle-hiace.jpg` | Book a vehicle · Toyota Hiace | 1600 × 1000 | The actual minibus |
| `vehicle-sprinter.jpg` | Book a vehicle · Mercedes Sprinter | 1600 × 1000 | The actual van |
| `vehicle-coaster.jpg` | Book a vehicle · Toyota Coaster | 1600 × 1000 | The actual bus |
| `vehicle-coach.jpg` | Book a vehicle · Yutong Coach | 1600 × 1000 | The actual coach |
| `vehicle-elantra.jpg` | All vehicles page · Hyundai Elantra | 1600 × 1000 | The actual vehicle |
| `vehicle-camry.jpg` | All vehicles page · Toyota Camry | 1600 × 1000 | The actual vehicle |
| `vehicle-fortuner.jpg` | All vehicles page · Toyota Fortuner | 1600 × 1000 | The actual vehicle |
| `vehicle-landcruiser.jpg` | All vehicles page · Toyota Land Cruiser V8 | 1600 × 1000 | The actual vehicle |
| `vehicle-urvan.jpg` | All vehicles page · Nissan Urvan | 1600 × 1000 | The actual vehicle |
| `vehicle-rosa.jpg` | All vehicles page · Mitsubishi Rosa | 1600 × 1000 | The actual vehicle |
| `fleet.jpg` | Fleet owners card ("Know what your vehicle really earns") | 1920 × 1080 | Trotro or taxi owner with their vehicle / phone report |
| `partner-drivers.jpg` | Partner page · "Drive with Nanti" card | 1600 × 1200 | A Nanti driver beside their vehicle |
| `partner-business.jpg` | Partner page · "Work with Nanti" card | 1600 × 1200 | Business staff with a Nanti bus |
| `partner-drivers-1.jpg` | Partner page · Drivers · small photo | 1200 × 900 | A driver at the wheel |
| `partner-drivers-2.jpg` | Partner page · Drivers · large photo | 1600 × 1200 | A Nanti vehicle on the road |
| `partner-drivers-3.jpg` | Partner page · Drivers · photo beside "What you need" | 1600 × 1200 | Driver training |
| `partner-business-1.jpg` | Partner page · Businesses · small photo | 1200 × 900 | Staff boarding a Nanti bus |
| `partner-business-2.jpg` | Partner page · Businesses · large photo | 1600 × 1200 | Buses at an event |
| `partner-band.jpg` | Partner page · "We keep it moving" band | 1920 × 1080 | Accra traffic / Nanti fleet |
| `contact-cta.jpg` | Contact page · "Book a vehicle" card under the contact details | 1920 × 1080 | A Nanti vehicle and driver ready for a trip |
| `standard-1.png` | How we work · Vehicles | 720 × 720, transparent PNG | Shuttle and inspection checklist |
| `standard-2.png` | How we work · Crew | 720 × 720, transparent PNG | Steering wheel and training certificate |
| `standard-3.png` | How we work · Tracking | 720 × 720, transparent PNG | Shuttle position on a phone map |
| `standard-4.png` | How we work · Payments | 720 × 720, transparent PNG | Itemized trip quote |
| `standard-5.png` | How we work · Booking | 720 × 720, transparent PNG | WhatsApp chat and booking calendar |
| `standard-6.png` | How we work · Servicing | 720 × 720, transparent PNG | Service log and tools |

Photos are cropped to fill (`object-fit: cover`), so keep the subject near the centre.
To use `.png` or `.webp` instead, change the matching `src="images/…"` in `index.html`.
After adding photos, update each `alt` text in `index.html` to describe the actual picture.

The WhatsApp number for bookings and partner forms is set once in `config.js`.

Vehicle models, prices and photos are set in the `VEHICLES` list in `vehicle-data.js`; a model with id `x` uses `images/vehicle-x.jpg`.
Each model has its own page (`vehicle.html?id=x`) listing the actual cars under it, set in the `UNITS` list in the same file.
A car's photo is `images/vehicle-x-1.jpg`, `vehicle-x-2.jpg` and so on, in list order (1600 × 1000). Until it exists, the car shows the model photo.
The same photo shows on that car's page (`car.html?model=x&car=1`) and booking page.
A car's page shows every angle of that exact car, so customers know what will arrive (1600 × 1000 each):

| File | Angle |
|---|---|
| `vehicle-x-1.jpg` | Front |
| `vehicle-x-1-2.jpg` | Side |
| `vehicle-x-1-3.jpg` | Back |
| `vehicle-x-1-4.jpg` | Dashboard |
| `vehicle-x-1-5.jpg` | Seats |
| `vehicle-x-1-6.jpg` | Boot |

Each photo is captioned with its angle. Until a car has its own photos, the model photo shows with a "Sample photo" label.
Set each car's `plate` and `photosTaken` in `vehicle-data.js`; customers are told to check the plate when the car arrives.
