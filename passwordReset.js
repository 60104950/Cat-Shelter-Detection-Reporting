// Importing the 'persistance' module for handling data storage
const persistance = require("./persistance")

// Importing the 'crypto' module for cryptographic operations
const crypto = require('crypto')

// Define an asynchronous function to create a password reset link
async function createResetLink(email){
    // Generate a unique linkId using crypto.randomUUID()
    let linkData = {
        linkId : crypto.randomUUID(),
        email : email,
        expiry : new Date(Date.now() + 1000*60*5) // Set expiry time to 5 minutes from now
    }
    // Call the createResetLink function from the 'persistance' module to store the link data
    await persistance.createResetLink(linkData)
    // Return the generated link data
    return linkData
}

// Define an asynchronous function to handle password reset requests
async function forgetpassword(link){
    // Call the forgetpassword function from the 'persistance' module to retrieve password reset information
    return persistance.forgetpassword(link)
}

// Define an asynchronous function to delete a password reset link
async function deleteResetLink(link){
    // Call the deleteResetLink function from the 'persistance' module to delete the specified reset link
    return persistance.deleteResetLink(link)
}

// Asynchronous function to hash a password using the SHA-512 algorithm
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

// Define an asynchronous function to change user password
async function changeUserPassword(data){
    // Hash the provided password using the hashPassword function
    let hashed = await hashPassword(data.password)
    // Update the password in the data object with the hashed password
    data.password = hashed
    // Call the changeUserPassword function from the 'persistance' module to update the user's password
    await persistance.changeUserPassword(data)
}

// Define an asynchronous function to reset user password
async function resetPassword(data){
    // Check if the new password is not empty and matches the repeated password
    if(data.password != "" && data.password == data.repeatPassword){
        // Hash the new password using the hashPassword function
        data.password = await hashPassword(data.password)
        // Call the resetPassword function from the 'persistance' module to update the user's password
        await persistance.resetPassword(data)
        // Return true to indicate successful password reset
        return true
    }
    // Return false if the new password is empty or does not match the repeated password
    return false
}

// Export the defined functions for use in other modules
module.exports = {
    createResetLink, forgetpassword, changeUserPassword, resetPassword, deleteResetLink
}
