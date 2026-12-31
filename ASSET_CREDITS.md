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
`sun.jpg` and `moon-globe.jpg` are rendered from Solar System Scope `2k_sun.jpg` / `2k_moon.jpg` (CC BY 4.0), projected onto a sphere. `titan-globe.jpg` is a procedural illustration made for this site.

## Maps for the 3D small bodies
`moon-map.jpg` (Solar System Scope, CC BY 4.0, resized). `io-map.jpg`, `ganymede-map.jpg`, `phobos-map.jpg`, `deimos-map.jpg`, `pluto-map.jpg` and matching `*-globe.jpg` are resized/projected from https://github.com/CelestiaProject/CelestiaContent: Io CC BY 4.0 (ItzImcool, AstroChara, NASA/JPL and others), Ganymede CC BY 3.0 (A. Anpilogov, NASA/JPL, B. Jónsson, B. Swift), Phobos CC BY 3.0 (A. Anpilogov, P. Stooke), Deimos CC0 (P. Stooke), Pluto CC BY-NC-SA 3.0 (A. Anpilogov, non-commercial only). Europa, Callisto and Titan images are procedural illustrations made for this site. `sun.jpg` and `sun-map.jpg` are now rendered/resized from Solar System Scope `2k_sun.jpg` (CC BY 4.0).

## Pluto (current)
`pluto-globe.jpg`: New Horizons enhanced-color image, NASA/JHUAPL/SwRI. `pluto-map.jpg`: that image projected onto the near hemisphere; the other hemisphere is from CelestiaContent `pluto.jpg` (Askaniy Anpilogov, CC BY-NC-SA 3.0), recoloured.
