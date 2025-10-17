# Web Application Project

A Node.js web application with user authentication, password reset functionality, and admin features.

## Features

- User registration and login
- Password reset via email
- Session management
- CSRF protection
- Admin dashboard
- File uploads
- Location-based data management

## Prerequisites

- Node.js
- MongoDB database
- npm (Node Package Manager)

## Installation

1. Clone the repository
2. Install dependencies:

```sh
npm install
```

## Configuration

The application uses several Node.js modules:

- express - Web application framework
- handlebars - Template engine
- body-parser - Request parsing
- cookie-parser - Cookie handling
- express-fileupload - File upload handling
- nodemailer - Email sending
- crypto - Cryptographic operations

## Database

The application uses MongoDB with the following collections:
- user
- passwordReset
- userRecord

## Security Features

- Password hashing using SHA-512
- Session management with cookies
- CSRF token protection
- Timed password reset links

## Running the Application

Start the server:

```sh
node web.js
```

The application will be available at `http://127.0.0.1:8000`

## Routes

- `/` - Home page
- `/login` - User login
- `/register` - User registration
- `/forget` - Password reset request
- `/forgetpassword/:id` - Password reset form
- `/resetpassword` - Password reset endpoint
- `/admin` - Admin dashboard (restricted access)

## Templates

The application uses Handlebars templates located in the `templates` directory:
- `templates/login.handlebars`
- `templates/register.handlebars`
- forget.handlebars
- forgetpassword.handlebars
- `templates/reset.handlebars`
- admin.handlebars
- main.handlebars

## Static Files

Static assets are served from the `static` directory:
- CSS styles
- JavaScript files
- Images
- Vendor libraries

## License

This is a proprietary project. All rights reserved.
