// Liste curee de webcams publiques celebres — fallback si aucune cle Windy.
// Chaque entree pointe vers une page publique ou on peut visionner la camera.

export interface FallbackWebcam {
  id: string;
  title: string;
  city: string;
  country: string;
  category: string;
  lat: number;
  lon: number;
  viewUrl: string;
  thumbnail?: string;
}

export const FALLBACK_WEBCAMS: FallbackWebcam[] = [
  { id: 'fb-trevi',       title: 'Trevi Fountain',          city: 'Roma',         country: 'IT', category: 'landmark', lat: 41.9009, lon: 12.4833, viewUrl: 'https://www.skylinewebcams.com/en/webcam/italia/lazio/roma/fontana-di-trevi.html' },
  { id: 'fb-venice',      title: 'Rialto Bridge',           city: 'Venezia',      country: 'IT', category: 'landmark', lat: 45.4380, lon: 12.3358, viewUrl: 'https://www.skylinewebcams.com/en/webcam/italia/veneto/venezia/canal-grande.html' },
  { id: 'fb-eiffel',      title: 'Tour Eiffel',             city: 'Paris',        country: 'FR', category: 'landmark', lat: 48.8584, lon: 2.2945,  viewUrl: 'https://www.skylinewebcams.com/en/webcam/france/ile-de-france/paris/torre-eiffel.html' },
  { id: 'fb-times-sq',    title: 'Times Square',            city: 'New York',     country: 'US', category: 'city',     lat: 40.7580, lon: -73.9855, viewUrl: 'https://www.earthcam.com/usa/newyork/timessquare/?cam=tsrobo1' },
  { id: 'fb-shibuya',     title: 'Shibuya Crossing',        city: 'Tokyo',        country: 'JP', category: 'city',     lat: 35.6595, lon: 139.7005, viewUrl: 'https://www.skylinewebcams.com/en/webcam/japan/tokyo-prefecture/tokyo/shibuya-crossing.html' },
  { id: 'fb-sydney',      title: 'Sydney Harbour Bridge',   city: 'Sydney',       country: 'AU', category: 'landmark', lat: -33.8523, lon: 151.2108, viewUrl: 'https://www.skylinewebcams.com/en/webcam/australia/new-south-wales/sydney/sydney-harbour.html' },
  { id: 'fb-goldengate',  title: 'Golden Gate Bridge',      city: 'San Francisco',country: 'US', category: 'landmark', lat: 37.8199, lon: -122.4783, viewUrl: 'https://www.goldengate.org/bridge/webcams/' },
  { id: 'fb-niagara',     title: 'Niagara Falls',           city: 'Niagara',      country: 'US', category: 'nature',   lat: 43.0828, lon: -79.0742, viewUrl: 'https://www.earthcam.com/usa/newyork/niagarafalls/?cam=niagara_str' },
  { id: 'fb-fuji',        title: 'Mount Fuji',              city: 'Fujikawaguchiko',country: 'JP', category: 'nature', lat: 35.3606, lon: 138.7274, viewUrl: 'https://www.skylinewebcams.com/en/webcam/japan/yamanashi-prefecture/minamitsuru-district/fujiyama.html' },
  { id: 'fb-waikiki',     title: 'Waikiki Beach',           city: 'Honolulu',     country: 'US', category: 'beach',    lat: 21.2766, lon: -157.8274, viewUrl: 'https://www.earthcam.com/usa/hawaii/waikiki/?cam=waikiki' },
  { id: 'fb-vegas',       title: 'Las Vegas Strip',         city: 'Las Vegas',    country: 'US', category: 'city',     lat: 36.1147, lon: -115.1728, viewUrl: 'https://www.earthcam.com/usa/nevada/lasvegas/?cam=lvstrip' },
  { id: 'fb-sagrada',     title: 'Sagrada Familia',         city: 'Barcelona',    country: 'ES', category: 'landmark', lat: 41.4036, lon: 2.1744,  viewUrl: 'https://www.skylinewebcams.com/en/webcam/espana/cataluna/barcelona/sagrada-familia.html' },
  { id: 'fb-amsterdam',   title: 'Dam Square',              city: 'Amsterdam',    country: 'NL', category: 'city',     lat: 52.3730, lon: 4.8926,  viewUrl: 'https://www.skylinewebcams.com/en/webcam/nederland/noord-holland/amsterdam/dam-square.html' },
  { id: 'fb-burj',        title: 'Burj Khalifa',            city: 'Dubai',        country: 'AE', category: 'landmark', lat: 25.1972, lon: 55.2744, viewUrl: 'https://www.earthcam.com/world/uae/dubai/?cam=dubai_downtown' },
  { id: 'fb-london',      title: 'Tower Bridge',            city: 'London',       country: 'GB', category: 'landmark', lat: 51.5055, lon: -0.0754, viewUrl: 'https://www.skylinewebcams.com/en/webcam/united-kingdom/england/greater-london/london-tower-bridge.html' },
  { id: 'fb-yellowstone', title: 'Old Faithful Geyser',     city: 'Yellowstone',  country: 'US', category: 'nature',   lat: 44.4605, lon: -110.8281, viewUrl: 'https://www.nps.gov/yell/learn/photosmultimedia/webcams.htm' },
  { id: 'fb-hongkong',    title: 'Victoria Harbour',        city: 'Hong Kong',    country: 'HK', category: 'city',     lat: 22.2908, lon: 114.1723, viewUrl: 'https://www.skylinewebcams.com/en/webcam/china/hong-kong/hong-kong/victoria-harbour.html' },
  { id: 'fb-marina-bay',  title: 'Marina Bay Sands',        city: 'Singapore',    country: 'SG', category: 'city',     lat: 1.2834,  lon: 103.8607, viewUrl: 'https://www.skylinewebcams.com/en/webcam/singapore/singapore/singapore/marina-bay.html' },
  { id: 'fb-moscow',      title: 'Red Square',              city: 'Moscow',       country: 'RU', category: 'landmark', lat: 55.7539, lon: 37.6208, viewUrl: 'https://www.skylinewebcams.com/en/webcam/russia/moskovskaya-oblast/moscow/piazza-rossa.html' },
  { id: 'fb-rio',         title: 'Christ the Redeemer',     city: 'Rio de Janeiro',country: 'BR',category: 'landmark', lat: -22.9519, lon: -43.2106, viewUrl: 'https://www.skylinewebcams.com/en/webcam/brasil/rio-de-janeiro/rio-de-janeiro/cristo-redentore.html' },
  { id: 'fb-cape-town',   title: 'Table Mountain',          city: 'Cape Town',    country: 'ZA', category: 'nature',   lat: -33.9628, lon: 18.4098, viewUrl: 'https://www.skylinewebcams.com/en/webcam/south-africa/western-cape/cape-town/cape-town.html' },
  { id: 'fb-istanbul',    title: 'Bosphorus',               city: 'Istanbul',     country: 'TR', category: 'city',     lat: 41.0459, lon: 29.0341, viewUrl: 'https://www.skylinewebcams.com/en/webcam/turkey/istanbul/istanbul/bosforo.html' },
  { id: 'fb-prague',      title: 'Old Town Square',         city: 'Prague',       country: 'CZ', category: 'landmark', lat: 50.0875, lon: 14.4212, viewUrl: 'https://www.skylinewebcams.com/en/webcam/ceska-republika/hlavni-mesto-praha/praha/piazza-della-citta-vecchia.html' },
  { id: 'fb-berlin',      title: 'Brandenburg Gate',        city: 'Berlin',       country: 'DE', category: 'landmark', lat: 52.5163, lon: 13.3777, viewUrl: 'https://www.skylinewebcams.com/en/webcam/deutschland/berlin/berlin/brandenburger-tor.html' },
  { id: 'fb-dublin',      title: 'Temple Bar',              city: 'Dublin',       country: 'IE', category: 'city',     lat: 53.3456, lon: -6.2645, viewUrl: 'https://www.skylinewebcams.com/en/webcam/ireland/leinster/dublin/temple-bar.html' },
  { id: 'fb-matterhorn',  title: 'Matterhorn',              city: 'Zermatt',      country: 'CH', category: 'nature',   lat: 45.9763, lon: 7.6586,  viewUrl: 'https://www.skylinewebcams.com/en/webcam/schweiz/kanton-wallis/zermatt/matterhorn.html' },
  { id: 'fb-santorini',   title: 'Santorini Caldera',       city: 'Oia',          country: 'GR', category: 'beach',    lat: 36.4618, lon: 25.3753, viewUrl: 'https://www.skylinewebcams.com/en/webcam/ellada/notio-aigaio/santorini/santorini-oia.html' },
  { id: 'fb-bali',        title: 'Kuta Beach',              city: 'Bali',         country: 'ID', category: 'beach',    lat: -8.7194, lon: 115.1683, viewUrl: 'https://www.skylinewebcams.com/en/webcam/indonesia/bali/denpasar/kuta-beach.html' },
  { id: 'fb-reykjavik',   title: 'Reykjavik',               city: 'Reykjavik',    country: 'IS', category: 'city',     lat: 64.1466, lon: -21.9426, viewUrl: 'https://www.skylinewebcams.com/en/webcam/island/hoefudborgarsvaedi/reykjavik/reykjavik.html' },
  { id: 'fb-maui',        title: 'Maui Beach',              city: 'Kaanapali',    country: 'US', category: 'beach',    lat: 20.9244, lon: -156.6947, viewUrl: 'https://www.earthcam.com/usa/hawaii/maui/?cam=kaanapali' },

  // Gravelines — 10 webcams publiques municipales
  { id: 'fb-grav-hdv',     title: 'Hotel de Ville',               city: 'Gravelines', country: 'FR', category: 'city',     lat: 50.9870, lon: 2.1280, viewUrl: 'https://www.ville-gravelines.fr/decouvrir-gravelines/gravelines-en-images/les-webcams' },
  { id: 'fb-grav-denvers', title: 'Place Albert Denvers',          city: 'Gravelines', country: 'FR', category: 'city',     lat: 50.9865, lon: 2.1275, viewUrl: 'https://www.ville-gravelines.fr/decouvrir-gravelines/gravelines-en-images/les-webcams' },
  { id: 'fb-grav-chenal',  title: 'Vue Chenal',                    city: 'Gravelines', country: 'FR', category: 'harbor',   lat: 51.0040, lon: 2.1060, viewUrl: 'https://www.ville-gravelines.fr/decouvrir-gravelines/gravelines-en-images/les-webcams' },
  { id: 'fb-grav-phare',   title: 'Panoramique Phare',             city: 'Gravelines', country: 'FR', category: 'landmark', lat: 51.0055, lon: 2.1075, viewUrl: 'https://www.ville-gravelines.fr/decouvrir-gravelines/gravelines-en-images/les-webcams' },
  { id: 'fb-grav-port',    title: 'Port de Plaisance',             city: 'Gravelines', country: 'FR', category: 'harbor',   lat: 50.9890, lon: 2.1230, viewUrl: 'https://www.ville-gravelines.fr/decouvrir-gravelines/gravelines-en-images/les-webcams' },
  { id: 'fb-grav-vauban',  title: 'Bassin Vauban',                 city: 'Gravelines', country: 'FR', category: 'harbor',   lat: 50.9885, lon: 2.1210, viewUrl: 'https://www.ville-gravelines.fr/decouvrir-gravelines/gravelines-en-images/les-webcams' },
  { id: 'fb-grav-vauban56',title: 'Bassin Vauban - Pontons 5 & 6', city: 'Gravelines', country: 'FR', category: 'harbor',   lat: 50.9882, lon: 2.1220, viewUrl: 'https://www.ville-gravelines.fr/decouvrir-gravelines/gravelines-en-images/les-webcams' },
  { id: 'fb-grav-ecluse',  title: 'Quai des Islandais - Ecluse',   city: 'Gravelines', country: 'FR', category: 'harbor',   lat: 50.9875, lon: 2.1250, viewUrl: 'https://www.ville-gravelines.fr/decouvrir-gravelines/gravelines-en-images/les-webcams' },
  { id: 'fb-grav-camping', title: 'Quai des Islandais - Parking CC',city:'Gravelines', country: 'FR', category: 'city',     lat: 50.9878, lon: 2.1260, viewUrl: 'https://www.ville-gravelines.fr/decouvrir-gravelines/gravelines-en-images/les-webcams' },
  { id: 'fb-grav-anse',    title: 'Anse des Espagnols',            city: 'Gravelines', country: 'FR', category: 'beach',    lat: 51.0010, lon: 2.1000, viewUrl: 'https://www.ville-gravelines.fr/decouvrir-gravelines/gravelines-en-images/les-webcams' },

  // --- Nord Pas-de-Calais / Cote d'Opale ---
  // Dunkerque
  { id: 'fb-dk-malo',     title: 'Plage de Malo-les-Bains',   city: 'Dunkerque',       country: 'FR', category: 'beach',    lat: 51.0570, lon: 2.3930, viewUrl: 'https://www.dunkerque-tourisme.fr/webcams/' },
  { id: 'fb-dk-digue',    title: 'Digue de Mer Dunkerque',    city: 'Dunkerque',       country: 'FR', category: 'beach',    lat: 51.0580, lon: 2.3780, viewUrl: 'https://www.dunkerque-tourisme.fr/webcams/' },
  { id: 'fb-dk-port',     title: 'Port de Dunkerque',         city: 'Dunkerque',       country: 'FR', category: 'harbor',   lat: 51.0340, lon: 2.3650, viewUrl: 'https://www.dunkerque-port.fr/' },
  { id: 'fb-dk-jetee',    title: 'Jetee Est Dunkerque',       city: 'Dunkerque',       country: 'FR', category: 'harbor',   lat: 51.0655, lon: 2.3720, viewUrl: 'https://www.dunkerque-tourisme.fr/webcams/' },
  { id: 'fb-bray',        title: 'Plage de Bray-Dunes',       city: 'Bray-Dunes',      country: 'FR', category: 'beach',    lat: 51.0745, lon: 2.5170, viewUrl: 'https://www.mairie-braydunes.fr/' },
  { id: 'fb-ghyvelde',    title: 'Dunes du Perroquet',        city: 'Bray-Dunes',      country: 'FR', category: 'nature',   lat: 51.0810, lon: 2.5100, viewUrl: 'https://www.mairie-braydunes.fr/' },

  // Calais
  { id: 'fb-calais-port', title: 'Port de Calais',            city: 'Calais',          country: 'FR', category: 'harbor',   lat: 50.9680, lon: 1.8650, viewUrl: 'https://www.portboulognecalais.fr/' },
  { id: 'fb-calais-plag', title: 'Plage de Calais',           city: 'Calais',          country: 'FR', category: 'beach',    lat: 50.9780, lon: 1.8520, viewUrl: 'https://www.calais.fr/' },
  { id: 'fb-calais-digue',title: 'Digue Gaston Berthe',       city: 'Calais',          country: 'FR', category: 'beach',    lat: 50.9750, lon: 1.8570, viewUrl: 'https://www.calais.fr/' },
  { id: 'fb-sangatte',    title: 'Plage de Sangatte',         city: 'Sangatte',        country: 'FR', category: 'beach',    lat: 50.9430, lon: 1.7440, viewUrl: 'https://www.sangatte.fr/' },
  { id: 'fb-blancnez',    title: 'Cap Blanc-Nez',             city: 'Escalles',        country: 'FR', category: 'nature',   lat: 50.9230, lon: 1.7120, viewUrl: 'https://www.parc-opale.fr/' },
  { id: 'fb-grisnez',     title: 'Cap Gris-Nez',              city: 'Audinghen',       country: 'FR', category: 'nature',   lat: 50.8710, lon: 1.5830, viewUrl: 'https://www.parc-opale.fr/' },
  { id: 'fb-wissant',     title: 'Plage de Wissant',          city: 'Wissant',         country: 'FR', category: 'beach',    lat: 50.8880, lon: 1.6620, viewUrl: 'https://www.wissant.fr/' },

  // Boulogne-sur-Mer
  { id: 'fb-bln-port',    title: 'Port de Boulogne',          city: 'Boulogne-sur-Mer',country: 'FR', category: 'harbor',   lat: 50.7280, lon: 1.5810, viewUrl: 'https://www.portboulognecalais.fr/' },
  { id: 'fb-bln-plag',    title: 'Plage de Boulogne',         city: 'Boulogne-sur-Mer',country: 'FR', category: 'beach',    lat: 50.7360, lon: 1.5730, viewUrl: 'https://www.tourisme-boulognesurmer.com/' },
  { id: 'fb-nausicaa',    title: 'Nausicaa / Digue Carnot',   city: 'Boulogne-sur-Mer',country: 'FR', category: 'landmark', lat: 50.7290, lon: 1.5855, viewUrl: 'https://www.tourisme-boulognesurmer.com/' },
  { id: 'fb-wimereux',    title: 'Plage de Wimereux',         city: 'Wimereux',        country: 'FR', category: 'beach',    lat: 50.7620, lon: 1.6080, viewUrl: 'https://www.wimereux.fr/' },
  { id: 'fb-ambleteuse',  title: "Fort d'Ambleteuse",         city: 'Ambleteuse',      country: 'FR', category: 'landmark', lat: 50.8050, lon: 1.6060, viewUrl: 'https://www.ambleteuse.fr/' },
  { id: 'fb-hardelot',    title: "Plage d'Hardelot",          city: 'Neufchatel-Hardelot',country:'FR', category:'beach',   lat: 50.6420, lon: 1.5790, viewUrl: 'https://www.neufchatel-hardelot.fr/' },

  // Cote d'Opale sud / Picardie
  { id: 'fb-touquet',     title: 'Plage du Touquet',          city: 'Le Touquet',      country: 'FR', category: 'beach',    lat: 50.5180, lon: 1.5810, viewUrl: 'https://www.letouquet.com/' },
  { id: 'fb-touquet-port',title: 'Port du Touquet',           city: 'Le Touquet',      country: 'FR', category: 'harbor',   lat: 50.5210, lon: 1.5920, viewUrl: 'https://www.letouquet.com/' },
  { id: 'fb-merlimont',   title: 'Plage de Merlimont',        city: 'Merlimont',       country: 'FR', category: 'beach',    lat: 50.4600, lon: 1.5780, viewUrl: 'https://www.merlimont.fr/' },
  { id: 'fb-berck',       title: 'Plage de Berck',            city: 'Berck-sur-Mer',   country: 'FR', category: 'beach',    lat: 50.4050, lon: 1.5620, viewUrl: 'https://www.berck-sur-mer.com/' },
  { id: 'fb-fortmahon',   title: 'Plage de Fort-Mahon',       city: 'Fort-Mahon-Plage',country: 'FR', category: 'beach',    lat: 50.3400, lon: 1.5650, viewUrl: 'https://www.fortmahonplage.fr/' },
  { id: 'fb-quendplage',  title: 'Plage de Quend',            city: 'Quend-Plage',     country: 'FR', category: 'beach',    lat: 50.3180, lon: 1.5680, viewUrl: 'https://www.quend-tourisme.fr/' },
  { id: 'fb-stquentin',   title: 'Baie de Somme - St-Valery', city: 'Saint-Valery-sur-Somme', country:'FR', category:'nature', lat: 50.1820, lon: 1.6300, viewUrl: 'https://www.saint-valery-sur-somme.fr/' },
  { id: 'fb-hourdel',     title: 'Pointe du Hourdel',         city: 'Cayeux-sur-Mer',  country: 'FR', category: 'nature',   lat: 50.2080, lon: 1.5590, viewUrl: 'https://www.cayeux-sur-mer.com/' },

  // Lille metropole
  { id: 'fb-lille-gp',    title: 'Grand-Place de Lille',      city: 'Lille',           country: 'FR', category: 'city',     lat: 50.6365, lon: 3.0635, viewUrl: 'https://www.lille.fr/' },
  { id: 'fb-lille-vv',    title: 'Vieux-Lille',               city: 'Lille',           country: 'FR', category: 'city',     lat: 50.6430, lon: 3.0620, viewUrl: 'https://www.lilletourism.com/' },
  { id: 'fb-roubaix',     title: 'Grand-Place de Roubaix',    city: 'Roubaix',         country: 'FR', category: 'city',     lat: 50.6920, lon: 3.1780, viewUrl: 'https://www.roubaix.fr/' },
  { id: 'fb-tourcoing',   title: 'Centre Tourcoing',          city: 'Tourcoing',       country: 'FR', category: 'city',     lat: 50.7240, lon: 3.1610, viewUrl: 'https://www.tourcoing.fr/' },

  // Nord industriel / autres
  { id: 'fb-douai',       title: "Place d'Armes Douai",       city: 'Douai',           country: 'FR', category: 'city',     lat: 50.3700, lon: 3.0800, viewUrl: 'https://www.ville-douai.fr/' },
  { id: 'fb-cuincy',      title: 'Cuincy Centre',             city: 'Cuincy',          country: 'FR', category: 'city',     lat: 50.3870, lon: 3.0540, viewUrl: 'https://www.mairie-cuincy.fr/' },
  { id: 'fb-valenciennes',title: "Place d'Armes Valenciennes",city:'Valenciennes',     country: 'FR', category: 'city',     lat: 50.3580, lon: 3.5250, viewUrl: 'https://www.valenciennes.fr/' },
  { id: 'fb-arras',       title: "Grand-Place d'Arras",       city: 'Arras',           country: 'FR', category: 'landmark', lat: 50.2920, lon: 2.7790, viewUrl: 'https://www.arras.fr/' },
  { id: 'fb-cambrai',     title: 'Place Aristide Briand',     city: 'Cambrai',         country: 'FR', category: 'city',     lat: 50.1760, lon: 3.2350, viewUrl: 'https://www.villedecambrai.com/' },
  { id: 'fb-maubeuge',    title: 'Centre Maubeuge',           city: 'Maubeuge',        country: 'FR', category: 'city',     lat: 50.2790, lon: 3.9720, viewUrl: 'https://www.ville-maubeuge.fr/' },
  { id: 'fb-bethune',     title: 'Grand-Place de Bethune',    city: 'Bethune',         country: 'FR', category: 'city',     lat: 50.5290, lon: 2.6400, viewUrl: 'https://www.bethune.fr/' },

  // Cote belge proche
  { id: 'fb-dkoostende',  title: "Plage d'Ostende",           city: 'Ostende',         country: 'BE', category: 'beach',    lat: 51.2310, lon: 2.9215, viewUrl: 'https://www.visitoostende.be/' },
  { id: 'fb-zeebrugge',   title: 'Port de Zeebrugge',         city: 'Zeebrugge',       country: 'BE', category: 'harbor',   lat: 51.3330, lon: 3.1950, viewUrl: 'https://www.portofzeebrugge.be/' },
  { id: 'fb-blankenberg', title: 'Plage de Blankenberge',     city: 'Blankenberge',    country: 'BE', category: 'beach',    lat: 51.3120, lon: 3.1320, viewUrl: 'https://www.blankenberge.be/' },
];
