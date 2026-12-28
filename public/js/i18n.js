/* Website ka English <-> Hindi language switch.
   Pages English me hi banti hain; Hindi chunne par ye script screen ka text badal deti hai.
   Naya English text jodo to uski Hindi niche HI list me bhi jodo. */
(() => {
    'use strict'

    const HI = {
        // Header, menu, footer
        "Plan your next trip with Stayora": "Stayora के साथ अपनी अगली यात्रा की योजना बनाएँ",
        "Explore places": "जगहें देखें",
        "Home": "होम",
        "Budget planner": "बजट प्लानर",
        "Contact": "संपर्क",
        "Contact:": "संपर्क:",
        "About Us": "हमारे बारे में",
        "About us": "हमारे बारे में",
        "About": "परिचय",
        "Listings": "जगहें",
        "Planner": "प्लानर",
        "My dashboard": "मेरा डैशबोर्ड",
        "Dashboard": "डैशबोर्ड",
        "My wishlist": "मेरी विशलिस्ट",
        "Wishlist": "विशलिस्ट",
        "Add a place": "जगह जोड़ें",
        "Dark mode": "डार्क मोड",
        "Light mode": "लाइट मोड",
        "Switch to dark theme": "डार्क थीम चालू करें",
        "Switch to light theme": "लाइट थीम चालू करें",
        "Log in": "लॉग इन",
        "Login": "लॉग इन",
        "Sign up": "साइन अप",
        "Sign Up": "साइन अप",
        "Settings": "सेटिंग्स",
        "Admin": "एडमिन",
        "Log out": "लॉग आउट",
        "Open menu": "मेनू खोलें",
        "Main": "मुख्य",
        "Quick links": "ज़रूरी लिंक",
        "Stayora home": "Stayora होम",
        "Search destinations": "जगह खोजें",
        "Where": "कहाँ",
        "Search": "खोजें",
        "Search places, cities, or destinations": "जगह, शहर या घूमने की जगह खोजें",
        "Search places and destinations": "जगहें खोजें",
        "Search a place, city, or destination": "कोई जगह या शहर खोजें",
        "Your email is not verified. Verify it to add or edit places, review, report, or send feedback.": "आपका ईमेल वेरिफ़ाई नहीं हुआ है। जगह जोड़ने या बदलने, रिव्यू, रिपोर्ट या फ़ीडबैक के लिए उसे वेरिफ़ाई करें।",
        "Resend verification email": "वेरिफ़िकेशन ईमेल दोबारा भेजें",
        "Privacy": "प्राइवेसी",
        "Terms": "शर्तें",

        // Home aur explore
        "Discover places.": "नई जगहें खोजें।",
        "Plan better trips.": "बेहतर यात्रा की योजना बनाएँ।",
        "Explore places to visit, read local tips and reviews, and check estimated costs before you go.": "घूमने की जगहें देखें, स्थानीय सुझाव और रिव्यू पढ़ें, और जाने से पहले अनुमानित खर्च जानें।",
        "Find places": "जगहें खोजें",
        "Plan your budget": "अपना बजट बनाएँ",
        "Your next destination starts here": "आपकी अगली मंज़िल यहीं से शुरू होती है",
        "Browse travel guides for places, local tips, reviews, and estimated costs.": "जगहों की ट्रैवल गाइड, स्थानीय सुझाव, रिव्यू और अनुमानित खर्च देखें।",
        "Explore all places": "सभी जगहें देखें",
        "Explore by category": "श्रेणी के हिसाब से देखें",
        "Temple": "मंदिर",
        "Historical": "ऐतिहासिक",
        "Nature": "प्रकृति",
        "Hill Station": "हिल स्टेशन",
        "Beach": "समुद्र तट",
        "Museum": "संग्रहालय",
        "Market": "बाज़ार",
        "Other": "अन्य",
        "Budget": "बजट",
        "Under ₹500": "₹500 से कम",
        "Under ₹1000": "₹1000 से कम",
        "From inspiration to a practical plan": "विचार से लेकर पक्की योजना तक",
        "Discover places": "जगहें खोजें",
        "Find destinations and useful visitor information shared by the community.": "लोगों द्वारा साझा की गई जगहें और काम की जानकारी पाएँ।",
        "Compare the details": "जानकारी की तुलना करें",
        "Check reviews, local tips, and estimated daily costs before choosing where to go.": "कहाँ जाना है, यह चुनने से पहले रिव्यू, स्थानीय सुझाव और रोज़ का अनुमानित खर्च देखें।",
        "Use the trip planner to build a simple day-by-day plan around your budget.": "ट्रिप प्लानर से अपने बजट के अनुसार हर दिन की आसान योजना बनाएँ।",
        "Recently added places": "हाल में जोड़ी गई जगहें",
        "Get ideas for your next day out or longer trip.": "अपनी अगली सैर या लंबी यात्रा के लिए विचार पाएँ।",
        "View all places": "सभी जगहें देखें",
        "No travel guides yet. Be the first to add a place.": "अभी कोई ट्रैवल गाइड नहीं है। पहली जगह आप जोड़ें।",
        "Featured travel guide": "खास ट्रैवल गाइड",
        "Find places for your next trip": "अगली यात्रा के लिए जगहें खोजें",
        "Explore destinations, compare estimated daily costs, and open a guide for visitor tips and reviews.": "जगहें देखें, रोज़ का अनुमानित खर्च मिलाएँ, और सुझाव व रिव्यू के लिए गाइड खोलें।",
        "Share a place": "कोई जगह साझा करें",
        "City or area": "शहर या इलाका",
        "Place type": "जगह का प्रकार",
        "All place types": "सभी प्रकार",
        "Max daily budget per person (₹)": "प्रति व्यक्ति रोज़ का अधिकतम बजट (₹)",
        "No travel guides yet": "अभी कोई ट्रैवल गाइड नहीं है",
        "Be the first to share a useful guide to a place worth visiting.": "घूमने लायक किसी जगह की पहली गाइड आप साझा करें।",
        "Share the first place": "पहली जगह साझा करें",
        "e.g. Jaipur": "जैसे Jaipur",
        "e.g. Delhi": "जैसे Delhi",
        "to explore": "देखने के लिए",
        "Estimated daily cost": "रोज़ का अनुमानित खर्च",
        "/ person": "/ व्यक्ति",
        "View travel guide": "ट्रैवल गाइड देखें",
        "Travel guide results": "खोज के नतीजे",
        "Add to wishlist": "विशलिस्ट में जोड़ें",
        "A place to start exploring": "घूमना शुरू करने के लिए एक जगह",
        "Read the travel guide": "ट्रैवल गाइड पढ़ें",
        "Visitor information, local tips, reviews, and estimated costs.": "घूमने की जानकारी, स्थानीय सुझाव, रिव्यू और अनुमानित खर्च।",
        "View place guide": "गाइड देखें",
        "Previous": "पिछला",
        "Next": "अगला",
        "Pages": "पेज",

        // Planner
        "Trip budget planner": "ट्रिप बजट प्लानर",
        "Tell us your budget and we will suggest places day by day.": "अपना बजट बताएँ, हम हर दिन के लिए जगहें सुझाएँगे।",
        "City or state": "शहर या राज्य",
        "Total budget (₹)": "कुल बजट (₹)",
        "Days": "दिन",
        "People": "लोग",
        "Make my plan": "मेरी योजना बनाएँ",
        "Download PDF": "PDF डाउनलोड करें",
        "Print plan": "योजना प्रिंट करें",
        "Send to WhatsApp": "WhatsApp पर भेजें",
        "Summary": "सारांश",
        "Your budget": "आपका बजट",
        "Estimated cost": "अनुमानित खर्च",
        "Money left": "बची राशि",
        "Food and local travel": "खाना और स्थानीय यात्रा",
        "Free day": "खाली दिन",
        "Free": "मुफ़्त",
        "This is an estimate. Hotel stay and travel to the city are not included.": "यह एक अनुमान है। होटल और शहर तक पहुँचने का किराया इसमें शामिल नहीं है।",
        "Your budget is too low. You need at least": "आपका बजट कम है। आपको कम से कम",
        "for food and local travel.": "खाने और स्थानीय यात्रा के लिए चाहिए।",

        // Place page
        "Remove from wishlist": "विशलिस्ट से हटाएँ",
        "Save to wishlist": "विशलिस्ट में सहेजें",
        "Log in to save this place": "इस जगह को सहेजने के लिए लॉग इन करें",
        "Get directions": "रास्ता देखें",
        "Nearby hotels": "पास के होटल",
        "Nearby restaurants": "पास के रेस्तराँ",
        "Nearby hospitals": "पास के अस्पताल",
        "Emergency number in India:": "भारत में आपातकालीन नंबर:",
        "Map and nearby services": "नक्शा और आस-पास की सेवाएँ",
        "Per person, per day": "प्रति व्यक्ति, प्रति दिन",
        "Entry ticket": "प्रवेश टिकट",
        "Food": "खाना",
        "Local travel": "स्थानीय यात्रा",
        "Total": "कुल",
        "Edit": "बदलें",
        "Delete": "हटाएँ",
        "Delete this place?": "क्या यह जगह हटानी है?",
        "Report this place": "इस जगह की रिपोर्ट करें",
        "What should we check?": "हम क्या जाँचें?",
        "Info is outdated": "जानकारी पुरानी है",
        "Incorrect information": "गलत जानकारी",
        "Safety concern": "सुरक्षा से जुड़ी चिंता",
        "Reason": "कारण",
        "Please provide a reason": "कृपया कारण लिखें",
        "Submit report": "रिपोर्ट भेजें",
        "Already reported": "रिपोर्ट हो चुकी है",
        "Log in to report this place": "रिपोर्ट करने के लिए लॉग इन करें",
        "About this place": "इस जगह के बारे में",
        "Plan your visit": "घूमने की योजना",
        "Best time to visit": "घूमने का सही समय",
        "Opening hours": "खुलने का समय",
        "Time needed": "लगने वाला समय",
        "How to reach": "कैसे पहुँचें",
        "Safety tip": "सुरक्षा सुझाव",
        "Location": "स्थान",
        "Ratings": "रेटिंग",
        "Average amount spent:": "औसत खर्च:",
        "Amount spent:": "खर्च:",
        "This is your place, so you cannot review it.": "यह आपकी जोड़ी हुई जगह है, इसलिए आप इसका रिव्यू नहीं कर सकते।",
        "You have already reviewed this place.": "आप इस जगह का रिव्यू पहले ही दे चुके हैं।",
        "Leave a review": "रिव्यू लिखें",
        "Rating": "रेटिंग",
        "Comment": "टिप्पणी",
        "Please write at least 5 characters": "कम से कम 5 अक्षर लिखें",
        "Amount spent (optional)": "खर्च की गई राशि (वैकल्पिक)",
        "Submit": "भेजें",
        "Please": "कृपया",
        "login": "लॉग इन",
        "to leave a review.": "करके रिव्यू लिखें।",
        "All reviews": "सभी रिव्यू",
        "No rating.": "कोई रेटिंग नहीं।",
        "Terrible": "बहुत खराब",
        "Not good": "अच्छा नहीं",
        "Average": "ठीक-ठाक",
        "Very good": "बहुत अच्छा",
        "Amazing": "शानदार",
        "Photo": "फ़ोटो",
        "Previous photo": "पिछली फ़ोटो",
        "Next photo": "अगली फ़ोटो",
        "Choose a photo": "फ़ोटो चुनें",
        "Close": "बंद करें",
        "Location shown is approximate.": "दिखाया गया स्थान अनुमानित है।",
        "Map is unavailable because its access token is not configured.": "नक्शा अभी उपलब्ध नहीं है क्योंकि इसका टोकन सेट नहीं है।",
        "Map service did not load. Check your connection and try again.": "नक्शा लोड नहीं हुआ। इंटरनेट जाँचकर दोबारा कोशिश करें।",
        "This listing location could not be found on the map.": "यह जगह नक्शे पर नहीं मिली।",
        "Map tiles could not be loaded. Check your connection or Mapbox token.": "नक्शा लोड नहीं हो पाया। इंटरनेट जाँचें।",
        "Map could not be initialized for this listing.": "इस जगह का नक्शा शुरू नहीं हो पाया।",

        // Add / edit place
        "Add a New Place": "नई जगह जोड़ें",
        "Edit Place": "जगह बदलें",
        "Place name": "जगह का नाम",
        "Please enter the place name": "जगह का नाम लिखें",
        "Category": "श्रेणी",
        "Select category": "श्रेणी चुनें",
        "Please select a category": "कृपया श्रेणी चुनें",
        "Description": "विवरण",
        "Please enter a description": "कृपया विवरण लिखें",
        "Place photos": "जगह की फ़ोटो",
        "Current photos": "मौजूदा फ़ोटो",
        "Replace photos (optional)": "फ़ोटो बदलें (वैकल्पिक)",
        "Select 1 to 5 JPG or PNG photos, up to 5 MB each. Add photos one at a time or select them together, then review them before adding the place.": "1 से 5 JPG या PNG फ़ोटो चुनें, हर एक 5 MB तक। एक-एक करके या साथ में जोड़ें, फिर जगह जोड़ने से पहले देख लें।",
        "Selecting new photos replaces the current set. Add up to 5 JPG or PNG photos one at a time or select them together; each must be under 5 MB.": "नई फ़ोटो चुनने पर पुरानी हट जाएँगी। अधिकतम 5 JPG या PNG फ़ोटो जोड़ें; हर एक 5 MB से छोटी हो।",
        "No photos selected yet.": "अभी कोई फ़ोटो नहीं चुनी गई।",
        "No replacement photos selected.": "कोई नई फ़ोटो नहीं चुनी गई।",
        "No photos selected.": "कोई फ़ोटो नहीं चुनी गई।",
        "Choose 1 to 5 photos, each under 5 MB": "1 से 5 फ़ोटो चुनें, हर एक 5 MB से छोटी",
        "Choose up to 5 photos, each under 5 MB": "अधिकतम 5 फ़ोटो चुनें, हर एक 5 MB से छोटी",
        "Selected photos": "चुनी गई फ़ोटो",
        "Selected replacement photos": "चुनी गई नई फ़ोटो",
        "City / Area": "शहर / इलाका",
        "Please enter the city or area": "शहर या इलाका लिखें",
        "State": "राज्य",
        "Please enter the state": "राज्य लिखें",
        "Country": "देश",
        "Cost (₹, per person)": "खर्च (₹, प्रति व्यक्ति)",
        "Ticket": "टिकट",
        "Food (per day)": "खाना (प्रति दिन)",
        "Local travel (per day)": "स्थानीय यात्रा (प्रति दिन)",
        "0 = Free": "0 = मुफ़्त",
        "Hours needed (from – to)": "कितने घंटे चाहिए (से – तक)",
        "Hours needed, maximum": "अधिकतम घंटे",
        "to": "से",
        "Best time": "सही समय",
        "Timing": "समय",
        "October to March": "अक्टूबर से मार्च",
        "9 AM to 6 PM": "सुबह 9 से शाम 6",
        "Add place": "जगह जोड़ें",
        "Save changes": "बदलाव सहेजें",

        // Login, signup, password
        "Login to Stayora": "Stayora में लॉग इन करें",
        "Username": "यूज़रनेम",
        "Password": "पासवर्ड",
        "Please enter your username.": "अपना यूज़रनेम लिखें।",
        "Please enter your password.": "अपना पासवर्ड लिखें।",
        "Forgot your password?": "पासवर्ड भूल गए?",
        "Forgot password": "पासवर्ड भूल गए",
        "New here?": "पहली बार आए हैं?",
        "Create an account": "खाता बनाएँ",
        "Sign Up on Stayora": "Stayora पर साइन अप करें",
        "Full name": "पूरा नाम",
        "Email": "ईमेल",
        "Please choose a username.": "एक यूज़रनेम चुनें।",
        "Please enter a valid email address.": "सही ईमेल पता लिखें।",
        "Password must be at least 8 characters.": "पासवर्ड कम से कम 8 अक्षर का हो।",
        "Confirm password": "पासवर्ड दोबारा लिखें",
        "Phone (Indian mobile, optional)": "फ़ोन (भारतीय मोबाइल, वैकल्पिक)",
        "Enter a 10-digit Indian mobile number.": "10 अंकों का भारतीय मोबाइल नंबर लिखें।",
        "Profession (optional)": "पेशा (वैकल्पिक)",
        "City (optional)": "शहर (वैकल्पिक)",
        "State (optional)": "राज्य (वैकल्पिक)",
        "Address line (optional)": "पता (वैकल्पिक)",
        "Profile photo (optional, JPG/PNG, max 2 MB)": "प्रोफ़ाइल फ़ोटो (वैकल्पिक, JPG/PNG, अधिकतम 2 MB)",
        "Already have an account?": "पहले से खाता है?",
        "Enter your account email. If it matches an account, we will send reset instructions.": "अपने खाते का ईमेल लिखें। खाता मिलने पर हम पासवर्ड बदलने का तरीका भेजेंगे।",
        "Send reset link": "रीसेट लिंक भेजें",
        "Set a new password": "नया पासवर्ड बनाएँ",
        "New password": "नया पासवर्ड",
        "Reset password": "पासवर्ड रीसेट करें",
        "Enter your login code": "अपना लॉग इन कोड डालें",
        "We sent a 6 digit code to your email. It expires in 10 minutes.": "हमने आपके ईमेल पर 6 अंकों का कोड भेजा है। यह 10 मिनट तक चलेगा।",
        "Login code": "लॉग इन कोड",
        "Please enter the 6 digit code.": "6 अंकों का कोड लिखें।",
        "Verify": "वेरिफ़ाई करें",
        "Back to login": "लॉग इन पर वापस जाएँ",

        // Account pages
        "Manage the places you share and the travel guides you review.": "अपनी साझा की हुई जगहें और रिव्यू संभालें।",
        "Account settings": "खाता सेटिंग्स",
        "Places shared": "साझा की गई जगहें",
        "Reviews written": "लिखे गए रिव्यू",
        "Saved places": "सहेजी गई जगहें",
        "Verified": "वेरिफ़ाइड",
        "Not verified": "वेरिफ़ाई नहीं हुआ",
        "Profession not added": "पेशा नहीं जोड़ा गया",
        "Phone": "फ़ोन",
        "Not added": "नहीं जोड़ा गया",
        "Address": "पता",
        "Edit profile": "प्रोफ़ाइल बदलें",
        "My places": "मेरी जगहें",
        "Update your place details or open its travel guide.": "अपनी जगह की जानकारी बदलें या उसकी गाइड खोलें।",
        "Open guide": "गाइड खोलें",
        "Edit place": "जगह बदलें",
        "My reviews": "मेरे रिव्यू",
        "Your ratings and notes help other travelers plan.": "आपकी रेटिंग और सुझाव दूसरे यात्रियों की मदद करते हैं।",
        "No reviews written yet": "अभी कोई रिव्यू नहीं लिखा",
        "After visiting a place, share a rating and helpful details with the community.": "किसी जगह पर घूमने के बाद रेटिंग और काम की बातें साझा करें।",
        "Places you want to visit.": "वे जगहें जहाँ आप जाना चाहते हैं।",
        "Open wishlist": "विशलिस्ट खोलें",
        "No saved places yet": "अभी कोई जगह नहीं सहेजी",
        "Use the heart on a place to save it here.": "किसी जगह को यहाँ सहेजने के लिए दिल का निशान दबाएँ।",
        "Your saved places, ready for your next trip.": "आपकी सहेजी हुई जगहें, अगली यात्रा के लिए तैयार।",
        "Choose the heart on any place to add it to your wishlist.": "विशलिस्ट में जोड़ने के लिए किसी भी जगह पर दिल का निशान दबाएँ।",
        "Your Stayora activity": "Stayora पर आपकी गतिविधि",
        "Profile summary": "प्रोफ़ाइल सारांश",
        "Keep your account details up to date. A new email address must be verified.": "अपनी जानकारी अपडेट रखें। नया ईमेल वेरिफ़ाई करना होगा।",
        "Current password (only needed to change email)": "मौजूदा पासवर्ड (सिर्फ़ ईमेल बदलने के लिए)",
        "Change profile photo (JPG/PNG, max 2 MB)": "प्रोफ़ाइल फ़ोटो बदलें (JPG/PNG, अधिकतम 2 MB)",
        "Save profile": "प्रोफ़ाइल सहेजें",
        "Cancel": "रद्द करें",
        "Change password": "पासवर्ड बदलें",
        "Current password": "मौजूदा पासवर्ड",
        "Use at least 8 characters.": "कम से कम 8 अक्षर रखें।",
        "Confirm new password": "नया पासवर्ड दोबारा लिखें",
        "Delete account": "खाता हटाएँ",
        "This permanently deletes your account, places, photos, reviews, and reports. This cannot be undone.": "इससे आपका खाता, जगहें, फ़ोटो, रिव्यू और रिपोर्ट हमेशा के लिए हट जाएँगे। इसे वापस नहीं लाया जा सकता।",
        "Confirm your password": "अपना पासवर्ड लिखें",
        "Type DELETE to confirm": "पक्का करने के लिए DELETE लिखें",
        "Delete my account": "मेरा खाता हटाएँ",

        // Admin
        "Admin dashboard": "एडमिन डैशबोर्ड",
        "Reports": "रिपोर्ट",
        "No reports.": "कोई रिपोर्ट नहीं।",
        "Resolve": "निपटाएँ",
        "Users": "यूज़र",
        "Search users": "यूज़र खोजें",
        "Search name, username, email, profession or city": "नाम, यूज़रनेम, ईमेल, पेशा या शहर से खोजें",
        "Name": "नाम",
        "Profession": "पेशा",
        "City": "शहर",
        "Joined": "कब जुड़े",
        "Action": "कार्रवाई",
        "Profile incomplete": "प्रोफ़ाइल अधूरी",
        "Yes": "हाँ",
        "No": "नहीं",
        "Unknown": "अज्ञात",
        "Delete user": "यूज़र हटाएँ",
        "Protected": "सुरक्षित",
        "Feedback": "फ़ीडबैक",
        "No feedback.": "कोई फ़ीडबैक नहीं।",
        "Approve": "मंज़ूर करें",
        "All places": "सभी जगहें",
        "Place": "जगह",
        "Owner": "जोड़ने वाले",
        "Last verified": "आखिरी जाँच",
        "Update date": "तारीख बदलें",
        "Save": "सहेजें",
        "No reviews.": "कोई रिव्यू नहीं।",

        // About, contact
        "Good trips start with useful local information.": "अच्छी यात्रा सही स्थानीय जानकारी से शुरू होती है।",
        "Stayora helps travelers discover places, compare practical visit details, and plan a trip budget before they go.": "Stayora यात्रियों को जगहें खोजने, ज़रूरी जानकारी मिलाने और जाने से पहले बजट बनाने में मदद करता है।",
        "Explore with context": "पूरी जानकारी के साथ घूमें",
        "Place details, traveler reviews, and estimated costs—together in one guide.": "जगह की जानकारी, यात्रियों के रिव्यू और अनुमानित खर्च, एक ही गाइड में।",
        "Make trip planning more practical": "यात्रा की योजना आसान बनाएँ",
        "Search by destination and explore places shared with useful visitor information.": "मंज़िल के नाम से खोजें और काम की जानकारी वाली जगहें देखें।",
        "Read reviews and check estimated ticket, food, and local travel costs.": "रिव्यू पढ़ें और टिकट, खाने व स्थानीय यात्रा का अनुमानित खर्च देखें।",
        "Plan around your budget": "बजट के हिसाब से योजना",
        "Use the trip planner to build a simple day-by-day estimate for your group.": "ट्रिप प्लानर से अपने समूह के लिए हर दिन का अनुमान बनाएँ।",
        "Travel information can change.": "यात्रा की जानकारी बदल सकती है।",
        "Travelers can share reviews and report details that need attention. Stayora admins can review reports and update a place’s last-verified date.": "यात्री रिव्यू दे सकते हैं और गलत जानकारी की रिपोर्ट कर सकते हैं। Stayora एडमिन रिपोर्ट देखकर जगह की जाँच की तारीख अपडेट करते हैं।",
        "Get in touch": "हमसे संपर्क करें",
        "Start with a place that interests you.": "अपनी पसंद की किसी जगह से शुरू करें।",
        "Browse travel guides": "ट्रैवल गाइड देखें",
        "Suggestions and feedback": "सुझाव और फ़ीडबैक",
        "Average rating:": "औसत रेटिंग:",
        "No approved feedback yet.": "अभी कोई फ़ीडबैक नहीं है।",
        "Log in to share your suggestion": "सुझाव देने के लिए लॉग इन करें",
        "Share your suggestion": "अपना सुझाव दें",
        "Choose a rating": "रेटिंग चुनें",
        "1 - Poor": "1 - खराब",
        "2 - Fair": "2 - ठीक",
        "3 - Good": "3 - अच्छा",
        "4 - Very good": "4 - बहुत अच्छा",
        "5 - Excellent": "5 - बेहतरीन",
        "Your suggestion": "आपका सुझाव",
        "Submit feedback": "फ़ीडबैक भेजें",
        "Questions about a place or your trip?": "किसी जगह या अपनी यात्रा के बारे में सवाल है?",
        "We can point you to place guides, visitor information, and tools for planning your travel budget.": "हम आपको जगहों की गाइड, ज़रूरी जानकारी और बजट बनाने के साधन तक पहुँचाते हैं।",
        "Open the budget planner": "बजट प्लानर खोलें",
        "Travel guide questions": "ट्रैवल गाइड से जुड़े सवाल",
        "For questions about place details, visitor information, or using the trip planner.": "जगह की जानकारी या ट्रिप प्लानर से जुड़े सवालों के लिए।",
        "Have useful local information? Sign in to add a place or update a guide.": "आपके पास स्थानीय जानकारी है? जगह जोड़ने या गाइड बदलने के लिए साइन इन करें।",
        "Spotted information that needs an update?": "कोई जानकारी पुरानी लगी?",
        "Open the place guide and use its report option to flag outdated or incorrect details for review.": "जगह की गाइड खोलें और रिपोर्ट बटन से पुरानी या गलत जानकारी बताएँ।",
        "Browse place guides": "जगहों की गाइड देखें",
        "How Stayora works": "Stayora कैसे काम करता है",
        "Can I book a stay through Stayora?": "क्या Stayora से होटल बुक कर सकते हैं?",
        "No. Stayora is for discovering places and planning trips; it does not process bookings.": "नहीं। Stayora जगहें खोजने और यात्रा की योजना के लिए है; यह बुकिंग नहीं करता।",
        "How do I report an outdated place guide?": "पुरानी गाइड की रिपोर्ट कैसे करें?",
        "Open the place page, sign in, and submit a report describing what needs attention.": "जगह का पेज खोलें, साइन इन करें और रिपोर्ट में बताएँ कि क्या गलत है।",
        "How can I share a place?": "कोई जगह कैसे साझा करें?",
        "Sign in, choose “Add a place,” and fill in the visitor details and photos.": "साइन इन करें, “जगह जोड़ें” चुनें, और जानकारी व फ़ोटो भरें।",
        "Contact options": "संपर्क के तरीके",

        // Privacy, terms
        "Privacy Policy": "प्राइवेसी पॉलिसी",
        "Stayora collects only the information needed to operate the travel guide and budget planner.": "Stayora सिर्फ़ वही जानकारी लेता है जो ट्रैवल गाइड और बजट प्लानर चलाने के लिए ज़रूरी है।",
        "Information we collect": "हम कौन-सी जानकारी लेते हैं",
        "Account details: name, username and email. Phone, profession, city, state, address and profile photo are optional. Where encryption is configured, phone and address are stored encrypted. Signup may use Cloudflare Turnstile to block bots.": "खाते की जानकारी: नाम, यूज़रनेम और ईमेल। फ़ोन, पेशा, शहर, राज्य, पता और प्रोफ़ाइल फ़ोटो वैकल्पिक हैं। एन्क्रिप्शन चालू होने पर फ़ोन और पता एन्क्रिप्ट करके रखे जाते हैं। साइन अप में बॉट रोकने के लिए Cloudflare Turnstile इस्तेमाल हो सकता है।",
        "Content you add: place details, photos, reviews, reports, and approved or pending feedback.": "आपकी जोड़ी सामग्री: जगह की जानकारी, फ़ोटो, रिव्यू, रिपोर्ट और फ़ीडबैक।",
        "Wishlist items, email-verification and password-reset token hashes, and session data used to keep you logged in. Token values are not stored.": "विशलिस्ट, ईमेल वेरिफ़िकेशन और पासवर्ड रीसेट टोकन के हैश, और आपको लॉग इन रखने वाला सेशन डेटा। असली टोकन सेव नहीं होते।",
        "How information is used": "जानकारी का इस्तेमाल कैसे होता है",
        "Account details support login, profile management, account security, and requested email messages. Phone numbers and address details are private and are shown only in your account and to authorized administrators. They are not shown on public place pages.": "खाते की जानकारी लॉग इन, प्रोफ़ाइल, सुरक्षा और आपके माँगे गए ईमेल के काम आती है। फ़ोन और पता निजी हैं और सिर्फ़ आपके खाते में व अधिकृत एडमिन को दिखते हैं, सार्वजनिक पेज पर नहीं।",
        "Users must verify their email before they can add or edit places, write or remove reviews, report a place, or send feedback.": "जगह जोड़ने या बदलने, रिव्यू लिखने या हटाने, रिपोर्ट या फ़ीडबैक भेजने से पहले ईमेल वेरिफ़ाई करना ज़रूरी है।",
        "Services used": "इस्तेमाल होने वाली सेवाएँ",
        "Stayora stores application data in MongoDB, profile and place photos in Cloudinary, uses Mapbox for location search and maps, and uses Brevo to send verification and password-reset emails. These services receive only the data needed to provide those functions.": "Stayora डेटा MongoDB में और फ़ोटो Cloudinary में रखता है, नक्शे के लिए Mapbox और ईमेल के लिए Brevo इस्तेमाल करता है। इन सेवाओं को सिर्फ़ ज़रूरी डेटा मिलता है।",
        "AI chat assistant": "AI चैट सहायक",
        "If you use the chat button, your messages are sent to Google Gemini to create a reply, and Google may use them to improve its products. Do not type passwords, phone numbers, addresses or other personal details in the chat. Stayora does not save your chat history.": "चैट बटन इस्तेमाल करने पर आपके संदेश जवाब बनाने के लिए Google Gemini को भेजे जाते हैं, और Google उन्हें अपने उत्पाद बेहतर करने में इस्तेमाल कर सकता है। चैट में पासवर्ड, फ़ोन नंबर, पता या कोई निजी जानकारी न लिखें। Stayora चैट को सेव नहीं करता।",
        "Your choices": "आपके विकल्प",
        "You can change your profile and password or delete your account in Settings. Account deletion removes your account photo, places, place photos, reviews, reports, feedback, and saved places.": "आप सेटिंग्स में प्रोफ़ाइल और पासवर्ड बदल सकते हैं या खाता हटा सकते हैं। खाता हटाने पर आपकी फ़ोटो, जगहें, रिव्यू, रिपोर्ट, फ़ीडबैक और सहेजी जगहें हट जाती हैं।",
        "Terms of Use": "इस्तेमाल की शर्तें",
        "By using Stayora, you agree to use it for lawful travel planning and to provide accurate information.": "Stayora इस्तेमाल करके आप सहमत हैं कि इसका उपयोग कानूनी यात्रा योजना के लिए करेंगे और सही जानकारी देंगे।",
        "Place information": "जगह की जानकारी",
        "Ticket prices, costs, opening times, and travel details are estimates. Check current information with the place or official source before travel.": "टिकट, खर्च, खुलने का समय और यात्रा की जानकारी अनुमानित है। जाने से पहले आधिकारिक स्रोत से जाँच लें।",
        "User content": "यूज़र की सामग्री",
        "Only share information and photos you have permission to use. Reviews, reports, and feedback may be reviewed or removed by admins.": "वही जानकारी और फ़ोटो साझा करें जिनकी आपको अनुमति है। एडमिन रिव्यू, रिपोर्ट और फ़ीडबैक जाँच या हटा सकते हैं।",
        "Account use": "खाते का इस्तेमाल",
        "Keep your login details secure. Do not attempt to disrupt the service or access another user's account.": "अपनी लॉग इन जानकारी सुरक्षित रखें। सेवा में रुकावट डालने या किसी और के खाते में घुसने की कोशिश न करें।",
        "Emergencies": "आपातकाल",
        "Stayora is not an emergency service. In India, call 112 for emergency help.": "Stayora आपातकालीन सेवा नहीं है। भारत में मदद के लिए 112 पर कॉल करें।",

        // Server messages
        "Page Not Found": "पेज नहीं मिला",
        "Request blocked": "अनुरोध रोक दिया गया",
        "Something went wrong. Please try again.": "कुछ गड़बड़ हो गई। दोबारा कोशिश करें।",
        "Thank you! Your feedback will appear after review.": "धन्यवाद! जाँच के बाद आपका फ़ीडबैक दिखेगा।",
        "Image must be smaller than 5 MB": "फ़ोटो 5 MB से छोटी होनी चाहिए",
        "That username is already taken.": "यह यूज़रनेम पहले से लिया जा चुका है।",
        "Welcome to Stayora. Please check your email to verify your account.": "Stayora में स्वागत है। खाता वेरिफ़ाई करने के लिए अपना ईमेल देखें।",
        "Your account was created, but we could not send the verification email. Please try again.": "खाता बन गया, पर वेरिफ़िकेशन ईमेल नहीं भेज पाए। दोबारा कोशिश करें।",
        "An account already exists with that email or username.": "इस ईमेल या यूज़रनेम से खाता पहले से है।",
        "Signup failed. Please try again.": "साइन अप नहीं हो पाया। दोबारा कोशिश करें।",
        "We could not send the login code. Please try again later.": "लॉग इन कोड नहीं भेज पाए। थोड़ी देर बाद कोशिश करें।",
        "Your login code expired. Please log in again.": "लॉग इन कोड की समय सीमा खत्म हो गई। दोबारा लॉग इन करें।",
        "Incorrect code. Please try again.": "कोड गलत है। दोबारा कोशिश करें।",
        "Welcome back to Stayora!": "Stayora में आपका फिर से स्वागत है!",
        "Welcome back. Please verify your email to unlock account actions.": "वापसी पर स्वागत है। सभी सुविधाओं के लिए अपना ईमेल वेरिफ़ाई करें।",
        "Logged out successfully": "आप लॉग आउट हो गए",
        "Enter your current password to change your email.": "ईमेल बदलने के लिए मौजूदा पासवर्ड डालें।",
        "Profile updated. Verify your new email address.": "प्रोफ़ाइल अपडेट हुई। नया ईमेल वेरिफ़ाई करें।",
        "Profile updated, but we could not send the verification email. Please resend it.": "प्रोफ़ाइल अपडेट हुई, पर वेरिफ़िकेशन ईमेल नहीं गया। दोबारा भेजें।",
        "Profile updated.": "प्रोफ़ाइल अपडेट हो गई।",
        "This verification link is invalid, expired, or already used.": "यह वेरिफ़िकेशन लिंक गलत, पुराना या इस्तेमाल हो चुका है।",
        "Your email is verified.": "आपका ईमेल वेरिफ़ाई हो गया।",
        "Your email is already verified.": "आपका ईमेल पहले से वेरिफ़ाई है।",
        "Verification email sent.": "वेरिफ़िकेशन ईमेल भेज दिया गया।",
        "We could not send the verification email right now. Please try again later.": "अभी वेरिफ़िकेशन ईमेल नहीं भेज पाए। बाद में कोशिश करें।",
        "If an account exists for that email, password reset instructions will be sent.": "अगर इस ईमेल का खाता है, तो पासवर्ड रीसेट का तरीका भेज दिया जाएगा।",
        "This password reset link is invalid or expired.": "यह पासवर्ड रीसेट लिंक गलत या पुराना है।",
        "Your password has been reset. Please log in.": "पासवर्ड बदल गया। अब लॉग इन करें।",
        "Current password is incorrect": "मौजूदा पासवर्ड गलत है",
        "Password changed. Please log in again.": "पासवर्ड बदल गया। दोबारा लॉग इन करें।",
        "Administrator accounts cannot be deleted": "एडमिन खाते हटाए नहीं जा सकते",
        "Your account and its content have been deleted": "आपका खाता और उसकी सामग्री हटा दी गई",
        "This place does not exist": "यह जगह मौजूद नहीं है",
        "This place does not exist.": "यह जगह मौजूद नहीं है।",
        "Add at least 1 photo": "कम से कम 1 फ़ोटो जोड़ें",
        "Location not found or map service unavailable. Please check the city name and try again": "स्थान नहीं मिला या नक्शा सेवा बंद है। शहर का नाम जाँचकर दोबारा कोशिश करें",
        "New place added": "नई जगह जुड़ गई",
        "Place updated": "जगह अपडेट हो गई",
        "Place deleted": "जगह हटा दी गई",
        "Report submitted": "रिपोर्ट भेज दी गई",
        "You have already reported this place": "आप इस जगह की रिपोर्ट पहले ही कर चुके हैं",
        "This listing does not exist": "यह जगह मौजूद नहीं है",
        "You cannot review your own place": "अपनी जगह का रिव्यू नहीं कर सकते",
        "You have already reviewed this place": "आप इस जगह का रिव्यू पहले ही दे चुके हैं",
        "Review added": "रिव्यू जुड़ गया",
        "Review deleted": "रिव्यू हटा दिया गया",
        "This report does not exist": "यह रिपोर्ट मौजूद नहीं है",
        "Report resolved": "रिपोर्ट निपटा दी गई",
        "This user does not exist": "यह यूज़र मौजूद नहीं है",
        "You cannot delete your own admin account": "अपना एडमिन खाता नहीं हटा सकते",
        "You cannot delete another administrator": "दूसरे एडमिन को नहीं हटा सकते",
        "User and their places, photos and reviews deleted": "यूज़र और उसकी जगहें, फ़ोटो और रिव्यू हटा दिए गए",
        "This review does not exist": "यह रिव्यू मौजूद नहीं है",
        "This feedback does not exist": "यह फ़ीडबैक मौजूद नहीं है",
        "Feedback approved": "फ़ीडबैक मंज़ूर हुआ",
        "Feedback deleted": "फ़ीडबैक हटा दिया गया",
        "Last verified date updated": "जाँच की तारीख अपडेट हो गई",
        "Place added to your wishlist.": "जगह विशलिस्ट में जुड़ गई।",
        "Place removed from your wishlist.": "जगह विशलिस्ट से हट गई।",
        "Create a valid trip plan before downloading it.": "डाउनलोड से पहले सही ट्रिप प्लान बनाएँ।",
        "Please enter valid details": "कृपया सही जानकारी भरें",
        "Profile photo must be a valid JPG or PNG.": "प्रोफ़ाइल फ़ोटो सही JPG या PNG होनी चाहिए।",
        "Enter matching passwords with at least 8 characters.": "कम से कम 8 अक्षर का एक जैसा पासवर्ड दोनों जगह डालें।",
        "Please log in first": "पहले लॉग इन करें",
        "Verify your email before making changes.": "बदलाव करने से पहले ईमेल वेरिफ़ाई करें।",
        "You are not the owner of this listing": "आप इस जगह के मालिक नहीं हैं",
        "You are not the author of this review": "यह रिव्यू आपका नहीं है",
        "Admin access required": "सिर्फ़ एडमिन के लिए",
        "Please complete the CAPTCHA and try again.": "CAPTCHA पूरा करके दोबारा कोशिश करें।",
        "Server is busy with other uploads. Please try again in a moment.": "सर्वर अभी व्यस्त है। थोड़ी देर में कोशिश करें।",

        // Admin, dashboard aur khali states
        "Stayora traveler": "Stayora यात्री",
        "Traveler": "यात्री",
        "Reporter": "रिपोर्ट करने वाले",
        "Type": "प्रकार",
        "Actions": "कार्रवाई",
        "Deleted place": "हटाई गई जगह",
        "Delete place": "जगह हटाएँ",
        "No users match that search.": "इस खोज से कोई यूज़र नहीं मिला।",
        "User": "यूज़र",
        "Message": "संदेश",
        "Date": "तारीख",
        "Status": "स्थिति",
        "No places.": "कोई जगह नहीं।",
        "Author": "लेखक",
        "Amount spent": "खर्च की गई राशि",
        "Delete this place and its photos and reviews?": "यह जगह, इसकी फ़ोटो और रिव्यू हटाएँ?",
        "Delete this user and all of their places, photos and reviews?": "यह यूज़र और उसकी सभी जगहें, फ़ोटो और रिव्यू हटाएँ?",
        "Delete this feedback?": "यह फ़ीडबैक हटाएँ?",
        "Delete this review?": "यह रिव्यू हटाएँ?",
        "Approved": "मंज़ूर",
        "Pending": "बाकी",
        "Travel guide": "ट्रैवल गाइड",
        "Location to be confirmed": "स्थान की पुष्टि बाकी है",
        "Clear": "साफ़ करें",
        "See place guide": "गाइड देखें",
        "No places match those filters": "इन फ़िल्टर से कोई जगह नहीं मिली",
        "Try a different destination, place type, or daily budget.": "कोई दूसरी जगह, प्रकार या बजट आज़माएँ।",
        "Clear filters": "फ़िल्टर हटाएँ",
        "Open the guide for visitor information, local tips, and reviews.": "जानकारी, स्थानीय सुझाव और रिव्यू के लिए गाइड खोलें।",
        "Email not verified": "ईमेल वेरिफ़ाई नहीं हुआ",
        "Complete your profile to add the missing account details.": "बाकी जानकारी जोड़कर प्रोफ़ाइल पूरी करें।",
        "No places shared yet": "अभी कोई जगह साझा नहीं की",
        "Add a place to help other travelers discover it.": "दूसरे यात्रियों के लिए कोई जगह जोड़ें।",
        "Add your first place": "अपनी पहली जगह जोड़ें",
        "Place no longer available": "यह जगह अब उपलब्ध नहीं है",
        "Shared with the Stayora community": "Stayora पर साझा की गई",
        "Delete review": "रिव्यू हटाएँ",
        "Complete your profile": "प्रोफ़ाइल पूरी करें",
        "Permanently delete your account and all of its content?": "अपना खाता और उसकी सारी सामग्री हमेशा के लिए हटाएँ?",
        "Remove": "हटाएँ",
        "Chat is not available right now.": "चैट अभी उपलब्ध नहीं है।",
        "Please write a question of up to 500 characters.": "500 अक्षर तक का सवाल लिखें।",
        "The assistant has reached today's limit. Please try again tomorrow.": "आज की सीमा पूरी हो गई है। कल कोशिश करें।",
        "The assistant could not answer just now. Please try again.": "अभी जवाब नहीं मिल पाया। दोबारा कोशिश करें।",
        "Too many messages. Please try again after 15 minutes.": "बहुत ज़्यादा संदेश। 15 मिनट बाद कोशिश करें।",

        // Chatbot
        "Stayora Assistant": "Stayora सहायक",
        "Help": "मदद",
        "Open help chat": "मदद चैट खोलें",
        "Close chat": "चैट बंद करें",
        "Hi! Ask me anything about Stayora or your trip.": "नमस्ते! Stayora या अपनी यात्रा के बारे में कुछ भी पूछें।",
        "Type your question": "अपना सवाल लिखें",
        "Send": "भेजें",
        "AI answers can be wrong. Do not share personal details.": "AI के जवाब गलत हो सकते हैं। निजी जानकारी न लिखें।",
        "Typing…": "लिख रहा है…",
        "Could not reach the assistant. Please try again.": "सहायक से संपर्क नहीं हो पाया। दोबारा कोशिश करें।"
    }

    const MONTHS = { Jan: "जन.", Feb: "फ़र.", Mar: "मार्च", Apr: "अप्रैल", May: "मई", Jun: "जून", Jul: "जुलाई", Aug: "अग.", Sep: "सित.", Sept: "सित.", Oct: "अक्टू.", Nov: "नव.", Dec: "दिस." }
    const date = (text) => text.replace(/\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sept|Sep|Oct|Nov|Dec)\b/, (m) => MONTHS[m])

    // Jin lines me number ya naam badalta rehta hai
    const PATTERNS = [
        [/^(\d+) places?$/, "$1 जगहें"],
        [/^(\d+) reviews?$/, "$1 रिव्यू"],
        [/^Day (\d+)$/, "दिन $1"],
        [/^Page (\d+) of (\d+)$/, "पेज $1 / $2"],
        [/^Added by (.+)$/, "जोड़ने वाले: $1"],
        [/^Last verified date for (.+)$/, "$1 की जाँच की तारीख"],
        [/^Last verified (\d.+)$/, (m, d) => `आखिरी जाँच ${date(d)}`],
        [/^(.+) hours$/, "$1 घंटे"],
        [/^out of 5 \((\d+) reviews\)$/, "5 में से ($1 रिव्यू)"],
        [/^(\d) star reviews$/, "$1 स्टार रिव्यू"],
        [/^(\d) stars?$/, "$1 स्टार"],
        [/^Rated: (\d) stars$/, "रेटिंग: $1 स्टार"],
        [/^Photos of (.+)$/, "$1 की फ़ोटो"],
        [/^Map showing (.+)$/, "$1 का नक्शा"],
        [/^Show photo (\d+)$/, "फ़ोटो $1 दिखाएँ"],
        [/^Selected photo (\d+)$/, "चुनी गई फ़ोटो $1"],
        [/^(\d+) photos? selected\.$/, "$1 फ़ोटो चुनी गई।"],
        [/^(\d+) photos? selected — maximum 5 photos allowed$/, "$1 फ़ोटो चुनी गई, अधिकतम 5 ही"],
        [/^(\d+) photos? selected — choose photos under 5 MB each$/, "$1 फ़ोटो चुनी गई, हर फ़ोटो 5 MB से छोटी चुनें"],
        [/^No places found for "(.+)" yet\.$/, "\"$1\" के लिए अभी कोई जगह नहीं मिली।"],
    ]

    const ATTRIBUTES = ["placeholder", "title", "aria-label", "data-confirm", "data-empty-status"]
    // Logon ka likha content (naam, jagah ka title, review, chat) translate nahi karte
    const SKIP = "script, style, textarea, [translate='no'], .place-title, .stayora-username"

    let language = "en"
    try {
        if (localStorage.getItem("stayora-lang") === "hi") language = "hi"
    } catch (error) {
        console.error("Stayora language preference could not be loaded.", error)
    }

    const originalText = new Map()
    const originalAttributes = new Map()

    function toHindi(value) {
        const clean = value.replace(/\s+/g, " ").trim()
        if (!clean) return null
        if (Object.hasOwn(HI, clean)) return HI[clean]
        for (const [pattern, replacement] of PATTERNS) {
            if (pattern.test(clean)) return clean.replace(pattern, replacement)
        }
        return null
    }

    function translateTextNode(node) {
        if (!node.parentElement || node.parentElement.closest(SKIP)) return
        const hindi = toHindi(node.nodeValue)
        if (hindi === null) return
        originalText.set(node, node.nodeValue)
        const [, before] = node.nodeValue.match(/^(\s*)/)
        const [, after] = node.nodeValue.match(/(\s*)$/)
        node.nodeValue = before + hindi + after
    }

    function translateAttributes(element) {
        if (element.closest("[translate='no']")) return
        ATTRIBUTES.forEach((name) => {
            const value = element.getAttribute(name)
            const hindi = value === null ? null : toHindi(value)
            if (hindi === null) return
            const saved = originalAttributes.get(element) || {}
            saved[name] = value
            originalAttributes.set(element, saved)
            element.setAttribute(name, hindi)
        })
    }

    function translate(root) {
        if (root.nodeType === Node.TEXT_NODE) return translateTextNode(root)
        if (root.nodeType !== Node.ELEMENT_NODE) return
        translateAttributes(root)
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT)
        while (walker.nextNode()) {
            const node = walker.currentNode
            if (node.nodeType === Node.TEXT_NODE) translateTextNode(node)
            else translateAttributes(node)
        }
    }

    // Baad me JavaScript se aane wala text (theme button, photo status, chat) bhi badalta hai
    const observer = new MutationObserver((changes) => {
        changes.forEach((change) => {
            if (change.type === "childList") change.addedNodes.forEach(translate)
            else if (change.type === "characterData") translateTextNode(change.target)
            else translateAttributes(change.target)
        })
    })

    const toggle = document.querySelector(".stayora-lang-toggle")

    function apply() {
        observer.disconnect()
        if (language === "hi") {
            translate(document.body)
            observer.observe(document.body, {
                subtree: true,
                childList: true,
                characterData: true,
                attributes: true,
                attributeFilter: ATTRIBUTES,
            })
        } else {
            originalText.forEach((value, node) => { node.nodeValue = value })
            originalAttributes.forEach((saved, element) => {
                Object.entries(saved).forEach(([name, value]) => element.setAttribute(name, value))
            })
            originalText.clear()
            originalAttributes.clear()
        }
        document.documentElement.lang = language
        if (toggle) {
            toggle.textContent = language === "hi" ? "EN" : "हिं"
            toggle.setAttribute("aria-label", language === "hi" ? "Switch to English" : "हिंदी में देखें")
        }
    }

    if (toggle) {
        toggle.addEventListener("click", () => {
            language = language === "hi" ? "en" : "hi"
            try {
                localStorage.setItem("stayora-lang", language)
            } catch (error) {
                console.error("Stayora language preference could not be saved.", error)
            }
            apply()
        })
    }

    apply()
})()