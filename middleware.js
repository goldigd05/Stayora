module.exports.isLoggedIn = (req, res, next) => {       
if(!req.isAuthenticated()){
    req.session.redirectUrl=req.originalUrl;
     //ye url save krta hai jaha se user login krne ke baad wapas aayega  yaha orinal; url sav kro to session ko paspppot update krt ehIA TO EWXTRA CHIK DELETE KR DETA HAI SO ISSE LOCALS ME SAVE KRO TAKI KAIHI BHI KABHI BHI ACCESSIBLE HO 

        req.flash("error", "You must be signed in /login  to create a new listing");
        return res.redirect("/login");
    }
    next();
};
module.exports.saveRedirectUrl = (req, res, next) => {
    if(req.session.redirectUrl){
        res.locals.redirectUrl=req.session.redirectUrl;
    } 
    next();      
};