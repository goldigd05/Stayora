// Sample places. Kharcha aur timing andaze wale hain; publish se pehle check karo.
const place = (title, category, location, state, lng, lat, ticket, foodCost, localCost, visitHours, bestTime, timing, howToReach, safetyTip, description) => ({
  title, category, location, state, country: "India",
  ticket, foodCost, localCost, visitHours, bestTime, timing, howToReach, safetyTip, description,
  geometry: { type: "Point", coordinates: [lng, lat] },
});

const data = [
  place("Golden Temple", "Temple", "Amritsar", "Punjab", 74.8765, 31.62, 0, 200, 150, 3,
    "October to March", "Open almost all day", "Amritsar station se auto ya e-rickshaw",
    "Sir dhak kar jayein aur bheed me saman sambhalein", "Sikhon ka pavitra gurudwara, sarovar ke beech."),
  place("Taj Mahal", "Historical", "Agra", "Uttar Pradesh", 78.0421, 27.1751, 250, 300, 250, 3,
    "October to March", "Sunrise to sunset, Friday band", "Agra Cantt station se auto ya taxi",
    "Ticket sirf official counter ya website se lein", "Safed sangemarmar ka mashhoor maqbara."),
  place("Valley of Flowers", "Nature", "Chamoli", "Uttarakhand", 79.605, 30.728, 200, 500, 700, 8,
    "July to September", "Din me hi entry", "Govindghat se Ghangaria trek, phir valley",
    "Mausam check karein, achhe jute pehnein", "Phoolon se bhari pahadi ghati."),
  place("Manali", "Hill Station", "Manali", "Himachal Pradesh", 77.1892, 32.2432, 0, 600, 800, 8,
    "March to June", "Poora din", "Delhi se overnight bus",
    "Sardi me raste band ho sakte hain", "Pahad, nadi aur barf wala hill station."),
  place("Palolem Beach", "Beach", "Canacona", "Goa", 74.023, 15.01, 0, 600, 500, 4,
    "November to February", "Poora din", "Canacona station se auto",
    "Lifeguard ke bina gehre paani me na jayein", "Shaant aur sundar beach."),
  place("National Museum", "Museum", "New Delhi", "Delhi", 77.2195, 28.6118, 20, 250, 150, 3,
    "Saal bhar", "10 AM to 6 PM, Monday band", "Central Secretariat metro se paas",
    "Bade bag andar le jane se bachein", "Bharat ke itihas ki cheezon ka bada sangrahalay."),
  place("Johari Bazaar", "Market", "Jaipur", "Rajasthan", 75.8267, 26.92, 0, 250, 150, 2,
    "October to March", "Din aur shaam", "Badi Chaupar metro se paidal",
    "Mol-bhav karein, saman sambhalein", "Gehne aur kapdon ka purana bazaar."),
  place("India Gate", "Other", "New Delhi", "Delhi", 77.2295, 28.6129, 0, 200, 100, 2,
    "October to March", "Poora din", "Central Secretariat metro se auto",
    "Shaam ko bheed me saman ka dhyan rakhein", "War memorial aur ghoomne ki khuli jagah."),
];

module.exports = { data };