// Import the 'persistence' module for handling data storage
const persistance = require('./persistence')
// Import the 'crypto' module for cryptographic operations
const crypto = require('crypto')

// Define an asynchronous function to hash a password using the SHA-512 algorithm
async function hashPassword(password){
    // Create a hash object using the 'sha512' algorithm
    let hash = crypto.createHash('sha512')
    // Update the hash object with the password
    hash.update(password)
    // Get the hashed data in hexadecimal format
    let hashedData = hash.digest('hex')
    // Return the hashed password
    return hashedData
}
