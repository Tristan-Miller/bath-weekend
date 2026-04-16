/**
 * Bath Weekend — itinerary data
 * ----------------------------------------------------------------------------
 * Each stop has:
 *   day   — 'fri' | 'sat' | 'sun'
 *   n     — sequence number (used on markers and for sort order)
 *   time  — 24h HH:MM string
 *   name  — primary label
 *   sub   — short secondary line (duration, role, type)
 *   note  — longer description shown in the itinerary and popup
 *   lat   — latitude
 *   lng   — longitude
 *   link  — optional external URL (Directions button), or null
 *
 * To add a stop: push a new object and renumber `n` values if you want the
 * markers to stay sequential. Order in this array controls render order within
 * each day section.
 */

window.STOPS = [
  // ==========================================================================
  // FRIDAY — 17 April
  // ==========================================================================
  {
    day: 'fri', n: 1, time: '14:44',
    name: 'Bath Spa Station',
    sub: 'Arrival',
    note: 'Walk to the house — ~15 min uphill through town (1.1 mi).',
    lat: 51.377733, lng: -2.356989,
    link: null,
  },
  {
    day: 'fri', n: 2, time: '15:00',
    name: '6 Western Terrace',
    sub: 'Base',
    note: 'Drop bags, quick cuppa.',
    lat: 51.3827445, lng: -2.372941,
    link: null,
  },
  {
    day: 'fri', n: 3, time: '16:00',
    name: 'Royal Crescent & The Circus',
    sub: 'Golden-hour walk, 75 min',
    note: '5 min from the house. Best light on the Crescent late afternoon. Loop down through Royal Victoria Park back towards town.',
    lat: 51.387056, lng: -2.369254,
    link: null,
  },
  {
    day: 'fri', n: 4, time: '19:00',
    name: 'The Raven',
    sub: 'Dinner, ~2hr',
    note: 'Their pies are the signature — Raven Ale hot pie with mash. Book ahead. Ground-floor booths are best.',
    lat: 51.3831601, lng: -2.3619316,
    link: 'https://maps.google.com/?cid=15953782122556872433',
  },

  // ==========================================================================
  // SATURDAY — 18 April
  // ==========================================================================
  {
    day: 'sat', n: 5, time: '09:57',
    name: 'Bath Spa Station',
    sub: 'Pickup',
    note: 'Meet arrivals.',
    lat: 51.377733, lng: -2.356989,
    link: null,
  },
  {
    day: 'sat', n: 6, time: '10:10',
    name: "Colonna & Small's",
    sub: 'Coffee + Bertinet pastries',
    note: 'World-class speciality coffee — staff love guiding you through beans. Grab pastries from Bertinet Bakery 90 sec away on New Bond St Place.',
    lat: 51.3827446, lng: -2.3644114,
    link: 'https://colonnacoffee.com/pages/colonna-smalls-bath',
  },
  {
    day: 'sat', n: 7, time: '10:40',
    name: '6 Western Terrace',
    sub: 'Drop bags, 15 min',
    note: 'Walk new arrivals up to the house, drop bags, quick look around — then back into town.',
    lat: 51.3827445, lng: -2.372941,
    link: null,
  },
  {
    day: 'sat', n: 8, time: '11:00',
    name: 'Walcot Street',
    sub: 'Charity shops, 45 min',
    note: "Bath's bohemian strip. Julian House (huge book section over two floors), Save The Children, plus vintage/antique shops.",
    lat: 51.385, lng: -2.3596,
    link: null,
  },
  {
    day: 'sat', n: 9, time: '11:50',
    name: "Mr B's Emporium of Reading Delights",
    sub: 'Bookshop, 30 min',
    note: 'The independent bookshop everyone raves about — cosy, beautifully curated, staff actually read.',
    lat: 51.3835238, lng: -2.3622967,
    link: 'http://www.mrbsemporium.com/',
  },
  {
    day: 'sat', n: 10, time: '12:30',
    name: 'Bath Abbey & Roman Baths',
    sub: 'Main sights (exterior)',
    note: 'Tick off the main sights — Abbey, Pump Room, Roman Baths entrance, Pulteney Bridge round the corner.',
    lat: 51.3814, lng: -2.3589,
    link: null,
  },
  {
    day: 'sat', n: 11, time: '13:00',
    name: 'Solina Pasta',
    sub: 'Lunch, walk-ins only',
    note: 'Arrive ~13:00 before it fills. Shellfish bisque pasta and tiramisu are the standouts.',
    lat: 51.3823323, lng: -2.3577141,
    link: 'https://www.solinapasta.com/',
  },
  {
    day: 'sat', n: 12, time: '14:20',
    name: 'Topping & Company',
    sub: 'Bookshop, 25 min',
    note: 'Grand, library-ladder bookshop right by the Abbey. Free tea/coffee while you browse.',
    lat: 51.3809592, lng: -2.3583473,
    link: 'https://www.toppingbooks.co.uk/',
  },
  {
    day: 'sat', n: 13, time: '14:50',
    name: 'Swoon Gelato',
    sub: 'Takeaway cones',
    note: 'Eat as you walk to North Parade for the bus.',
    lat: 51.3815269, lng: -2.3633226,
    link: 'http://www.swoononaspoon.co.uk/',
  },
  {
    day: 'sat', n: 14, time: '15:10',
    name: 'U1 Bus → Bathwick Hill',
    sub: 'From North Parade',
    note: "Get off at the Cleveland Walk / National Trust stop — that's the trailhead.",
    lat: 51.3801, lng: -2.358,
    link: null,
  },
  {
    day: 'sat', n: 15, time: '15:25',
    name: 'Bath Skyline Walk',
    sub: 'Start: Cleveland Walk, ~60 min',
    note: 'Walk clockwise up to Sham Castle, loop through Bathwick Fields, descend on foot for the panorama. Sturdy shoes — mud likely.',
    lat: 51.3819, lng: -2.3463,
    link: null,
  },
  {
    day: 'sat', n: 16, time: '17:00',
    name: 'Back at the house',
    sub: 'Shower, chill, ~2hr',
    note: 'Reset before evening.',
    lat: 51.3827445, lng: -2.372941,
    link: null,
  },
  {
    day: 'sat', n: 17, time: '19:30',
    name: 'The Raven or pizza + film',
    sub: 'Option A or B',
    note: 'Option A: The Raven — cards, pints, pies (upstairs for food). Open till midnight. Option B: Franco Manca or Dough Pizza delivery + film at home.',
    lat: 51.3831601, lng: -2.3619316,
    link: null,
  },

  // ==========================================================================
  // SUNDAY — 19 April
  // ==========================================================================
  {
    day: 'sun', n: 18, time: '08:30',
    name: 'House — wash king sheets',
    sub: 'First thing',
    note: "Strip both king beds, kick the wash on before anything else. Kids' rooms left as-is.",
    lat: 51.3827445, lng: -2.372941,
    link: null,
  },
  {
    day: 'sun', n: 19, time: '10:00',
    name: 'Runners → Saltford',
    sub: '12–18 km out-and-back',
    note: 'Drop to the canal / river towpath via Bath locks, head west on the Bristol & Bath Railway Path. Flat, scenic. Newbridge = 12 km turnaround; Saltford = 18 km. At sub-5:00/km → 60–90 min.',
    lat: 51.3827445, lng: -2.372941,
    link: null,
  },
  {
    day: 'sun', n: 20, time: '10:00',
    name: 'Thermae Bath Spa',
    sub: 'Alternative — 2 hr',
    note: 'Rooftop pool with skyline views is the highlight. No phones. Book ahead — weekend slots sell out. Bring swimwear.',
    lat: 51.3803643, lng: -2.3615092,
    link: 'https://www.thermaebathspa.com/',
  },
  {
    day: 'sun', n: 21, time: '14:00',
    name: 'The Marlborough Tavern',
    sub: 'Sunday roast',
    note: '5 min walk from the house. Beef and chicken roasts both excellent. Sticky toffee pudding to finish.',
    lat: 51.388305, lng: -2.369693,
    link: 'http://www.marlborough-tavern.com/',
  },
  {
    day: 'sun', n: 22, time: '16:30',
    name: 'Arsenal option',
    sub: 'Man City v Arsenal, Sky Sports',
    note: "The Marlborough likely won't show it. Sky pubs in town: The Huntsman, The Bell (Walcot St), The Pig & Fiddle. Or skip and head for an earlier train.",
    lat: 51.3838, lng: -2.359,
    link: null,
  },
  {
    day: 'sun', n: 23, time: '19:00',
    name: 'Bath Spa → Paddington',
    sub: 'Off-peak home',
    note: 'Sunday off-peak runs roughly half-hourly — typical departures xx:04 and xx:34. ~1h 20m. Last train c. 23:05.',
    lat: 51.377733, lng: -2.356989,
    link: null,
  },
];

window.DAY_COLORS = {
  fri: '#c97060',
  sat: '#7a6c45',
  sun: '#4a6b5d',
};

window.DAY_NAMES = {
  fri: 'Fri',
  sat: 'Sat',
  sun: 'Sun',
};
