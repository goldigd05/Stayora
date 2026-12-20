// File overview: Async Express handlers ke rejected Promises ko next(err) tak pahunchane wala helper export karta hai.
// Isme ek higher-order function hai; routes/listing.js aur routes/review.js async handlers ko isse wrap karte hain.

// Async handler ko Express-compatible middleware me wrap karta hai.
// Input fn(req, res, next); return middleware jo request par fn chalata hai aur rejection ko Express error handler tak bhejta hai.
// Export: routes/listing.js aur routes/review.js is helper ko apne async route handlers par use karte hain.
module.exports =(fn) => {
    return (req,res,next) => {
        // Promise rejection ko next(err) me badal kar app.js ke error middleware tak forward karta hai.
        fn(req,res,next).catch(next);
    }
}