// File overview: Login-required checks aur post-login redirect URL share karta hai.
// Is file me isLoggedIn aur saveRedirectUrl middleware exports hain.
// routes/listing.js isLoggedIn ko protected listing routes par lagata hai; routes/user.js login POST me saveRedirectUrl use karta hai.

// Login required routes par authentication check karta hai; unauthenticated user ko URL yaad rakhkar /login bhejta hai.
// Input: Express req/res/next; success par next() aur failure par flash message ke saath redirect response deta hai.
// Export: routes/listing.js ise new/create/edit/update/delete listing routes me use karta hai.
module.exports.isLoggedIn = (req, res, next) => {       
if(!req.isAuthenticated()){
    req.session.redirectUrl=req.originalUrl;
     //ye url save krta hai jaha se user login krne ke baad wapas aayega  yaha orinal; url sav kro to session ko paspppot update krt ehIA TO EWXTRA CHIK DELETE KR DETA HAI SO ISSE LOCALS ME SAVE KRO TAKI KAIHI BHI KABHI BHI ACCESSIBLE HO 

        req.flash("error", "You must be signed in /login  to create a new listing");
        return res.redirect("/login");
    }
    next();
};
// Login ke baad redirect ke liye session me saved URL ko template locals me copy karta hai.
// Input: Express req/res/next; res.locals.redirectUrl set karke next() call karta hai.
// Export: routes/user.js login POST par ise passport.authenticate se pehle chalata hai.
module.exports.saveRedirectUrl = (req, res, next) => {
    if(req.session.redirectUrl){
        res.locals.redirectUrl=req.session.redirectUrl;
    } 
    next();      
};