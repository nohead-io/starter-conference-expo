# Seed images

`pnpm seed` uploads these to the project's assets: a picture for each talk, workshop and walk, and a portrait of each speaker. Chosen 2026-12-24.

## Sessions

`sessions/<slug>.jpg`. Real maps and photographs, cropped to 3:2, at most 2000 pixels wide, JPEG at quality 82. All are in the public domain, under CC0, or have no known copyright restrictions. The credits are kept anyway.

| File | Picture | Made by, and where the scan comes from | Rights |
|---|---|---|---|
| `the-number-goes-in-the-corner-last.jpg` | [Admiralty Chart No 32, Falmouth Harbour](https://commons.wikimedia.org/wiki/File:Admiralty_Chart_No_32_Falmouth_Harbour,_Published_1927.jpg) | UK Hydrographic Office, 1927, corrected to 1953 | Public domain (expired Crown copyright) |
| `the-river-moves-the-sand-at-night.jpg` | [River Douro, from the North Atlantic Directory](https://commons.wikimedia.org/wiki/File:ROSSER(1869)_p0523_RIVER_DOURO.jpg) | W. H. Rosser, 1869. British Library | Public domain |
| `a-map-that-survives-your-pocket.jpg` | [Nouveau plan routier de la ville et faubourgs de Paris](https://commons.wikimedia.org/wiki/File:1780_Esnauts_and_Rapilly_Case_Map_of_Paris_-_Geographicus_-_Paris-esnautsrapilly-1780.jpg) | Esnauts and Rapilly, 1780. Scan given by Geographicus | Public domain |
| `the-route-is-what-the-conductor-shouts.jpg` | [Carte de l’Uganda Railway](https://commons.wikimedia.org/wiki/File:Jules_Leclercq-_Aux_sources_du_Nil-1913-carte_du_Chemin_de_fer_de_l%27Ouganda.jpg) | Erhard Frères, in Jules Leclercq, Aux sources du Nil, 1913 | Public domain |
| `a-wrong-bearing-off-ben-nevis.jpg` | [Ben Nevis and Fort William, one-inch map, sheet 47](https://commons.wikimedia.org/wiki/File:Ordnance_Survey_One-Inch_Sheet_47_Ben_Nevis_and_Fort_William,_Published_1947.jpg) | Ordnance Survey, 1947 | Public domain (expired Crown copyright) |
| `the-mountains-of-kong.jpg` | [Western Africa](https://commons.wikimedia.org/wiki/File:John_Pinkerton,_Western_Africa_(FL13725029_2494312).jpg) | John Pinkerton, drawn by L. Hebert, engraved by Samuel Neele, 1813. National Library of Israel | Public domain |
| `read-it-with-your-eyes-shut.jpg` | [Blindeninstituut (relief map)](https://www.nationaalarchief.nl/onderzoeken/fotocollectie/af69396e-d0b4-102d-bcf8-003048976d84) | Theo van Haren Noman, Anefo, 1946. Nationaal Archief | CC0 |
| `the-sewer-that-waited-fourteen-years.jpg` | [Carta topographica da cidade do Porto, sheet 181](https://commons.wikimedia.org/wiki/File:Carta_topogr%C3%A1fica_da_cidade_do_Porto_1892.pdf) | Augusto Gerardo Telles Ferreira, 1892. Arquivo Histórico Municipal do Porto | Public domain |
| `above-the-siphon.jpg` | [Plan de la ville, du port et des environs d’Oporto](https://commons.wikimedia.org/wiki/File:Plan_de_la_Ville,_du_Port_et_des_Environs_d%27Oporto,_en_Portugal_-_D%27apr%C3%A8s_le_grand_Atlas_de_Mr._Calmet_de_Beauvoisin_-_btv1b8492523w.jpg) | After Calmet-Beauvoisin, 1832. Bibliothèque nationale de France | Public domain |
| `the-cables-broke-in-order.jpg` | [Western Union Trans-Atlantic Cables and Connections](https://commons.wikimedia.org/wiki/File:Western_Union_trans-atlantic_cables._LOC_2013593218.jpg) | Western Union, about 1912 (catalogued as 1900). Library of Congress | Public domain |
| `the-map-says-peat.jpg` | [Karte von Groningen und Ostfriesland](https://commons.wikimedia.org/wiki/File:Karte_von_Groningen_und_Ostfriesland.jpg) | David Gilly, 1800. Leibniz-Institut für Länderkunde | CC0 |
| `forty-names-for-one-beach.jpg` | [Arosa and Pontevedra Bays, chart no. 710](https://collections.leventhalmap.org/search/commonwealth:rv047605v) | US Hydrographic Office, 1876. Leventhal Map Center | No known copyright restrictions |
| `the-man-who-came-to-paste.jpg` | [Sanborn Fire Insurance Map from Milwaukee, vol. 1, sheet 11](https://commons.wikimedia.org/wiki/File:Sanborn_Fire_Insurance_Map_from_Milwaukee,_Milwaukee_County,_Wisconsin._LOC_sanborn09622_001-12.jpg) | Sanborn, 1894. Library of Congress | Public domain |
| `everything-on-the-stone-is-backwards.jpg` | [Lithographic printing stones for map-making](https://www.usgs.gov/media/images/lithographic-printing-stones-map-making) | US Geological Survey, undated | Public domain |
| `correct-a-chart-by-hand.jpg` | [Boston Harbor, Massachusetts](https://collections.leventhalmap.org/search/commonwealth:3f463441t) | US Coast Survey, 1878. Leventhal Map Center | No known copyright restrictions |
| `where-my-land-stops.jpg` | [The Parke of Killelan, from the Badminton Estate maps](https://commons.wikimedia.org/wiki/File:Badminton_Estate_map_volume_3._The_parke_of_Killelan_f.44r.png) | Robert Johnson, 1587. National Library of Wales | Public domain |

Some show a place other than the session's: a Paris street map for the folded one, Boston Harbor for the practice chart, and a Welsh estate for Albertina's fields.

## The website's own

Four pictures in `public/images/` are cut from the same sources, and belong to the site rather than the project:

| File | Cut from | Where it shows |
|---|---|---|
| `douro-lines.webp` | The 1832 Porto map of `above-the-siphon.jpg`: its engraved lines alone. The land and the water are drawn in [`chart.tsx`](../../src/website/chart.tsx) | The home page |
| `chart-corner.webp` | The Falmouth chart of `the-number-goes-in-the-corner-last.jpg` | The home page |
| `venue-stone.webp` | The lithographic stones of `everything-on-the-stone-is-backwards.jpg` | The venue page |
| `venue-plan.webp` | The 1892 Porto plan of `the-sewer-that-waited-fourteen-years.jpg` | The venue page |

## Speakers

`speakers/<slug>.jpg`. **These people don't exist.** They're AI-generated portraits from [UI Faces](https://uifaces.co) (chosen 2026-12-25), whose [license](https://uifaces.co/licenses) allows commercial use of the free AI-generated images. Marcus's is cropped.

| File | Number in UI Faces' Human category |
|---|---|
| `aart-dijksma.jpg` | 215 |
| `marcus-ellery.jpg` | 136 |
| `marisol-etxebarria.jpg` | 142 |
| `maurice-kervella.jpg` | 196 |
| `amparo-leston.jpg` | 158 |
| `eilidh-maclennan.jpg` | 84 |
| `grace-otieno.jpg` | 143 |
| `abena-owusu-darko.jpg` | 209 |
| `albertina-seixas.jpg` | 108 |
| `joaquim-taveira.jpg` | 91 |
| `pauline-treloar.jpg` | 82 |
| `olimpia-valbom.jpg` | 219 |
| `henrique-vilaca.jpg` | 152 |
| `katja-zupan.jpg` | 202 |
