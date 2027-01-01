# Asset credits and source notes

Otherworld is an independent project and is not affiliated with, endorsed by, or sponsored by NASA or JPL. NASA names are used only to identify image sources. No NASA insignia, logotype, or other identifier is used. Source and license notes do not guarantee that every use is legally cleared.

## Planet surface textures

The following local equirectangular maps are from the Solar System Scope texture pack. The pack page labels it **Creative Commons Attribution 4.0 International (CC BY 4.0)** and permits adaptation and commercial use with attribution. Attribution: “Planet textures by Solar System Scope” with a link to the source and license. The source notes that some unmapped regions are filled with fictional terrain and that colors are adjusted; these are visual assets, not authoritative surface data.

| Local asset | Source page and asset |
| --- | --- |
| `assets/textures/2k_mercury.jpg` | [Mercury texture](https://www.solarsystemscope.com/textures/download/2k_mercury.jpg) |
| `assets/textures/2k_venus_surface.jpg` | [Venus surface texture](https://www.solarsystemscope.com/textures/download/2k_venus_surface.jpg) |
| `assets/textures/2k_earth_daymap.jpg` | [Earth day map](https://www.solarsystemscope.com/textures/download/2k_earth_daymap.jpg) |
| `assets/textures/2k_earth_nightmap.jpg` | [Earth night map](https://www.solarsystemscope.com/textures/download/2k_earth_nightmap.jpg) |
| `assets/textures/2k_earth_clouds.jpg` | [Earth clouds map](https://www.solarsystemscope.com/textures/download/2k_earth_clouds.jpg) |
| `assets/textures/2k_mars.jpg` | [Mars texture](https://www.solarsystemscope.com/textures/download/2k_mars.jpg) |
| `assets/textures/2k_jupiter.jpg` | [Jupiter texture](https://www.solarsystemscope.com/textures/download/2k_jupiter.jpg) |
| `assets/textures/2k_saturn.jpg` | [Saturn texture](https://www.solarsystemscope.com/textures/download/2k_saturn.jpg) |
| `assets/textures/2k_uranus.jpg` | [Uranus texture](https://www.solarsystemscope.com/textures/download/2k_uranus.jpg) |
| `assets/textures/2k_neptune.jpg` | [Neptune texture](https://www.solarsystemscope.com/textures/download/2k_neptune.jpg) |

The complete source page and CC BY 4.0 terms are at [Solar System Scope: Textures](https://www.solarsystemscope.com/textures/) and [Creative Commons BY 4.0](https://creativecommons.org/licenses/by/4.0/).

## Planet panel images

These local photographs/composites come from NASA's Image and Video Library. Credit lines below follow the NASA image records and the linked NASA detail pages. Images are presented factually, without NASA branding or an endorsement claim.

| Local asset | NASA image and credit |
| --- | --- |
| `mercury-globe.jpg` | Rendered from `assets/textures/2k_mercury.jpg` by Solar System Scope (CC BY 4.0); modified: projected onto a shaded sphere |
| `assets/photos/venus.jpg` | [Global view of Venus from Magellan, Pioneer, and Venera data](https://images.nasa.gov/details/S91-50688) — NASA/JPL; simulated hues are based on Venera 13/14 color imagery |
| `assets/photos/earth.jpg` | [Blue Marble 2012](https://images.nasa.gov/details/GSFC_20171208_Archive_e001386) — NASA/NOAA/GSFC/Suomi NPP/VIIRS/Norman Kuring |
| `mars-globe.jpg` | Rendered from `assets/textures/2k_mars.jpg` by Solar System Scope (CC BY 4.0); modified: projected onto a shaded sphere |
| `assets/photos/jupiter.jpg` | [First Close-up Image of Jupiter from Voyager 1](https://images.nasa.gov/details/PIA00029) — NASA/JPL |
| `assets/photos/saturn.jpg` | [Voyager 1 photograph of Saturn](https://images.nasa.gov/details/ARC-1980-AC80-7003) — NASA Ames Research Center / Voyager 1 |
| `assets/photos/uranus.jpg` | [Uranus as seen by NASA Voyager 2](https://images.nasa.gov/details/PIA18182) — NASA/JPL-Caltech |
| `assets/photos/neptune.jpg` | [Neptune from Voyager 2](https://images.nasa.gov/details/PIA01492) — NASA/JPL |

NASA's [media usage guidelines](https://www.nasa.gov/nasa-brand-center/images-and-media/) state that NASA media is generally not subject to copyright in the United States, while warning that third-party copyrighted material on NASA sites may require separate permission. Review the individual NASA page and current guidelines for a proposed use; NASA's publication of an item is not itself a license from a third party.

## Earth boundaries and time zones

- `assets/data/ne_110m_admin_0_countries.geojson` is Natural Earth 1:110m Admin 0 country-boundary data, from pinned revision [`9380cca`](https://github.com/nvkelso/natural-earth-vector/tree/9380cca83db5f9aef52d5e762765100745f84b27). Natural Earth data is public domain; see the included `assets/data/natural-earth-license.md` and [Natural Earth terms](https://www.naturalearthdata.com/about/terms-of-use/).
- `assets/data/raw-time-zones.json` is the country/IANA-zone mapping snapshot from [`@vvo/tzdb`](https://github.com/vvo/tzdb/tree/b2dba495984e928f10ecb13906940e6e1d88d481), under MIT; the included `assets/data/tzdb-MIT-LICENSE.txt` contains its license. Wall clocks are formatted using the browser's IANA `Intl.DateTimeFormat` time-zone database, including its DST rules.

The solar-system paths and planet-size comparisons are visualization approximations. Planet local solar time is an estimate from the modeled rotation and orientation; only Earth country clocks are civil times.

The rotation-rate/prime-meridian constants use the IAU Working Group on Cartographic Coordinates and Rotational Elements' [2015 report](https://doi.org/10.1007/s10569-017-9805-5); rotation periods and axial obliquities are cross-checked against NASA GSFC's [planetary fact sheet](https://nssdc.gsfc.nasa.gov/planetary/factsheet/). Pole azimuths are simplified in the visualization, so non-Earth local solar times are estimates rather than ephemeris-grade orientation calculations.

## Sun, Moon and Titan
`sun.jpg` and `moon-globe.jpg` are rendered from Solar System Scope `2k_sun.jpg` / `2k_moon.jpg` (CC BY 4.0), projected onto a sphere. `titan-globe.jpg` is a procedural illustration made for this site's 3D globe. The Moon and Titan information panels use the spacecraft images listed below, not these rendered globe maps.

## Maps for the 3D small bodies
`moon-map.jpg` (Solar System Scope, CC BY 4.0, resized). `io-map.jpg`, `ganymede-map.jpg`, `phobos-map.jpg`, `deimos-map.jpg`, `pluto-map.jpg` and matching `*-globe.jpg` are resized/projected from https://github.com/CelestiaProject/CelestiaContent: Io CC BY 4.0 (ItzImcool, AstroChara, NASA/JPL and others), Ganymede CC BY 3.0 (A. Anpilogov, NASA/JPL, B. Jónsson, B. Swift), Phobos CC BY 3.0 (A. Anpilogov, P. Stooke), Deimos CC0 (P. Stooke), Pluto CC BY-NC-SA 3.0 (A. Anpilogov, non-commercial only). Europa, Callisto and Titan 3D maps remain procedural illustrations made for this site; their information-panel images are the spacecraft captures credited below. `sun.jpg` and `sun-map.jpg` are now rendered/resized from Solar System Scope `2k_sun.jpg` (CC BY 4.0).

## Pluto (current)
`pluto-globe.jpg`: New Horizons enhanced-color image, NASA/JHUAPL/SwRI. `pluto-map.jpg`: that image projected onto the near hemisphere; the other hemisphere is from CelestiaContent `pluto.jpg` (Askaniy Anpilogov, CC BY-NC-SA 3.0), recoloured.

## Asteroid belt
The asteroid-belt and Kuiper-belt dots are generated distribution visualizations, not photographs or the measured positions of individual objects. Clicking the asteroid-belt label opens a representative real asteroid image, not a photograph of the belt:

| Local asset | NASA image and credit |
| --- | --- |
| `assets/photos/eros.jpg` | [Large Crater on Eros, PIA02481](https://images.nasa.gov/details/PIA02481) — captured by NEAR Shoemaker on 2000-06-10; NASA's asset metadata lists NASA/JPL/JHUAPL. |

NASA's [asset metadata](https://images-assets.nasa.gov/image/PIA02481/metadata.json) identifies the subject, date, and credit; the local JPEG was downloaded from [NASA's image asset](https://images-assets.nasa.gov/image/PIA02481/PIA02481~orig.jpg). No NASA logo or endorsement is implied. NASA's published guidance describes its content as generally not copyrighted in the United States but warns that third-party material may require separate permission. This is not a legal clearance, particularly under Korean law; verify the live asset notices and obtain qualified Korean legal advice before relying on a legal conclusion or commercial reuse.

## Small-body information-panel images
These local images are authentic spacecraft observations or observation-based color composites. The panel links each image's NASA record and shows its title and credit. Europa is explicitly presented as two natural-/false-color views, and Titan as a natural-color composite; these are not claimed to be unprocessed frames. These replace the earlier site-made illustrations in the information panels only; the 3D globe maps above are separate assets.

| Local asset | NASA record / metadata | Image title and credit |
| --- | --- | --- |
| `assets/photos/moon-galileo.jpg` | [PIA00405](https://images.nasa.gov/details/PIA00405) · [metadata](https://images-assets.nasa.gov/image/PIA00405/metadata.json) | Earth Moon — Galileo image captured 1992-12-07; NASA/JPL/USGS. |
| `assets/photos/phobos-mro.jpg` | [PIA10368](https://images.nasa.gov/details/PIA10368) · [metadata](https://images-assets.nasa.gov/image/PIA10368/metadata.json) | Phobos from 6,800 Kilometers Color — Mars Reconnaissance Orbiter/HiRISE; NASA/JPL-Caltech/University of Arizona. |
| `assets/photos/deimos-mro.jpg` | [PIA11826](https://images.nasa.gov/details/PIA11826) · [metadata](https://images-assets.nasa.gov/image/PIA11826/metadata.json) | Martian Moon Deimos in High Resolution — NASA/JPL-Caltech/University of Arizona. |
| `assets/photos/io-galileo.jpg` | [PIA02308](https://images.nasa.gov/details/PIA02308) · [metadata](https://images-assets.nasa.gov/image/PIA02308/metadata.json) | Global image of Io true color — NASA/JPL/University of Arizona. |
| `assets/photos/europa-galileo.jpg` | [PIA00502](https://images.nasa.gov/details/PIA00502) · [metadata](https://images-assets.nasa.gov/image/PIA00502/metadata.json) | Natural and False Color Views of Europa — two Galileo views; NASA/JPL/DLR. |
| `assets/photos/ganymede-galileo.jpg` | [PIA00716](https://images.nasa.gov/details/PIA00716) · [metadata](https://images-assets.nasa.gov/image/PIA00716/metadata.json) | Ganymede Color Global — natural-color Galileo view; NASA/JPL. |
| `assets/photos/callisto-galileo.jpg` | [PIA03456](https://images.nasa.gov/details/PIA03456) · [metadata](https://images-assets.nasa.gov/image/PIA03456/metadata.json) | Global Callisto in Color — NASA/JPL/DLR. |
| `assets/photos/titan-cassini.jpg` | [PIA06230](https://images.nasa.gov/details/PIA06230) · [metadata](https://images-assets.nasa.gov/image/PIA06230/metadata.json) | Cassini View of Titan: Natural Color Composite — NASA/JPL/Space Science Institute. |

NASA's media reuse guidance and asset-level notices should be reviewed for the specific intended use; NASA generally does not claim copyright in its own media but third-party contributions can carry separate rights. No NASA endorsement is implied. This is not a legal clearance under Korean law; seek qualified Korean legal advice for a definitive assessment, especially for commercial reuse.
