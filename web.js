// Importing necessary modules
const express = require("express")
const business = require("./business") // Importing business logic module
const passwordReset = require("./passwordReset") // Importing password reset logic module
const handlebars = require('express-handlebars') // Importing Handlebars templating engine
const bodyParser = require("body-parser") // Middleware for parsing request bodies
const cookieParser = require("cookie-parser") // Middleware for parsing cookies
const fileUpload = require('express-fileupload')

// Creating an Express application instance
let app = express()

// Setting up middleware
app.use(bodyParser.urlencoded()) // Parsing URL-encoded request bodies
app.use(cookieParser()) // Parsing cookies

app.use(fileUpload())

// Setting up view engine and views directory for Handlebars
app.set('views', __dirname + "/templates")
app.set('view engine', 'handlebars')
app.engine('handlebars', handlebars.engine())

// Serving static files from the 'static' directory
app.use('/static', express.static(__dirname + "/static"))

// Route for handling root URL
app.get("/", async (req, res) => {
    let graphData =  await business.getGapghData()
    // Retrieving user data based on session ID cookie
    let userData = await business.getSession(req.cookies.sessionId)
    let locationsData = await business.getLocationData()
    if (!userData) { // If no user data found, render main template
        res.render("main", { locations: locationsData, msg:req.query.msg})
        return
    }
    else if (userData && userData.sessionData.userType == "Admin") { // If user is admin, render admin template
        await business.cancelFormToken(userData)
        let reportsData = await business.getReportsByLocation()
        res.render("admin", { locations: locationsData, graphData:graphData, reportsData:reportsData, avatarNum:userData.sessionData.avatarNum, msg:req.query.msg})
        return
    }
    await business.cancelFormToken(userData)
    // If user is standard user, render standard template
    let msg =await business.getFlash(req.cookies.sessionId)
    if(!msg){
        msg = req.query.msg
    }
    csrfToken = await business.generateFormToken(userData)
    res.render("Standard", { locations: locationsData, msg:msg, avatarNum:userData.sessionData.avatarNum, csrfToken:csrfToken})
})

// Handle POST request to "/userrecord/:link" endpoint
app.post("/userrecord/:link", async (req, res)=>{
    // Retrieve session data using the session ID from cookies
    let session = await business.getSession(req.cookies.sessionId)
    // Check if session exists
    if (!session){
        // Redirect to the home page with a message if user is not logged in
        res.redirect("/?msg=Must Loggin to Record")
        return 
    }
    // Check CSRF token validity
    if(session.csrfToken != req.body.csrfToken){
        // If CSRF token is invalid, return status 419 and redirect to error page
        res.status(419)
        res.redirect("/error")
        return
    }
    userRecord = {
        userName: session.sessionData.userName,
        foodPlaced:req.body.foodlvl[0],
        foodRemaining:req.body.foodlvl[1],
        waterPlaced:req.body.waterlvl[1],
        waterRemaining:req.body.waterlvl[0],
        catsNumber:req.body.cats[1] == "" ? req.body.cats[0]:req.body.cats[1],
        visitDate: req.body.visitDate,
        location: req.params.link
    }
    // Cancel form token to prevent multiple submissions
    await business.cancelFormToken(session)
    // Save user record
    await business.saveRecord(userRecord, session)
    // Redirect to the home page
    res.redirect('/')
})

// Handle POST request to "/userreport/:link" endpoint
app.post("/userreport/:link", async (req, res)=>{
    // Retrieve session data using the session ID from cookies
    let session = await business.getSession(req.cookies.sessionId)
    // Check if session exists
    if (!session){
        // Redirect to the home page with a message if user is not logged in
        res.redirect("/?msg=Must Loggin to Report")
        return 
    }
    // Prepare user report data
    let userReport ={
        userName: session.sessionData.userName,
        issue: req.body.issue[1] == "" ? req.body.issue[0]: req.body.issue[1],
        location: req.params.link 
    } 
    // Cancel form token to prevent multiple submissions
    await business.cancelFormToken(session)
    // Save user report
    await business.saveReport(userReport, session)
    // Redirect to the home page
    res.redirect('/')
})


// Route for rendering login page
app.get("/login", (req, res) => {
    res.render('login', { layout:"login", msg:req.query.msg })
})

// Route for handling login form submission
app.post("/login", async (req, res) => {
    let data = {
        userName: req.body.username,
        password: req.body.password
    }
    let userdata = await business.checkData(data) // Checking user credentials
    if (userdata) { // If user exists, start session and redirect to homepage
        let sessionData = await business.startSession({ userName: data.userName, userType: userdata.userType, avatarNum:userdata.avatarNum, email:userdata.email})
        res.cookie('sessionId', sessionData.sessionNumber, { expires: sessionData.expiry }) // Setting session ID cookie
        res.redirect("/")
        return
    }
    res.redirect("/login/?msg=Invalid credentials") // If invalid credentials, send error message
})

// Route for logging out
app.get("/logout", async (req, res) => {
    await business.deleteSession(req.cookies.sessionId) // Deleting session data
    res.clearCookie("sessionId"); // Clearing session ID cookie
    res.redirect("/") // Redirecting to homepage
})

// Route for rendering registration page
app.get("/register", (req, res) => {
    res.render('register', { layout: "login", msg:req.query.msg })
})

// Route for handling registration form submission
app.post("/register", async (req, res) => {
    let data = {
        userName: req.body.username,
        email: req.body.email,
        userType: "Standard",
        password: req.body.password,
        avatarNum: await business.randomNumberGen()
    }

    let registerStatus = await business.registerUser(data) // Registering user
    if (registerStatus.condition) { // If registration successful, start session and redirect to homepage
        let sessionData = await business.startSession({ userName: data.userName, userType: data.userType, avatarNum:data.avatarNum, email:data.email})
        res.cookie('sessionId', sessionData.sessionNumber, { expires: sessionData.expiry }) // Setting session ID cookie
        res.redirect("/")
        return
    }
    res.redirect("/register/?msg="+registerStatus.msg) // If user already exists, send error message
})

// Handle GET request to "/forget" endpoint
app.get("/forget", async (req, res) => {
    // Render the forget page with a message (if any) and use the login layout
    res.render("forget", {layout:"login", msg:req.query.msg})
})

// Handle POST request to "/forget" endpoint
app.post("/forget", async (req, res) => {
    // Retrieve email from the request body
    let email = req.body.email
    // Retrieve user data based on the provided email
    let userData = await business.getUserEmail(email)
    // Check if user data exists and email matches
    if (userData && userData.email == email) {
        // Create a password reset link and retrieve the link data
        let linkData = await passwordReset.createResetLink(email)
        // Generate the password reset link
        let link  = `127.0.0.1:8000/forgetpassword/${linkData.linkId}`
        // Send a password reset email to the user
        await business.testmail(link)
        // Log the generated link for debugging
        console.log(link)
        // Redirect to the home page with a success message
        res.redirect("/?msg=email sent")
        return
    }
    // If user data does not exist or email does not match, redirect to the forget page with an invalid message
    res.redirect("/forget/?msg=invalid")
})


// Handle GET request to "/forgetpassword/:id" endpoint
app.get("/forgetpassword/:id", async (req, res) => {
    // Retrieve reset link data based on the provided ID
    let resetLink = await passwordReset.forgetpassword(req.params.id)
    // Check if reset link data exists and the link ID matches
    if (resetLink && resetLink.linkId == req.params.id) {
        // Render the forget password page with the provided ID and message (if any), using the login layout
        res.render("forgetpassword", {layout:"login", id:req.params.id, msg:req.query.msg})
        return
    }
    // If reset link data does not exist or the link ID does not match, redirect to the login page with an invalid message
    res.redirect("/login/?msg=Invalid password reset key")
})

// Handle POST request to "/forgetpassword" endpoint
app.post("/forgetpassword", async (req, res) => {
    // Retrieve user data based on the provided ID
    let userData = await passwordReset.forgetpassword(req.body.id)
    // Check if user data exists
    if (!userData) {
        // Redirect to the login page with an invalid data message if user data does not exist
        res.redirect("login/?msg=Invalid data")
        return
    }
    // Prepare data for changing user password
    let data = {
        email: userData.email,
        password: req.body.password
    }
    // Change user password
    await passwordReset.changeUserPassword(data)
    // Delete the password reset link
    await passwordReset.deleteResetLink(req.body.id)
    // Redirect to the login page with a password updated message
    res.redirect("login/?msg=Password Updated")
})


// Handle GET request to "/resetpassword" endpoint
app.get("/resetpassword", async (req, res)=>{
    // Retrieve session data using the session ID from cookies
    let session = await business.getSession(req.cookies.sessionId)
    // Check if session exists
    if(!session){
        // Redirect to the login page with a message if user is not logged in
        res.redirect("/login/?msg=you have to login")
        return
    }
    // Generate CSRF token for the form
    csrfToken = await business.generateFormToken(session)
    // Render the reset password page with a message (if any), using the login layout
    res.render("reset", {layout:"login", msg:req.query.msg ,csrfToken:csrfToken })
})


// Handle POST request to "/resetpassword" endpoint
app.post("/resetpassword", async (req, res)=>{
    // Retrieve session data using the session ID from cookies
    let session = await business.getSession(req.cookies.sessionId)
    // Check CSRF token validity
    if(session.csrfToken != req.body.csrfToken){
        // If CSRF token is invalid, return status 419 and redirect to error page
        res.status(419)
        res.redirect("/error")
        return
    }
    // Prepare data for password reset
    let data = {
        password: req.body.password,
        repeatPassword : req.body.repeatPassword,
        email: session.sessionData.email
    }
    // Attempt to reset password
    if(await passwordReset.resetPassword(data)){
        // If password reset is successful, cancel form token and redirect to home page with success message
        await business.cancelFormToken(session)
        res.redirect("/?msg=reset successful")
        return
    }
    // If password reset fails, redirect to reset password page with a message indicating both fields must be equal
    res.redirect("/resetpassword/?msg=both fields must be equal")
})


// Handle GET request to "/location/:name" endpoint
app.get("/location/:name", async(req, res)=>{
    // Initialize variables
    let csrfToken = undefined
    let avatarNum;
    let msg = req.query.msg
    // Retrieve location data
    let locationsData = await business.getLocationData()
    // Retrieve session data using the session ID from cookies
    let session = await business.getSession(req.cookies.sessionId)
    // Check if session exists
    if(session){
        // If session exists, retrieve flash message and generate CSRF token
        msg = await business.getFlash(req.cookies.sessionId)
        csrfToken = await business.generateFormToken(session)
        avatarNum = session.sessionData.avatarNum
    }
    // Retrieve user posts for the specified location
    let data = await business.getUserPosts(req.params.name)
    // Render the chat page with location data, specified link, message, user posts data, avatar number, and CSRF token
    res.render("chat", {locations:locationsData, link: req.params.name, msg:msg, postData:data, avatarNum:avatarNum, csrfToken:csrfToken})
})


app.post("/location/:name", async(req, res)=>{
    let session = await business.getSession(req.cookies.sessionId)
    if(!session){
        res.redirect("/location/"+req.params.name+"?msg=must be logged in")
        return
    }
    if(session.csrfToken != req.body.csrfToken){
        res.status(419)
        res.redirect("/error")
        return
    }
    let post = {
        userName: session.sessionData.userName,
        comment: req.body.text,
        link:req.params.name,
        avatarNum: session.sessionData.avatarNum,
        time: new Date(Date.now())
    }
    session 
    if(req.files != null){
        let file = req.files.submission
        post.path = `/userUploads/${Date.now()}_${file.name}`
        await file.mv(`${__dirname}/static/userUploads/${Date.now()}_${file.name}`)
    }
    await business.saveUserPosts(post, session)
    await business.cancelFormToken(session)
    res.redirect("/location/"+req.params.name)
})

// Handle GET request to "/error" endpoint
app.get('/error', (req, res)=>{
    // Render the 404 page without any layout
    res.render("404", {layout:undefined})
})

// Handle all other GET requests
app.get('*', (req, res) =>{
    // Redirect to the error page for any unmatched routes
    res.redirect("/error")
})

// Handle all POST requests
app.post('*', (req, res) =>{
    // Redirect to the error page for any unmatched routes
    res.redirect("/error")
})



// Starting the server
app.listen(8000, () => {
    console.log("Running.... on port 8000")
})
