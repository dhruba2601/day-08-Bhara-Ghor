// Assam-wide data for BharaGhor
const ASSAM_CITIES = [
  { name: "Bajali", coords: [26.4960, 91.1780], neighborhoods: ["Pathsala", "Patacharkuchi"] },
  { name: "Baksa", coords: [26.6025, 91.4172], neighborhoods: ["Mushalpur", "Barama"] },
  { name: "Barpeta", coords: [26.3190, 91.0048], neighborhoods: ["Howly", "Barpeta Road", "Sarthebari"] },
  { name: "Biswanath", coords: [26.7323, 93.1554], neighborhoods: ["Biswanath Chariali", "Gohpur", "Halem"] },
  { name: "Bongaigaon", coords: [26.4712, 90.5583], neighborhoods: ["Mayapuri", "New Bongaigaon", "Chapaguri"] },
  { name: "Cachar", coords: [24.8333, 92.7789], neighborhoods: ["Silchar", "Tarapur", "Link Road", "Rangirkhari", "Sonai Road"] },
  { name: "Charaideo", coords: [26.8920, 94.9010], neighborhoods: ["Sonari", "Moranhat", "Sapekhati"] },
  { name: "Chirang", coords: [26.5180, 90.5050], neighborhoods: ["Kajalgaon", "Basugaon", "Bijni"] },
  { name: "Darrang", coords: [26.4320, 92.0357], neighborhoods: ["Mangaldai", "Sipajhar", "Kharupetia"] },
  { name: "Dhemaji", coords: [27.4740, 94.5772], neighborhoods: ["Dhemaji Town", "Gogamukh", "Silapathar"] },
  { name: "Dhubri", coords: [26.0207, 89.9729], neighborhoods: ["Dhubri Town", "Gauripur", "Bilasipara"] },
  { name: "Dibrugarh", coords: [27.4728, 94.9120], neighborhoods: ["Chowkidingee", "Graham Bazar", "Milan Nagar", "Boiragimath"] },
  { name: "Dima Hasao", coords: [25.1833, 93.0167], neighborhoods: ["Haflong", "Umrongso", "Maibang"] },
  { name: "Goalpara", coords: [26.1714, 90.6277], neighborhoods: ["Goalpara Town", "Lakhipur", "Dudhnai"] },
  { name: "Golaghat", coords: [26.5222, 93.9774], neighborhoods: ["Bokakhat", "Sarupathar", "Golaghat Town"] },
  { name: "Hailakandi", coords: [24.6835, 92.5662], neighborhoods: ["Hailakandi Town", "Lala", "Algapur"] },
  { name: "Hojai", coords: [26.0022, 92.8611], neighborhoods: ["Hojai Town", "Lanka", "Lumding"] },
  { name: "Jorhat", coords: [26.7509, 94.2037], neighborhoods: ["Tarajan", "Baruah Chariali", "Na-Ali", "Jail Road"] },
  { name: "Kamrup", coords: [26.2441, 91.5644], neighborhoods: ["Amingaon", "Hajo", "Rangia", "Sualkuchi", "Boko", "Chaygaon"] },
  { name: "Kamrup Metropolitan", coords: [26.1445, 91.7362], neighborhoods: ["Guwahati", "Paltan Bazaar", "Ganeshguri", "Beltola", "Hatigaon", "Khanapara", "Jalukbari", "Uzan Bazar", "Zoo Road", "Chandmari", "Six Mile", "Panbazar", "Dispur", "Sonapur", "Azara", "Chandrapur"] },
  { name: "Karbi Anglong", coords: [25.8427, 93.4277], neighborhoods: ["Diphu", "Bokajan", "Howraghat"] },
  { name: "Karimganj", coords: [24.8649, 92.3592], neighborhoods: ["Karimganj Town", "Badarpur", "Patharkandi"] },
  { name: "Kokrajhar", coords: [26.4013, 90.2676], neighborhoods: ["Kokrajhar Town", "Gossaigaon", "Fakiragram"] },
  { name: "Lakhimpur", coords: [27.2343, 94.1039], neighborhoods: ["North Lakhimpur Town", "Bihpuria", "Narayanpur"] },
  { name: "Majuli", coords: [26.9634, 94.1802], neighborhoods: ["Garamur", "Kamalabari", "Auniati"] },
  { name: "Morigaon", coords: [26.2573, 92.2635], neighborhoods: ["Morigaon Town", "Jagiroad", "Bhuragaon"] },
  { name: "Nagaon", coords: [26.3478, 92.6840], neighborhoods: ["Haibargaon", "Panigaon", "Christianpatty"] },
  { name: "Nalbari", coords: [26.4468, 91.4347], neighborhoods: ["Nalbari Town", "Tihu", "Belsor"] },
  { name: "Sivasagar", coords: [26.9822, 94.6425], neighborhoods: ["Amguri", "Demow", "Sivasagar Town"] },
  { name: "Sonitpur", coords: [26.6338, 92.7926], neighborhoods: ["Tezpur", "Mission Chariali", "Ketekibari", "Dekargaon", "Napaam", "Dhekiajuli", "Balipara"] },
  { name: "South Salmara-Mankachar", coords: [25.8010, 89.9510], neighborhoods: ["Hatsingimari", "Mankachar"] },
  { name: "Tamulpur", coords: [26.6341, 91.5794], neighborhoods: ["Tamulpur Town", "Goreswar", "Kumarikata"] },
  { name: "Tinsukia", coords: [27.5002, 95.3621], neighborhoods: ["Bordoloi Nagar", "Daily Bazar", "Sripuria"] },
  { name: "Udalguri", coords: [26.7466, 92.1332], neighborhoods: ["Udalguri Town", "Tangla", "Bhairabkunda"] },
  { name: "West Karbi Anglong", coords: [25.8410, 92.5810], neighborhoods: ["Hamren", "Donkamokam"] }
];

// Firebase Configuration — Production
const firebaseConfig = {
  apiKey:            "AIzaSyBg0oXuIzDHDA59Gx8baExBhiVl1oDgtbE",
  authDomain:        "bharaghor-e806a.firebaseapp.com",
  projectId:         "bharaghor-e806a",
  storageBucket:     "bharaghor-e806a.firebasestorage.app",
  messagingSenderId: "1089118243307",
  appId:             "1:1089118243307:web:66e7b161c1a99f253931ae"
};

// Initialize Firebase
const firebaseIsConfigured = true;
if (!firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
}

// In-memory cache for listings updated in real-time
let cachedListings = [];

// Real-time Firestore database listener
function initListingsListener() {
  if (!firebaseIsConfigured) return;
  
  firebase.firestore().collection("listings")
    .onSnapshot(async (snapshot) => {
      if (snapshot.empty) {
        console.log("Firestore listings collection is empty.");
        cachedListings = [];
        const event = new CustomEvent("listingsUpdated", { detail: cachedListings });
        window.dispatchEvent(event);
        return;
      }

      cachedListings = snapshot.docs.map(doc => {
        const data = doc.data();
        let createdAtStr = new Date().toISOString();
        if (data.timestamp) {
          try {
            createdAtStr = data.timestamp.toDate().toISOString();
          } catch (e) {
            console.error("Error converting timestamp:", e);
          }
        }
        
        return {
          id: doc.id,
          title: data.title || "",
          city: data.city || "",
          neighborhood: data.neighborhood || "",
          address: data.address || "",
          coords: data.coordinates ? [data.coordinates.lat, data.coordinates.lng] : [26.1445, 91.7362],
          type: data.type || "Room",
          rent: Number(data.rent) || 0,
          deposit: Number(data.deposit) || 0,
          sharing: data.sharing || "Single",
          gender: data.gender || "Any",
          amenities: data.amenities || [],
          verified: data.verified || false,
          ownerName: data.ownerName || "",
          ownerPhone: data.ownerPhone || "",
          ownerEmail: data.ownerEmail || "",
          ownerUid: data.ownerUid || "",
          images: data.imageUrls ? data.imageUrls : (data.imageUrl ? [data.imageUrl] : ["https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=800&q=80"]),
          description: data.description || "",
          status: data.status || "Available",
          createdAt: createdAtStr
        };
      });
      // Notify app.js of updated listings data
      const event = new CustomEvent("listingsUpdated", { detail: cachedListings });
      window.dispatchEvent(event);
    }, (error) => {
      console.error("Firestore onSnapshot error:", error);
    });
}

// Auto-start listening if Firebase initialized
// Demo listings shown when Firebase is not yet configured
const DEMO_LISTINGS = [
  {
    id: "demo-1",
    title: "Furnished Single Room near Gauhati University",
    city: "Kamrup Metropolitan",
    neighborhood: "Jalukbari",
    address: "House No. 14, Jalukbari Road, Guwahati, Assam 781014",
    coords: [26.1530, 91.6780],
    type: "Room",
    rent: 4500,
    deposit: 9000,
    sharing: "Single",
    gender: "Male",
    amenities: ["Wifi", "Water Supply 24/7", "Two Wheeler Parking"],
    verified: true,
    ownerName: "Rajib Borah",
    ownerPhone: "9876543210",
    ownerEmail: "demo@bharaghor.in",
    ownerUid: "demo",
    images: ["https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=800&q=80"],
    description: "Well-ventilated single room with attached study table and almirah. 5 minutes walk to GU campus. Ideal for students and working professionals. Running water available 24/7.",
    status: "Available",
    createdAt: new Date().toISOString(),
    isDemo: true
  },
  {
    id: "demo-2",
    title: "Girls PG near Cotton University, Panbazar",
    city: "Kamrup Metropolitan",
    neighborhood: "Panbazar",
    address: "Near Cotton University Gate, Panbazar, Guwahati 781001",
    coords: [26.1873, 91.7434],
    type: "PG",
    rent: 5500,
    deposit: 5500,
    sharing: "Double",
    gender: "Female",
    amenities: ["Wifi", "Food Included", "Water Supply 24/7", "Security Guard"],
    verified: true,
    ownerName: "Minu Kalita",
    ownerPhone: "8765432109",
    ownerEmail: "demo2@bharaghor.in",
    ownerUid: "demo2",
    images: ["https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=800&q=80"],
    description: "Safe and clean PG exclusively for girls. Homemade food provided twice a day. Close to Cotton University, banks, and medical stores. CCTV installed.",
    status: "Available",
    createdAt: new Date().toISOString(),
    isDemo: true
  },
  {
    id: "demo-3",
    title: "1BHK Flat for Family – Chandmari Area",
    city: "Kamrup Metropolitan",
    neighborhood: "Chandmari",
    address: "Block C, Chandmari Housing, Near Chandmari Flyover, Guwahati 781003",
    coords: [26.1710, 91.7520],
    type: "Flat",
    rent: 9000,
    deposit: 18000,
    sharing: "Full Flat",
    gender: "Family",
    amenities: ["Car Parking", "Water Supply 24/7", "Power Backup", "Balcony"],
    verified: false,
    ownerName: "Pranjal Das",
    ownerPhone: "7654321098",
    ownerEmail: "demo3@bharaghor.in",
    ownerUid: "demo3",
    images: ["https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=800&q=80"],
    description: "Spacious 1BHK flat with hall, kitchen, and attached bathroom. Suitable for small family or couple. Ground floor, easy access. Close to main market and bus stand.",
    status: "Available",
    createdAt: new Date().toISOString(),
    isDemo: true
  },
  {
    id: "demo-4",
    title: "Affordable Room for Students – Tezpur Town",
    city: "Sonitpur",
    neighborhood: "Tezpur",
    address: "Near Tezpur Central Bus Stand, Mission Chariali, Tezpur 784001",
    coords: [26.6330, 92.7920],
    type: "Room",
    rent: 3000,
    deposit: 6000,
    sharing: "Single",
    gender: "Any",
    amenities: ["Water Supply 24/7", "Two Wheeler Parking"],
    verified: false,
    ownerName: "Biju Saikia",
    ownerPhone: "6543210987",
    ownerEmail: "demo4@bharaghor.in",
    ownerUid: "demo4",
    images: ["https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=800&q=80"],
    description: "Budget-friendly room ideal for students and working individuals. Shared bathroom with 2 other tenants. Owner lives nearby. Very close to Tezpur University transport point.",
    status: "Available",
    createdAt: new Date().toISOString(),
    isDemo: true
  },
  {
    id: "demo-5",
    title: "Double Sharing PG near Dibrugarh University",
    city: "Dibrugarh",
    neighborhood: "Chowkidingee",
    address: "Chowkidingee Road, Near Dibrugarh University, Dibrugarh 786004",
    coords: [27.4710, 94.9100],
    type: "PG",
    rent: 4000,
    deposit: 4000,
    sharing: "Double",
    gender: "Male",
    amenities: ["Wifi", "Water Supply 24/7", "Food Included"],
    verified: true,
    ownerName: "Hemanta Gogoi",
    ownerPhone: "9432109876",
    ownerEmail: "demo5@bharaghor.in",
    ownerUid: "demo5",
    images: ["https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=800&q=80"],
    description: "Double sharing PG for male students. Rice and dal included in rent. Very near to DU campus. Peaceful neighborhood with 24/7 water. Own attached bathroom.",
    status: "Available",
    createdAt: new Date().toISOString(),
    isDemo: true
  }
];

if (firebaseIsConfigured && firebase.apps.length) {
  initListingsListener();
} else {
  // Firebase not configured — show demo listings so the app is not blank
  cachedListings = DEMO_LISTINGS;
}

function getListings() {
  return cachedListings;
}

function saveListings(listings) {
  console.warn("saveListings is deprecated; listings are directly synchronized with Firestore.");
}

async function addListing(listing) {
  const email = listing.ownerEmail || "demo@bharaghor.in";
  if (email !== "bharaghorassam@gmail.com") {
    let activeCount = 0;
    if (firebaseIsConfigured && firebase.apps.length && firebase.auth) {
      const db = firebase.firestore();
      const snapshot = await db.collection("listings")
        .where("ownerEmail", "==", email)
        .get();
      activeCount = snapshot.docs.filter(doc => doc.data().status !== "Quarantined").length;
    } else {
      activeCount = cachedListings.filter(l => l.ownerEmail === email && l.status !== "Quarantined").length;
    }
    
    if (activeCount >= 2) {
      throw new Error("Limit Reached: You have reached the maximum of 2 active listings. Please verify your identity with support to request a higher limit.");
    }
  }

  if (!firebaseIsConfigured) {
    const newDemoId = "demo-" + (cachedListings.length + 1);
    const newDemoItem = {
      id: newDemoId,
      title: listing.title,
      city: listing.city,
      neighborhood: listing.neighborhood,
      address: listing.address,
      coords: listing.coords,
      type: listing.type,
      rent: Number(listing.rent) || 0,
      deposit: Number(listing.deposit) || 0,
      sharing: listing.sharing,
      gender: listing.gender,
      amenities: listing.amenities || [],
      verified: false,
      ownerName: listing.ownerName,
      ownerPhone: listing.ownerPhone,
      ownerEmail: listing.ownerEmail,
      ownerUid: "demo-user",
      images: listing.images || ["https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=800&q=80"],
      description: listing.description,
      status: "Available",
      createdAt: new Date().toISOString(),
      isDemo: true
    };
    cachedListings.push(newDemoItem);
    const event = new CustomEvent("listingsUpdated", { detail: cachedListings });
    window.dispatchEvent(event);
    return newDemoId;
  }
  
  const db = firebase.firestore();
  const docRef = await db.collection("listings").add({
    title: listing.title,
    city: listing.city,
    neighborhood: listing.neighborhood,
    address: listing.address,
    coordinates: {
      lat: listing.coords[0],
      lng: listing.coords[1]
    },
    type: listing.type,
    rent: Number(listing.rent) || 0,
    deposit: Number(listing.deposit) || 0,
    sharing: listing.sharing,
    gender: listing.gender,
    amenities: listing.amenities || [],
    verified: false,
    ownerName: listing.ownerName,
    ownerPhone: listing.ownerPhone,
    ownerEmail: listing.ownerEmail,
    ownerUid: firebase.auth().currentUser ? firebase.auth().currentUser.uid : "unknown",
    imageUrl: (listing.images && listing.images[0]) ? listing.images[0] : "",
    imageUrls: listing.images || [],
    status: "Available",
    timestamp: firebase.firestore.FieldValue.serverTimestamp()
  });
  return docRef.id;
}

async function reportListing(id, reporterEmail) {
  if (!firebaseIsConfigured) {
    const item = cachedListings.find(l => l.id === id);
    if (item) {
      if (!item.reportedBy) item.reportedBy = [];
      if (!item.reportedBy.includes(reporterEmail)) {
        item.reportedBy.push(reporterEmail);
      }
      if (item.reportedBy.length >= 2) {
        item.status = "Quarantined";
        const event = new CustomEvent("listingsUpdated", { detail: cachedListings });
        window.dispatchEvent(event);
        return true;
      }
    }
    return false;
  }
  
  const db = firebase.firestore();
  const docRef = db.collection("listings").doc(id);
  
  return db.runTransaction(async (transaction) => {
    const doc = await transaction.get(docRef);
    if (!doc.exists) return false;
    
    const data = doc.data();
    let reportedBy = data.reportedBy || [];
    if (!reportedBy.includes(reporterEmail)) {
      reportedBy.push(reporterEmail);
    }
    
    const updates = { reportedBy: reportedBy };
    let quarantined = false;
    if (reportedBy.length >= 2) {
      updates.status = "Quarantined";
      quarantined = true;
    }
    
    transaction.update(docRef, updates);
    return quarantined;
  });
}

async function toggleListingStatus(id) {
  if (!firebaseIsConfigured) return null;
  const db = firebase.firestore();
  const docRef = db.collection("listings").doc(id);
  const doc = await docRef.get();
  if (doc.exists) {
    const currentStatus = doc.data().status || "Available";
    const newStatus = currentStatus === "Rented Out" ? "Available" : "Rented Out";
    await docRef.update({ status: newStatus });
    return { ...doc.data(), id: id, status: newStatus };
  }
  return null;
}

async function updateListing(id, updatedFields) {
  if (!firebaseIsConfigured) return null;
  const db = firebase.firestore();
  const docRef = db.collection("listings").doc(id);
  
  const formattedFields = {};
  if (updatedFields.title !== undefined) formattedFields.title = updatedFields.title;
  if (updatedFields.rent !== undefined) formattedFields.rent = Number(updatedFields.rent) || 0;
  if (updatedFields.deposit !== undefined) formattedFields.deposit = Number(updatedFields.deposit) || 0;
  if (updatedFields.description !== undefined) formattedFields.description = updatedFields.description;
  if (updatedFields.verified !== undefined) formattedFields.verified = Boolean(updatedFields.verified);
  
  await docRef.update(formattedFields);
  const doc = await docRef.get();
  return { ...doc.data(), id: id };
}

async function deleteListing(id) {
  if (!firebaseIsConfigured) return;
  const db = firebase.firestore();
  await db.collection("listings").doc(id).delete();
}

async function clearAllListings() {
  if (!firebaseIsConfigured) return;
  const db = firebase.firestore();
  const snapshot = await db.collection("listings").get();
  const batch = db.batch();
  snapshot.docs.forEach(doc => {
    batch.delete(doc.ref);
  });
  await batch.commit();
  console.log("All listings deleted from Firestore.");
}

function getCities() {
  return ASSAM_CITIES;
}

// Detailed Blog Post Data
const BLOG_POSTS = [
  {
    id: "post-1",
    tag: "Renter Guides",
    title: "Guwahati Student Room Hunting Checklist: Top 5 Areas",
    desc: "A detailed breakdown of neighborhoods like Paltan Bazaar, Ganeshguri, and Jalukbari near Gauhati University. Compare rent structures and transport.",
    date: "June 03, 2026",
    read: "5 min read",
    img: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=600&q=80",
    content: `
    <p>Room hunting in Guwahati as a student can be both exciting and challenging. Known as the gateway to the Northeast, Guwahati hosts premier institutions like Gauhati University, Cotton University, and Assam Engineering College. Finding the right neighborhood can make or break your academic year. Here's a curated list of student-friendly areas:</p>
    
    <h3>1. Jalukbari</h3>
    <p>Home to Gauhati University and Assam Engineering College, Jalukbari is the ultimate student hub. Accommodation options range from budget PGs to shared flat rentals. Fooding is highly affordable and transport connectivity is strong.</p>
    <ul>
      <li><strong>Average Rent:</strong> ₹3,000 - ₹6,000 per bed (PG/Sharing)</li>
      <li><strong>Transit:</strong> Excellent connectivity via local city buses.</li>
      <li><strong>Atmosphere:</strong> Energetic, academic, and student-focused.</li>
    </ul>

    <h3>2. Ganeshguri</h3>
    <p>A bustling commercial area in the center of the city, ideal for students who want proximity to coaching institutes, shopping hubs, and standard PG complexes.</p>
    <ul>
      <li><strong>Average Rent:</strong> ₹5,000 - ₹8,500 per bed.</li>
      <li><strong>Transit:</strong> Center point for local shared taxis and city buses.</li>
    </ul>
    `
  },
  {
    id: "post-2",
    tag: "Landlord Tips",
    title: "How to Rent Out Your PG in Assam without Broker Commission",
    desc: "Learn how listing on direct room finders like BharaGhor gets you direct calls from students and bachelors without paying middleman fees.",
    date: "May 28, 2026",
    read: "4 min read",
    img: "https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=600&q=80",
    content: `
    <p>Renting out your room, flat, or paying guest (PG) facility often feels like a choice between spending weekends searching for tenants manually, or paying hefty brokerage commissions. By listing directly on BharaGhor, you talk straight to verified bachelors. There are no middleman fees, which translates to competitive pricing and faster occupancy.</p>
    `
  },
  {
    id: "post-3",
    tag: "Legal & Finance",
    title: "Navigating Rental Agreements in Assam: Security Deposits & Rules",
    desc: "Understand typical security deposit structures, notice periods, and agreement terms in towns like Guwahati, Dibrugarh, and Silchar.",
    date: "June 08, 2026",
    read: "6 min read",
    img: "https://images.unsplash.com/photo-1450133064473-71024230f91b?auto=format&fit=crop&w=600&q=80",
    content: `
    <p>Before moving into your new room or flat in Assam, having a clear and written rental agreement is crucial. Many disputes between owners and tenants arise from simple misunderstandings. Here is what you need to pay attention to:</p>
    <h3>1. Security Deposits</h3>
    <p>In major Assam cities, owners typically request a deposit of 2 months' rent. Ensure the agreement details exactly when and how the deposit will be refunded upon move-out.</p>
    <h3>2. Notice Periods</h3>
    <p>A standard notice period is 1 month for either party. Make sure this is documented so you aren't forced to vacate suddenly or lose your deposit due to short notice.</p>
    `
  },
  {
    id: "post-4",
    tag: "Safety Guides",
    title: "Staying Safe: How to Avoid Rental Scams on Direct Platforms",
    desc: "A quick guide on verifying landlords, inspecting properties in person, and handling security payments safely without broker mediation.",
    date: "June 09, 2026",
    read: "4 min read",
    img: "https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=600&q=80",
    content: `
    <p>Direct listing platforms like BharaGhor eliminate middleman commissions, letting you talk straight to owners. However, because there are no brokers checking identities, you must verify details yourself. Follow these safety rules:</p>
    <h3>1. Inspect Before Paying</h3>
    <p>Never send token money or security deposits before visiting the property in person. Check that the rooms exist and match the images posted.</p>
    <h3>2. Verify Owner Credentials</h3>
    <p>Meet the owner face-to-face. Ask neighbors or building association representatives about the landlord before signing anything.</p>
    `
  },
  {
    id: "post-5",
    tag: "Platform Updates",
    title: "Scaling Direct Rentals to Small Towns and Districts of Assam",
    desc: "Why listing platforms frequently overlook towns like Tamulpur, Kokrajhar, or Dhemaji, and how BharaGhor is bridging the digital divide for local homeowners.",
    date: "June 10, 2026",
    read: "5 min read",
    img: "https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?auto=format&fit=crop&w=600&q=80",
    content: `
    <p>Most commercial property platforms focus solely on major tier-1 and tier-2 hubs. For towns and villages in regional Assam, direct listing options are practically non-existent. BharaGhor was founded to solve this exact problem.</p>
    <h3>Why Small Towns Matter</h3>
    <p>Students and professionals moving to district headquarters (like Kokrajhar, Dhemaji, or Majuli) face extreme trouble finding rooms. By structuring our database across all 35 official districts, we give local homeowners a completely free channel to post verified rooms directly.</p>
    `
  },
  {
    id: "post-6",
    tag: "Student Accommodation",
    title: "A Tenant’s Guide to Jorhat & Dibrugarh: High-Value Areas Near Universities",
    desc: "An essential manual comparing rent structures, PG facilities, and water quality near Jorhat Engineering College and Dibrugarh University.",
    date: "June 12, 2026",
    read: "5 min read",
    img: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=600&q=80",
    content: `
    <p>Jorhat and Dibrugarh are the prime academic centers of Upper Assam, hosting thousands of students migrating from every corner of the Northeast. Finding affordable PGs or flat shares near major colleges can be competitive. This guide highlights the best areas, transport connections, and rent rates near Dibrugarh University and Jorhat Engineering College.</p>
    
    <h3>1. Jorhat: Na-Ali, Jail Road & Baruah Chariali</h3>
    <p>For students at JEC or Jorhat Medical College, Na-Ali and Jail Road offer excellent budget rooms. Baruah Chariali is a bit busier but provides immediate access to restaurants, libraries, and coaching centers.</p>
    <ul>
      <li><strong>Na-Ali rent index:</strong> ₹2,500 - ₹4,500 per month (single room)</li>
      <li><strong>Jail Road PGs:</strong> ₹5,000 - ₹7,000 (usually includes fooding)</li>
      <li><strong>Highlight:</strong> 24-hour running water is common, though iron filters are recommended.</li>
    </ul>

    <h3>2. Dibrugarh: Chowkidingee & Milan Nagar</h3>
    <p>Milan Nagar and Chowkidingee are peaceful residential areas popular with university scholars. Milan Nagar has wide streets and is highly safe for female bachelors.</p>
    <ul>
      <li><strong>Milan Nagar flat shares:</strong> ₹3,500 - ₹5,000 per bed.</li>
      <li><strong>Chowkidingee Rooms:</strong> ₹3,000 - ₹4,500 per month.</li>
    </ul>
    `
  }
];

function getBlogPosts() {
  return BLOG_POSTS;
}

function getBlogPost(id) {
  return BLOG_POSTS.find(p => p.id === id) || null;
}

const ASSAM_SEARCH_INDEX = [
  // Districts/Cities
  { name: "Bajali", type: "district", city: "Bajali", coords: [26.4960, 91.1780] },
  { name: "Baksa", type: "district", city: "Baksa", coords: [26.6025, 91.4172] },
  { name: "Barpeta", type: "district", city: "Barpeta", coords: [26.3190, 91.0048] },
  { name: "Biswanath", type: "district", city: "Biswanath", coords: [26.7323, 93.1554] },
  { name: "Bongaigaon", type: "district", city: "Bongaigaon", coords: [26.4712, 90.5583] },
  { name: "Cachar", type: "district", city: "Cachar", coords: [24.8333, 92.7789] },
  { name: "Charaideo", type: "district", city: "Charaideo", coords: [26.8920, 94.9010] },
  { name: "Chirang", type: "district", city: "Chirang", coords: [26.5180, 90.5050] },
  { name: "Darrang", type: "district", city: "Darrang", coords: [26.4320, 92.0357] },
  { name: "Dhemaji", type: "district", city: "Dhemaji", coords: [27.4740, 94.5772] },
  { name: "Dhubri", type: "district", city: "Dhubri", coords: [26.0207, 89.9729] },
  { name: "Dibrugarh", type: "district", city: "Dibrugarh", coords: [27.4728, 94.9120] },
  { name: "Dima Hasao", type: "district", city: "Dima Hasao", coords: [25.1833, 93.0167] },
  { name: "Goalpara", type: "district", city: "Goalpara", coords: [26.1714, 90.6277] },
  { name: "Golaghat", type: "district", city: "Golaghat", coords: [26.5222, 93.9774] },
  { name: "Hailakandi", type: "district", city: "Hailakandi", coords: [24.6835, 92.5662] },
  { name: "Hojai", type: "district", city: "Hojai", coords: [26.0022, 92.8611] },
  { name: "Jorhat", type: "district", city: "Jorhat", coords: [26.7509, 94.2037] },
  { name: "Kamrup", type: "district", city: "Kamrup", coords: [26.2441, 91.5644] },
  { name: "Kamrup Metropolitan", type: "district", city: "Kamrup Metropolitan", coords: [26.1445, 91.7362] },
  { name: "Karbi Anglong", type: "district", city: "Karbi Anglong", coords: [25.8427, 93.4277] },
  { name: "Karimganj", type: "district", city: "Karimganj", coords: [24.8649, 92.3592] },
  { name: "Kokrajhar", type: "district", city: "Kokrajhar", coords: [26.4013, 90.2676] },
  { name: "Lakhimpur", type: "district", city: "Lakhimpur", coords: [27.2343, 94.1039] },
  { name: "Majuli", type: "district", city: "Majuli", coords: [26.9634, 94.1802] },
  { name: "Morigaon", type: "district", city: "Morigaon", coords: [26.2573, 92.2635] },
  { name: "Nagaon", type: "district", city: "Nagaon", coords: [26.3478, 92.6840] },
  { name: "Nalbari", type: "district", city: "Nalbari", coords: [26.4468, 91.4347] },
  { name: "Sivasagar", type: "district", city: "Sivasagar", coords: [26.9822, 94.6425] },
  { name: "Sonitpur", type: "district", city: "Sonitpur", coords: [26.6338, 92.7926] },
  { name: "South Salmara-Mankachar", type: "district", city: "South Salmara-Mankachar", coords: [25.8010, 89.9510] },
  { name: "Tamulpur", type: "district", city: "Tamulpur", coords: [26.6341, 91.5794] },
  { name: "Tinsukia", type: "district", city: "Tinsukia", coords: [27.5002, 95.3621] },
  { name: "Udalguri", type: "district", city: "Udalguri", coords: [26.7466, 92.1332] },
  { name: "West Karbi Anglong", type: "district", city: "West Karbi Anglong", coords: [25.8410, 92.5810] },

  // Colleges & Universities
  { name: "Cotton University", type: "college", city: "Kamrup Metropolitan", coords: [26.1887, 91.7466] },
  { name: "Gauhati University", type: "college", city: "Kamrup Metropolitan", coords: [26.1558, 91.6626] },
  { name: "Assam Engineering College (AEC)", type: "college", city: "Kamrup Metropolitan", coords: [26.1415, 91.6610] },
  { name: "Tezpur University", type: "college", city: "Sonitpur", coords: [26.7008, 92.8304] },
  { name: "Dibrugarh University", type: "college", city: "Dibrugarh", coords: [27.4560, 94.8988] },
  { name: "Jorhat Engineering College (JEC)", type: "college", city: "Jorhat", coords: [26.7450, 94.2494] },
  { name: "Silchar Medical College", type: "college", city: "Cachar", coords: [24.8105, 92.8020] },

  // Neighborhoods
  { name: "Paltan Bazaar", type: "neighborhood", city: "Kamrup Metropolitan", coords: [26.1770, 91.7538] },
  { name: "Ganeshguri", type: "neighborhood", city: "Kamrup Metropolitan", coords: [26.1519, 91.7811] },
  { name: "Jalukbari", type: "neighborhood", city: "Kamrup Metropolitan", coords: [26.1491, 91.6698] },
  { name: "Zoo Road", type: "neighborhood", city: "Kamrup Metropolitan", coords: [26.1662, 91.7725] },
  { name: "Panbazar", type: "neighborhood", city: "Kamrup Metropolitan", coords: [26.1880, 91.7450] },
  { name: "Sonapur", type: "neighborhood", city: "Kamrup Metropolitan", coords: [26.1190, 91.9750] },
  { name: "Amingaon", type: "neighborhood", city: "Kamrup", coords: [26.1878, 91.6761] },
  { name: "Hajo", type: "neighborhood", city: "Kamrup", coords: [26.2497, 91.5230] },
  { name: "Rangia", type: "neighborhood", city: "Kamrup", coords: [26.4442, 91.6167] },
  { name: "Sualkuchi", type: "neighborhood", city: "Kamrup", coords: [26.2167, 91.6250] },
  { name: "Graham Bazar", type: "neighborhood", city: "Dibrugarh", coords: [27.4815, 94.9080] },
  { name: "Milan Nagar", type: "neighborhood", city: "Dibrugarh", coords: [27.4855, 94.9248] },
  { name: "Tarajan", type: "neighborhood", city: "Jorhat", coords: [26.7575, 94.1955] },
  { name: "Mission Chariali", type: "neighborhood", city: "Sonitpur", coords: [26.6508, 92.7795] },
  { name: "Rangirkhari", type: "neighborhood", city: "Cachar", coords: [24.8115, 92.7885] }
];

function getSearchIndex() {
  return ASSAM_SEARCH_INDEX;
}

// Export references for use globally in app.js
window.RoomData = {
  getSearchIndex,
  getCities,
  getListings,
  addListing,
  saveListings,
  toggleListingStatus,
  updateListing,
  deleteListing,
  clearAllListings,
  getBlogPosts,
  getBlogPost,
  reportListing
};
