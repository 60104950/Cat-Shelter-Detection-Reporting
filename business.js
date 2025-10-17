// Importing the 'persistance' module for handling data storage
const persistance = require("./persistance")

// Importing the 'crypto' module for cryptographic operations
const crypto = require('crypto')


const nodemailer = require('nodemailer')


// Asynchronous function to get data from the persistence layer
async function getLocationData() {
    return await persistance.getLocationData()
}

// Asynchronous function to register a new user, hashing the password before storing it
async function registerUser(user) {
    if(user.username =="" || user.email=="" || user.password==""){
        return {"msg":"Cannot be empty"}
    }
    user.password = await hashPassword(user.password)
    return await persistance.registerUser(user)
}

// Asynchronous function to hash a password using the SHA-512 algorithm
async function hashPassword(password) {
    let hash = crypto.createHash('sha512')
    hash.update(password)
    let hashedData = hash.digest('hex')
    return hashedData
}

// Asynchronous function to check user data against stored data, including password hashing
async function checkData(user) {
    let data = await persistance.checkData(user)
    if (data && data.password === await hashPassword(user.password)) {
        return data
    }
    return false
}

// Asynchronous function to delete a session from the persistence layer
async function deleteSession(key) {
    await persistance.deleteSession(key)
}

// Asynchronous function to start a new session with provided data
async function startSession(Data) {
    // Generating a random session number using UUID
    let sessionNumber = crypto.randomUUID()
    // Creating session data object with session number, provided data, and expiry time
    let sessionData = {
        sessionNumber: sessionNumber,
        sessionData: Data,
        expiry: new Date(Date.now() + 1000 * 60 * 5) // Session expiry set to 5 minutes from now
    }
    // Storing session data in the persistence layer
    await persistance.startSession(sessionData)
    return sessionData // Returning the created session data
}

// Asynchronous function to retrieve session data using session key
async function getSession(key) {
    return await persistance.getSession(key)
}

// Define an asynchronous function to generate a random number between 1 and 4 (inclusive).
async function randomNumberGen(){
    // Generate a random number between 0 and 3 and add 1 to it.
    return Math.floor(Math.random()*4)+1
}

// Define an asynchronous function to save user posts to the database.
async function saveUserPosts(post, session) {
    // Check if the post path is undefined and the comment is empty.
    if (post.path == undefined && post.comment == "") {
        // Set a flash message indicating that the post cannot be empty.
        await setFlash(session, "cannot be empty")
        // Return false to indicate that the post was not saved.
        return false
    }
    // Call the saveUserPosts function from the 'persistance' module to save the post.
    await persistance.saveUserPosts(post)
}

// Define an asynchronous function to retrieve user posts from the database based on location.
async function getUserPosts(location) {
    // Call the getUserPosts function from the 'persistance' module to retrieve user posts.
    return await persistance.getUserPosts(location)
}

// Define an asynchronous function to retrieve user email from the database.
async function getUserEmail(email) {
    // Call the getUserEmail function from the 'persistance' module to retrieve user email.
    return await persistance.getUserEmail(email)
}


// Define an asynchronous function to save a record to the database.
async function saveRecord(record, session) {
    // Check if the 'catsNumber' field is not an integer.
    if (!Number.isInteger(Number(record.catsNumber))) {
        // Set a flash message indicating that only numbers are accepted.
        await setFlash(session, "only Numbers Accepted")
        // Return false to indicate that the record was not saved.
        return false
    }
    // Iterate through each field in the record.
    for (let i in record) {
        // Check if any field is empty.
        if (record[i] == '') {
            // Set a flash message indicating that all fields must be filled.
            await setFlash(session, "All fields must be filled")
            // Return false to indicate that the record was not saved.
            return false
        }
    }
    // Call the saveRecord function from the 'persistance' module to save the record.
    await persistance.saveRecord(record)
}

// Define an asynchronous function to save a report to the database.
async function saveReport(report, session) {
    // Check if the 'issue' field is empty.
    if (report.issue == '') {
        // Set a flash message indicating that all fields must be filled.
        await setFlash(session, "All fields must be filled")
        // Return false to indicate that the report was not saved.
        return false
    }
    // Call the saveReport function from the 'persistance' module to save the report.
    await persistance.saveReport(report)
}


// Define an asynchronous function to set a flash message in the session.
async function setFlash(session, msg) {
    // Set the 'msg' property of the session to the provided message.
    session.msg = msg
    // Call the updateSession function from the 'persistance' module to update the session.
    await persistance.updateSession(session)
}

// Define an asynchronous function to get a flash message from the session.
async function getFlash(sessionId) {
    // Retrieve the session with the provided sessionId from the database.
    let session = await persistance.getSession(sessionId)
    // Initialize the message variable to undefined.
    let msg = undefined
    // Check if the session exists and contains a 'msg' property.
    if (session && session.msg) {
        // Set the message variable to the value of the 'msg' property.
        msg = session.msg
        // Delete the 'msg' property from the session.
        delete session.msg
        // Call the updateSession function from the 'persistance' module to update the session.
        persistance.updateSession(session)
    }
    // Return the retrieved flash message.
    return msg
}


// Define an asynchronous function to generate a form token and store it in the session.
async function generateFormToken(session) {
    // Generate a random token.
    let token = Math.floor(Math.random()*1000000)
    // Retrieve the session data from the database.
    let sd = await persistance.getSession(session.sessionNumber)
    // Set the CSRF token in the session data.
    sd.csrfToken = token
    // Update the session data in the database.
    await persistance.updateSession(sd)
    // Return the generated token.
    return token
}

// Define an asynchronous function to cancel the form token stored in the session.
async function cancelFormToken(session) {
    // Retrieve the session data from the database.
    let sd = await persistance.getSession(session.sessionNumber)
    // Delete the CSRF token from the session data.
    delete sd.csrfToken
    // Update the session data in the database.
    await persistance.updateSession(sd)
}

// Define an asynchronous function to get reports count by location.
async function getReportsByLocation(){
    // Retrieve the locations from the database.
    let locations = await persistance.getLocaions()
    // Initialize an empty array to store the reports.
    let reports = []
    // Iterate through each location.
    for (let i = 0; i < locations.length; i++) {
        // Get the number of health reports for the current location.
        let healthNumber = await persistance.getReportsByLocation(locations[i].link, "health")
        // Get the number of damage reports for the current location.
        let damageNumber = await persistance.getReportsByLocation(locations[i].link, "damage")
        // Create an object to store the location and the respective report numbers.
        let temp = {
            location: locations[i].link,
            health:healthNumber,
            damage:damageNumber,
        }
        // Push the object to the reports array.
        reports.push(temp)
    }
    // Return the array of reports.
    return reports
}


// Define an asynchronous function to get records by location.
async function getRecordsByLocation() {
    // Retrieve the locations from the database.
    let locations = await persistance.getLocaions()
    // Initialize an empty array to store the records.
    let records = []
    // Iterate through each location.
    for (let i = 0; i < locations.length; i++) {
        // Retrieve records for the current location and push them to the records array.
        records.push(await persistance.getRecordsByLocation(locations[i].link))
    }
    // Return the array of records.
    return records
}



// Define an asynchronous function to get data for displaying on the dashboard.
async function getGapghData() {
    // Retrieve record data by location.
    let recordData = await getRecordsByLocation()
    // Initialize arrays to store label, food data, water data, and cats data.
    let label = []
    let foodData = []
    let waterData = []
    let catsData = []
    // Iterate through each set of records for different locations.
    for (let i = 0; i < recordData.length; i++) {
        // Initialize arrays to store food remaining, water remaining, and cats number for each location.
        let foodRemaining = []
        let waterRemaining = []
        let catsNumber = []
        let placeName;
        // Iterate through each record for the current location.
        for (let j = 0; j < recordData[i].length; j++) {
            // Get the location name.
            placeName = recordData[i][j].location
            // Push food remaining, water remaining, and cats number to their respective arrays.
            foodRemaining.push(Number(recordData[i][j].foodRemaining))
            waterRemaining.push(Number(recordData[i][j].waterRemaining))
            catsNumber.push(Number(recordData[i][j].catsNumber))
        }
        // Calculate median values for food remaining, water remaining, and cats number.
        let foodMedian = await findMedian(foodRemaining.sort())
        let waterMedian = await findMedian(waterRemaining.sort())
        let catMedian = await findMedian(catsNumber.sort())
        // If placeName is defined (i.e., there are records for this location).
        if (placeName) {
            // Push the location name to the label array.
            label.push(placeName)
            // Push the median food remaining, water remaining, and cats number to their respective arrays.
            foodData.push(foodMedian)
            waterData.push(waterMedian)
            catsData.push(catMedian)
            // Calculate food level and water level based on the median values.
            let foodLevel = await findLevel(foodMedian)
            let waterLevel = await findLevel(waterMedian)
            // Create an object with label, foodLevel, waterLevel, and catsData for saving station data.
            let dataForSave = {
                label: placeName,
                foodLevel: foodLevel,
                waterLevel: waterLevel,
                catsData: catMedian
            }
            // Update feeding stations data in the database.
            await persistance.fillStationsData(dataForSave)
        }
    }
    // Create an object containing labels, foodData, waterData, and catsData arrays.
    let data = {
        labels: label,
        foodData: foodData,
        waterData: waterData,
        catsData: catsData
    }
    // Return the data object.
    return data
}


// Define an asynchronous function to find the level based on the data median.
async function findLevel(dataMedian) {
    // Check if the data median is NaN.
    if (String(dataMedian) == "NaN") {
        // Return "No Data Available" if the data median is NaN.
        return "No Data Available"
    }
    // Check if the data median is less than or equal to 1.5.
    else if (dataMedian <= 1.5) {
        // Return "Low" if the data median is less than or equal to 1.5.
        return "Low"
    }
    // Check if the data median is less than or equal to 3.
    else if (dataMedian <= 3) {
        // Return "Moderate" if the data median is less than or equal to 3.
        return "Moderate"
    }
    // If none of the above conditions are met, return "High".
    return "High"
}

// Define an asynchronous function to find the median of a given array of data.
async function findMedian(data) {
    // Check if the length of the data array is odd.
    if (data.length % 2 != 0) {
        // If the length is odd, return the middle element as the median.
        let median = data[((data.length + 1) / 2) - 1]
        return median
    }
    let median = data[(data.length / 2) - 1] + data[(data.length / 2)]
    return median
}

async function testmail(link){

    let transporter = nodemailer.createTransport({
        host:"127.0.0.1",
        port: 25,
        secure: false,
        tls: {rejectUnauthorized:false}
    })

    
    let body = `
        This is you your reset password link
        <b>${link}</b>
        it only last for 5 minutes.
    `

    await transporter.sendMail({
        from:"Project@UDST.com",
        to:"w@whatever.com",
        subject:"Password Reset",
        html:body
    })
}






// Exporting all functions for use in other modules
module.exports = {
    getLocationData, registerUser, startSession,
    getSession, checkData, deleteSession, saveUserPosts,
    getUserPosts, getUserEmail, saveRecord, saveReport,
    setFlash, getFlash, getGapghData, getReportsByLocation,
    randomNumberGen, testmail, cancelFormToken, generateFormToken
}
