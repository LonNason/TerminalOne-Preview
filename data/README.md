# Terminal 1 location catalog (v2)

50,990 distinct selectable labels covering all 50 states and DC. Ten JSON parts contain [City/State label, latitude, longitude]. No ZIP codes. The old postal-derived list is no longer the active catalog.

Sources:
- [2025 US Census Gazetteer places](https://www2.census.gov/geo/docs/maps-data/data/gazetteer/2025_Gazetteer/2025_Gaz_place_national.zip): 32,054 records retained (incorporated and Census-designated places, 50 states + DC, county-only consolidated entities excluded; common city names normalized for consolidated governments; Louisville city/metro duplicate reduced to the city). Coordinates are Census representative internal points, not exact pickup addresses.
- [USGS GNIS populated places](https://prd-tnm.s3.amazonaws.com/StagedProducts/GeographicNames/Topical/PopulatedPlaces_National_Text.zip): 18,936 additional official current populated-place names matched against the historic user list using normalized city/state keys. GNIS supplies the coordinates. For multiple possible GNIS matches, the historical approximate coordinate is used to select the nearest within 40 miles; otherwise ambiguous unmatched entries are omitted. No unmatched legacy postal names, institutions or organization entries are copied.

Census names shared by distinct places within the same state retain disambiguators using a county when reliably available and a Census identifier otherwise. The catalog is not exhaustive for tiny communities and does not certify address-level precision. Exact city names are ranked ahead of partial or substring matches; each nonblank field requires dropdown selection. Future dispatch data must preserve advertised and confirmed pickup/delivery locations independently.
