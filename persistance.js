// Importing necessary modules from 'mongodb'
const { MongoClient } = require('mongodb')
const { ObjectId } = require('mongodb/lib/bson')

// Initializing 'client' variable to manage MongoDB connections
let client = undefined

// Asynchronous function to establish a connection to the MongoDB Atlas cluster
async function connectClient(){
    // If client is not already initialized, create a new MongoClient instance and connect
    if(!client){
        client =  await new MongoClient(process.env.database)
        await client.connect() // Make sure to call the connect function to establish connection
    }
}

// Asynchronous function to retrieve data from the 'finalProject' database
async function getLocationData(){
    await connectClient() // Ensure connection to the database
    let db = client.db("finalProject") // Access the 'finalProject' database
    let collection = db.collection("FeedingSites") // Access the 'FeedingSitesn' collection
    let query = collection.find() // Retrieve all documents from the collection
    let data = query.toArray() // Convert query result to an array
    return data // Return the retrieved data
}

// Asynchronous function to delete a session document from the 'session' collection
async function deleteSession(key){
    await connectClient() // Ensure connection to the database
    let db = client.db('finalProject') // Access the 'finalProject' database
    let collection = db.collection('session') // Access the 'session' collection
    await collection.deleteOne({sessionNumber:key}) // Delete the document with the provided session number
}

// Asynchronous function to register a new user in the 'user' collection
async function registerUser(user, err){
    await connectClient() // Ensure connection to the database
    let db = client.db("finalProject") // Access the 'finalProject' database
    let collection = db.collection("user") // Access the 'user' collection
    let status;
    try{
        status = await collection.insertOne(user) // Insert the new user document into the collection
    }
    catch(error){
        if(error.code == "11000"){
            if(error.keyPattern.email){
                return {"msg": "Email duplicated", condition:false} // Return false if email already exists (duplicate key error)
            }
            return {"msg": "Username duplicated", condition:false} // Return false if user already exists (duplicate key error)
        }
        else{
            throw new Error(error) // Throw error for any other type of error
        }
    }
    return {condition:true} // Return true upon successful user registration
}

// Asynchronous function to check if a user exists in the 'user' collection
async function checkData(user){
    await connectClient() // Ensure connection to the database
    let db = client.db("finalProject") // Access the 'finalProject' database
    let collection = db.collection("user") // Access the 'user' collection
    let query = await collection.findOne({userName:user.userName}) // Find user document by username
    let data = query // Assign the query result to 'data'
    return data // Return the retrieved user data
}

// Asynchronous function to start a new session by inserting a document into the 'session' collection
async function startSession(sd){
    await connectClient() // Ensure connection to the database
    let db = client.db('finalProject') // Access the 'finalProject' database
    let session = db.collection('session') // Access the 'session' collection
    await session.insertOne(sd) // Insert the provided session document into the collection
}

// Asynchronous function to retrieve a session document from the 'session' collection by session number
async function getSession(key){
    await connectClient() // Ensure connection to the database
    let db = client.db('finalProject') // Access the 'finalProject' database
    let collection = db.collection('session') // Access the 'session' collection
    let result = await collection.findOne({sessionNumber : key}) // Find session document by session number
    return result // Return the retrieved session document
}

async function updateSession(session){
    await connectClient() // Ensure connection to the database
    let db = client.db('finalProject') // Access the 'finalProject' database
    let collection = db.collection('session') // Access the 'session' collection
    await collection.replaceOne({sessionNumber:session.sessionNumber},session)
}

// Define an asynchronous function to save user posts to the database.
async function saveUserPosts(post){
    // Connect to the database client.
    await connectClient()
    // Access the 'finalProject' database.
    let db = client.db('finalProject')
    // Access the 'UserPosts' collection within the database.
    let collection = db.collection('UserPosts')
    // Insert the provided post into the collection.
    await collection.insertOne(post)
}

// Define an asynchronous function to retrieve user posts based on location from the database.
async function getUserPosts(location){
    // Connect to the database client.
    await connectClient()
    // Access the 'finalProject' database.
    let db = client.db('finalProject')
    // Access the 'UserPosts' collection within the database.
    let collection = db.collection('UserPosts')
    // Define a query to find posts with the provided location and sort them by time in descending order.
    let query = await collection.find({link:location}).sort({time:-1})
    // Convert the query result to an array and return it.
    return query.toArray()
}


// Define an asynchronous function to retrieve user email from the database.
async function getUserEmail(email){
    // Connect to the database client.
    await connectClient()
    // Access the 'finalProject' database.
    let db = client.db('finalProject')
    // Access the 'user' collection within the database.
    let collection = db.collection('user')
    // Find a document in the collection with the provided email.
    let query = await collection.findOne({email:email})
    // Return the query result.
    return query
}

// Define an asynchronous function to create a password reset link in the database.
async function createResetLink(link){
    // Connect to the database client.
    await connectClient()
    // Access the 'finalProject' database.
    let db = client.db('finalProject')
    // Access the 'passwordReset' collection within the database.
    let collection = db.collection('passwordReset')
    // Insert the provided link into the collection.
    await collection.insertOne(link)
}

// Define an asynchronous function to retrieve password reset information from the database.
async function forgetpassword(link){
    // Connect to the database client.
    await connectClient()
    // Access the 'finalProject' database.
    let db = client.db('finalProject')
    // Access the 'passwordReset' collection within the database.
    let collection = db.collection('passwordReset')
    // Find a document in the collection with the provided linkId.
    let query = await collection.findOne({linkId: link})
    // Return the query result.
    return query
}


// Define an asynchronous function to delete a password reset link from the database.
async function deleteResetLink(link){
    // Connect to the database client.
    await connectClient()
    // Access the 'finalProject' database.
    let db = client.db('finalProject')
    // Access the 'passwordReset' collection within the database.
    let collection = db.collection('passwordReset')
    // Delete the document with the provided linkId from the collection.
    await collection.deleteOne({linkId:link})
}

// Define an asynchronous function to change user password in the database.
async function changeUserPassword(data){
    // Connect to the database client.
    await connectClient()
    // Access the 'finalProject' database.
    let db = client.db('finalProject')
    // Access the 'user' collection within the database.
    let collection = db.collection('user')
    // Update the document with the provided email to set the new password.
    await collection.updateOne({email: data.email}, {$set:{password:data.password}})
}

// Define an asynchronous function to save a record in the database.
async function saveRecord(record){
    // Connect to the database client.
    await connectClient()
    // Access the 'finalProject' database.
    let db = client.db('finalProject')
    // Access the 'userRecord' collection within the database.
    let collection = db.collection('userRecord')
    // Insert the provided record into the collection.
    await collection.insertOne(record)
}

// Define an asynchronous function to get locations from the database.
async function getLocaions(){
    // Connect to the database client.
    await connectClient() 
    // Access the 'finalProject' database.
    let db = client.db("finalProject") 
    // Access the 'FeedingSites' collection within the database.
    let collection = db.collection("FeedingSites") 
    // Find documents where the 'link' field exists and project only the 'link' field.
    let query = collection.find({link:{$exists:true}}).project({link:1,_id:0}) 
    // Convert the query result to an array and return it.
    let data = query.toArray() 
    return data 
}

// Define an asynchronous function to get records by location from the database.
async function getRecordsByLocation(location){
    // Connect to the database client.
    await connectClient()
    // Access the 'finalProject' database.
    let db = client.db('finalProject')
    // Access the 'userRecord' collection within the database.
    let collection = db.collection('userRecord')
    // Find documents in the collection with the provided location.
    let query = await collection.find({location:location})
    // Convert the query result to an array and return it.
    data = await query.toArray()
    return data
}

// Define an asynchronous function to get reports count by location and issue from the database.
async function getReportsByLocation(location, issue){
    // Connect to the database client.
    await connectClient()
    // Access the 'finalProject' database.
    let db = client.db('finalProject')
    // Access the 'userReport' collection within the database.
    let collection = db.collection('userReport')
    // Find documents in the collection with the provided location and issue.
    let query = await collection.find({location:location, issue:issue})
    // Convert the query result to an array, get the length, and return it.
    data = await query.toArray()
    return data.length
}


// Define an asynchronous function to save a report in the database.
async function saveReport(report){
    // Connect to the database client.
    await connectClient()
    // Access the 'finalProject' database.
    let db = client.db('finalProject')
    // Access the 'userReport' collection within the database.
    let collection = db.collection('userReport')
    // Insert the provided report into the collection.
    await collection.insertOne(report)
}

// Define an asynchronous function to update feeding stations data in the database.
async function fillStationsData(data){
    // Connect to the database client.
    await connectClient()
    // Access the 'finalProject' database.
    let db = client.db('finalProject')
    // Access the 'FeedingSites' collection within the database.
    let collection = db.collection('FeedingSites')
    // Update the document with the provided label to set the foodLevel, waterLevel, and numberOfCats fields.
    await collection.updateOne({link:data.label}, {$set:{foodLevel:data.foodLevel,waterLevel:data.waterLevel,numberOfCats:data.catsData }})
}

// Define an asynchronous function to reset user password in the database.
async function resetPassword(data){
    // Connect to the database client.
    await connectClient()
    // Access the 'finalProject' database.
    let db = client.db('finalProject')
    // Access the 'user' collection within the database.
    let collection = db.collection('user')
    // Update the document with the provided email to set the new password.
    await collection.updateOne({email: data.email}, {$set:{password:data.password}})
}


// Exporting all functions for use in other modules
module.exports = {
    getLocationData, registerUser, startSession, 
    getSession, checkData, deleteSession, 
    saveUserPosts, getUserPosts, getUserEmail, createResetLink,
    forgetpassword, changeUserPassword, saveRecord, saveReport,
    updateSession, getRecordsByLocation, getLocaions, fillStationsData,
    getReportsByLocation, resetPassword, deleteResetLink
}
