/**
 * US cities for the crush gate's "where are you from" search. A broad list
 * (large cities in every state, and plenty around Los Angeles) so the answer
 * is one city among many, not a giveaway.
 */
const BY_STATE: Record<string, string[]> = {
  AL: ['Birmingham', 'Huntsville', 'Mobile', 'Montgomery', 'Tuscaloosa', 'Auburn', 'Dothan', 'Hoover'],
  AK: ['Anchorage', 'Fairbanks', 'Juneau'],
  AZ: ['Phoenix', 'Tucson', 'Mesa', 'Chandler', 'Gilbert', 'Glendale', 'Scottsdale', 'Tempe', 'Peoria', 'Surprise', 'Yuma', 'Flagstaff', 'Goodyear', 'Avondale'],
  AR: ['Little Rock', 'Fayetteville', 'Fort Smith', 'Springdale', 'Jonesboro', 'Rogers', 'Conway', 'Bentonville'],
  CA: [
    'Los Angeles', 'San Diego', 'San Jose', 'San Francisco', 'Fresno', 'Sacramento', 'Long Beach', 'Oakland',
    'Bakersfield', 'Anaheim', 'Santa Ana', 'Riverside', 'Stockton', 'Irvine', 'Chula Vista', 'Fremont',
    'San Bernardino', 'Modesto', 'Fontana', 'Oxnard', 'Moreno Valley', 'Huntington Beach', 'Glendale',
    'Santa Clarita', 'Garden Grove', 'Oceanside', 'Rancho Cucamonga', 'Ontario', 'Santa Rosa', 'Elk Grove',
    'Corona', 'Lancaster', 'Palmdale', 'Salinas', 'Hayward', 'Pomona', 'Escondido', 'Sunnyvale', 'Torrance',
    'Pasadena', 'Orange', 'Fullerton', 'Roseville', 'Visalia', 'Thousand Oaks', 'Concord', 'Simi Valley',
    'Santa Clara', 'Victorville', 'Vallejo', 'Berkeley', 'El Monte', 'Downey', 'Costa Mesa', 'Inglewood',
    'Carlsbad', 'San Buenaventura', 'Fairfield', 'West Covina', 'Murrieta', 'Richmond', 'Norwalk', 'Antioch',
    'Temecula', 'Burbank', 'Daly City', 'Rialto', 'El Cajon', 'San Mateo', 'Clovis', 'Compton', 'Jurupa Valley',
    'Vista', 'South Gate', 'Mission Viejo', 'Vacaville', 'Carson', 'Hesperia', 'Santa Maria', 'Redding',
    'Westminster', 'Santa Monica', 'Chico', 'Newport Beach', 'San Leandro', 'San Marcos', 'Whittier',
    'Hawthorne', 'Citrus Heights', 'Alhambra', 'Tracy', 'Livermore', 'Buena Park', 'Menifee', 'Hemet',
    'Lakewood', 'Merced', 'Chino', 'Indio', 'Redwood City', 'Lake Forest', 'Napa', 'Tustin', 'Bellflower',
    'Mountain View', 'Chino Hills', 'Baldwin Park', 'Alameda', 'Upland', 'San Ramon', 'Folsom', 'Pleasanton',
    'Lynwood', 'Union City', 'Apple Valley', 'Redlands', 'Turlock', 'Perris', 'Manteca', 'Milpitas',
    'Redondo Beach', 'Davis', 'Camarillo', 'Yuba City', 'Rancho Cordova', 'Palo Alto', 'Yorba Linda',
    'Walnut Creek', 'South San Francisco', 'San Clemente', 'Pittsburg', 'Laguna Niguel', 'Pico Rivera',
    'Montebello', 'Lodi', 'Madera', 'Santa Cruz', 'La Habra', 'Encinitas', 'Monterey Park', 'Tulare',
    'Cupertino', 'Gardena', 'National City', 'Rocklin', 'Petaluma', 'Huntington Park', 'San Rafael',
    'La Mesa', 'Arcadia', 'Fountain Valley', 'Diamond Bar', 'Woodland', 'Santee', 'Lake Elsinore', 'Porterville',
    'Paramount', 'Eastvale', 'Rosemead', 'Hanford', 'Highland', 'Brentwood', 'Novato', 'Colton', 'Cathedral City',
    'Delano', 'Yucaipa', 'Watsonville', 'Placentia', 'Glendora', 'Gilroy', 'Palm Desert', 'Cerritos', 'West Sacramento',
    'Aliso Viejo', 'Poway', 'La Mirada', 'Rancho Santa Margarita', 'Cypress', 'Dublin', 'Covina', 'Azusa',
    'Palm Springs', 'San Luis Obispo', 'Ceres', 'San Jacinto', 'Lincoln', 'Newark', 'Lompoc', 'El Centro',
    'Danville', 'Bell Gardens', 'Coachella', 'Rancho Palos Verdes', 'San Bruno', 'Rohnert Park', 'Brea',
    'La Puente', 'Campbell', 'San Gabriel', 'Beaumont', 'Morgan Hill', 'Culver City', 'Calexico', 'Stanton',
    'La Quinta', 'Pacifica', 'Montclair', 'Oakley', 'Monrovia', 'Los Banos', 'Martinez', 'Malibu', 'Beverly Hills',
    'West Hollywood', 'Manhattan Beach', 'Hermosa Beach', 'El Segundo', 'Lomita', 'Signal Hill', 'Artesia',
    'Hawaiian Gardens', 'Bell', 'Cudahy', 'Maywood', 'Commerce', 'Vernon', 'South Pasadena', 'San Fernando',
    'Claremont', 'La Verne', 'San Dimas', 'Walnut', 'Duarte', 'Sierra Madre', 'Temple City', 'Agoura Hills',
    'Calabasas', 'Laguna Beach', 'Dana Point', 'Seal Beach', 'Los Alamitos', 'Half Moon Bay', 'Sausalito',
    'Monterey', 'Carmel-by-the-Sea', 'Santa Barbara', 'Goleta', 'Ventura', 'Ojai', 'Big Bear Lake', 'Barstow',
    'Twentynine Palms', 'Eureka', 'Arcata', 'South Lake Tahoe', 'Truckee',
  ],
  CO: ['Denver', 'Colorado Springs', 'Aurora', 'Fort Collins', 'Lakewood', 'Thornton', 'Arvada', 'Westminster', 'Pueblo', 'Boulder', 'Greeley', 'Longmont', 'Loveland', 'Littleton', 'Grand Junction'],
  CT: ['Bridgeport', 'New Haven', 'Stamford', 'Hartford', 'Waterbury', 'Norwalk', 'Danbury', 'New Britain', 'Greenwich'],
  DE: ['Wilmington', 'Dover', 'Newark'],
  DC: ['Washington'],
  FL: ['Jacksonville', 'Miami', 'Tampa', 'Orlando', 'St. Petersburg', 'Hialeah', 'Port St. Lucie', 'Tallahassee', 'Cape Coral', 'Fort Lauderdale', 'Pembroke Pines', 'Hollywood', 'Gainesville', 'Miramar', 'Coral Springs', 'Clearwater', 'Palm Bay', 'West Palm Beach', 'Lakeland', 'Pompano Beach', 'Miami Gardens', 'Davie', 'Boca Raton', 'Sarasota', 'Naples', 'Pensacola', 'Daytona Beach', 'Kissimmee', 'Key West', 'Fort Myers', 'Miami Beach', 'Ocala'],
  GA: ['Atlanta', 'Columbus', 'Augusta', 'Macon', 'Savannah', 'Athens', 'Sandy Springs', 'Roswell', 'Johns Creek', 'Albany', 'Alpharetta', 'Marietta', 'Valdosta', 'Decatur'],
  HI: ['Honolulu', 'Hilo', 'Kailua', 'Pearl City', 'Kahului', 'Lahaina'],
  ID: ['Boise', 'Meridian', 'Nampa', 'Idaho Falls', 'Pocatello', "Coeur d'Alene", 'Twin Falls'],
  IL: ['Chicago', 'Aurora', 'Joliet', 'Naperville', 'Rockford', 'Springfield', 'Elgin', 'Peoria', 'Champaign', 'Waukegan', 'Cicero', 'Bloomington', 'Evanston', 'Schaumburg', 'Oak Park', 'Urbana'],
  IN: ['Indianapolis', 'Fort Wayne', 'Evansville', 'South Bend', 'Carmel', 'Fishers', 'Bloomington', 'Hammond', 'Gary', 'Lafayette', 'Muncie', 'West Lafayette'],
  IA: ['Des Moines', 'Cedar Rapids', 'Davenport', 'Sioux City', 'Iowa City', 'Waterloo', 'Ames', 'Council Bluffs'],
  KS: ['Wichita', 'Overland Park', 'Kansas City', 'Olathe', 'Topeka', 'Lawrence', 'Shawnee', 'Manhattan'],
  KY: ['Louisville', 'Lexington', 'Bowling Green', 'Owensboro', 'Covington', 'Frankfort'],
  LA: ['New Orleans', 'Baton Rouge', 'Shreveport', 'Lafayette', 'Lake Charles', 'Kenner', 'Monroe', 'Metairie'],
  ME: ['Portland', 'Lewiston', 'Bangor', 'Augusta'],
  MD: ['Baltimore', 'Columbia', 'Germantown', 'Silver Spring', 'Frederick', 'Rockville', 'Gaithersburg', 'Bethesda', 'Annapolis'],
  MA: ['Boston', 'Worcester', 'Springfield', 'Cambridge', 'Lowell', 'Brockton', 'Quincy', 'Lynn', 'New Bedford', 'Newton', 'Somerville', 'Salem', 'Amherst', 'Plymouth'],
  MI: ['Detroit', 'Grand Rapids', 'Warren', 'Sterling Heights', 'Ann Arbor', 'Lansing', 'Flint', 'Dearborn', 'Livonia', 'Troy', 'Kalamazoo', 'East Lansing', 'Traverse City'],
  MN: ['Minneapolis', 'St. Paul', 'Rochester', 'Duluth', 'Bloomington', 'Brooklyn Park', 'Plymouth', 'St. Cloud', 'Eagan'],
  MS: ['Jackson', 'Gulfport', 'Southaven', 'Hattiesburg', 'Biloxi', 'Oxford', 'Tupelo'],
  MO: ['Kansas City', 'St. Louis', 'Springfield', 'Columbia', 'Independence', "Lee's Summit", "O'Fallon", 'St. Joseph', 'Jefferson City'],
  MT: ['Billings', 'Missoula', 'Great Falls', 'Bozeman', 'Butte', 'Helena'],
  NE: ['Omaha', 'Lincoln', 'Bellevue', 'Grand Island', 'Kearney'],
  NV: ['Las Vegas', 'Henderson', 'Reno', 'North Las Vegas', 'Sparks', 'Carson City', 'Paradise', 'Enterprise'],
  NH: ['Manchester', 'Nashua', 'Concord', 'Portsmouth', 'Dover'],
  NJ: ['Newark', 'Jersey City', 'Paterson', 'Elizabeth', 'Edison', 'Woodbridge', 'Lakewood', 'Toms River', 'Trenton', 'Clifton', 'Camden', 'Hoboken', 'Princeton', 'Atlantic City', 'New Brunswick', 'Fort Lee'],
  NM: ['Albuquerque', 'Las Cruces', 'Rio Rancho', 'Santa Fe', 'Roswell', 'Farmington'],
  NY: ['New York', 'Brooklyn', 'Queens', 'The Bronx', 'Staten Island', 'Manhattan', 'Buffalo', 'Rochester', 'Yonkers', 'Syracuse', 'Albany', 'New Rochelle', 'Mount Vernon', 'Schenectady', 'Utica', 'White Plains', 'Ithaca', 'Long Beach', 'Hempstead', 'Saratoga Springs', 'Poughkeepsie'],
  NC: ['Charlotte', 'Raleigh', 'Greensboro', 'Durham', 'Winston-Salem', 'Fayetteville', 'Cary', 'Wilmington', 'High Point', 'Concord', 'Asheville', 'Chapel Hill', 'Greenville', 'Boone'],
  ND: ['Fargo', 'Bismarck', 'Grand Forks', 'Minot'],
  OH: ['Columbus', 'Cleveland', 'Cincinnati', 'Toledo', 'Akron', 'Dayton', 'Parma', 'Canton', 'Youngstown', 'Lorain', 'Hamilton', 'Springfield', 'Kettering', 'Athens', 'Oxford'],
  OK: ['Oklahoma City', 'Tulsa', 'Norman', 'Broken Arrow', 'Edmond', 'Lawton', 'Moore', 'Stillwater'],
  OR: ['Portland', 'Salem', 'Eugene', 'Gresham', 'Hillsboro', 'Beaverton', 'Bend', 'Medford', 'Springfield', 'Corvallis', 'Lake Oswego', 'Tigard', 'Ashland'],
  PA: ['Philadelphia', 'Pittsburgh', 'Allentown', 'Erie', 'Reading', 'Scranton', 'Bethlehem', 'Lancaster', 'Harrisburg', 'State College', 'York', 'Wilkes-Barre'],
  RI: ['Providence', 'Warwick', 'Cranston', 'Pawtucket', 'Newport'],
  SC: ['Charleston', 'Columbia', 'North Charleston', 'Mount Pleasant', 'Rock Hill', 'Greenville', 'Summerville', 'Myrtle Beach', 'Spartanburg'],
  SD: ['Sioux Falls', 'Rapid City', 'Aberdeen', 'Brookings'],
  TN: ['Nashville', 'Memphis', 'Knoxville', 'Chattanooga', 'Clarksville', 'Murfreesboro', 'Franklin', 'Jackson', 'Johnson City'],
  TX: ['Houston', 'San Antonio', 'Dallas', 'Austin', 'Fort Worth', 'El Paso', 'Arlington', 'Corpus Christi', 'Plano', 'Laredo', 'Lubbock', 'Garland', 'Irving', 'Frisco', 'McKinney', 'Amarillo', 'Grand Prairie', 'Brownsville', 'Killeen', 'Pasadena', 'Mesquite', 'McAllen', 'Denton', 'Waco', 'Carrollton', 'Midland', 'Round Rock', 'Abilene', 'Odessa', 'Sugar Land', 'Beaumont', 'The Woodlands', 'College Station', 'Galveston', 'San Marcos', 'Katy', 'Richardson', 'Tyler', 'Pearland', 'League City'],
  UT: ['Salt Lake City', 'West Valley City', 'Provo', 'West Jordan', 'Orem', 'Sandy', 'Ogden', 'St. George', 'Layton', 'Logan', 'Park City'],
  VT: ['Burlington', 'South Burlington', 'Montpelier', 'Rutland'],
  VA: ['Virginia Beach', 'Chesapeake', 'Norfolk', 'Arlington', 'Richmond', 'Newport News', 'Alexandria', 'Hampton', 'Roanoke', 'Portsmouth', 'Charlottesville', 'Lynchburg', 'Fairfax', 'Williamsburg', 'Blacksburg'],
  WA: ['Seattle', 'Spokane', 'Tacoma', 'Vancouver', 'Bellevue', 'Kent', 'Everett', 'Renton', 'Spokane Valley', 'Federal Way', 'Yakima', 'Kirkland', 'Bellingham', 'Redmond', 'Olympia', 'Pullman'],
  WV: ['Charleston', 'Huntington', 'Morgantown', 'Parkersburg', 'Wheeling'],
  WI: ['Milwaukee', 'Madison', 'Green Bay', 'Kenosha', 'Racine', 'Appleton', 'Waukesha', 'Eau Claire', 'Oshkosh', 'La Crosse'],
  WY: ['Cheyenne', 'Casper', 'Laramie', 'Jackson', 'Gillette'],
  PR: ['San Juan', 'Bayamón', 'Carolina', 'Ponce', 'Caguas', 'Mayagüez'],
};

export const US_CITIES: string[] = Object.entries(BY_STATE).flatMap(([state, cities]) =>
  cities.map((city) => `${city}, ${state}`),
);

const fold = (s: string): string =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

const INDEX = US_CITIES.map((label) => ({ label, key: fold(label) }));

/** Cities whose name starts with the query first, then any word match. */
export function searchCities(query: string, limit = 8): string[] {
  const q = fold(query);
  if (q.length < 2) return [];
  const starts: string[] = [];
  const words: string[] = [];
  for (const { label, key } of INDEX) {
    if (key.startsWith(q)) starts.push(label);
    else if (key.includes(` ${q}`)) words.push(label);
  }
  return [...starts.sort(), ...words.sort()].slice(0, limit);
}
