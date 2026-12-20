// File overview: Express error handling ke liye statusCode aur message wala custom Error class define karta hai.
// Isme ExpressError constructor aur class export hai; routes/listing.js, routes/review.js aur app.js ise import karte hain.

// HTTP status code aur readable message ko standard Error object par store karta hai.
// Input statusCode/message; return ek ExpressError instance hota hai jo throw ya next(err) kiya ja sakta hai.
class ExpressError extends Error {
    constructor (statusCode ,message){
        super();
        // HTTP response status ko app.js ke error handler tak pahunchata hai.
        this.statusCode = statusCode;
        // Error details ko app.js ke error page ke liye rakhta hai.
          this.message = message;
        }
}
// Class ko route modules aur app.js me reuse karne ke liye export karta hai.
module.exports = ExpressError;