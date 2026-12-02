# Cinema_Selector
The Cinema Selector is a movie selector that uses your preferences and watching habits to pick the perfect movie for you.

Live site: https://cinema-selector-516314.web.app

# Project Overview  
Cinema Selector is a web app built for people who want to track a personal movie collection and struggle to decide what to watch. Rather than scrolling through a list, the app can randomly recommend a title from your library, keep a history of what you have already watched, and let you set viewing prefereneces (favorite genre, minimum rating, family-friendly filter) to tailor your future picks.

Objectives:
- Help users decide what to watch quickly, using their own watch history and preferences.
- Practice full-stack development: a database, a REST API, and a frontend that uses fetch() to display dynamic content.
- Deploy the full application to Google Cloud.

Features:
- Randomizer: Shows 3 recommended movies at a time. Movies earn points for genres the user has watched before (+3 for favorite genre), with rating as a tie-breaker. Each click picks 3 movies from the top 20 matches. New users with no history get picks from the highest-rated movies.
- Watch History: Mark movies as watched, then search, filter by genre, sort by date, or remove them.
- Preferences: Save up to 3 favorite genres, a minimum rating, a family-friendly filter, and whether to include watched movies.
- Library: Shows the entire movie database library. You can sort through the catalog, and identify the movies you have watched/didn't watch.
- About: Has the TMDB credits and simple project info.
- Login: Firebase Authentication.

Tech: HTML, CSS, JavaScript, Bootstrap, Node.js + Express, MySQL (Google Cloud SQL when deployed), TMDB API, Firebase Authentication, Firebase Hosting, Google App Engine

# Database Setup
The project uses a MySQL database. The setup.sql file creates the database and all tables, and fills the movies table with the movie catalog (originally pulled from the TMDB API).

The same setup.sql file is used both locally and on Google Cloud SQL.

Local (MySQL on your computer):
1. Install MySQL 8 (MySQL Workbench also works).
2. From the folder that contains setup.sql, run: mysql -u root -p < setup.sql
- Enter your MySQL password when asked. This creates the cinema_db database, creates all 4 tables, and add 200 movies. Note: setup.sql drops and recreates the tables, so running it again resets the database.
2. Check that it worked: mysql -u root -p -e "USE cinema_db; SELECT COUNT(*) FROM movies;"
- You should see 200.

Tables:
- **movies:** Movie catalog from TMDB: id, tmdb_id (unique), title, genre, year, poster_url, rating, overview
- **users:** One row per logged-in user: user_id, firebase_uid (unique), email, display_name. Passwords are not stored here; Firebase handles them.
- **watch_history:** One row per watched movie: id, movie_id (FK → movies), user_id (FK → users), date_watched
- **preferences:** One row per user: id, user_id (unique, FK → users), genre1, genre2, genre3, rating, familyFriendly, includeWatched

Users are added to the users table automatically the first time they log in, so setup.sql only adds data to movies.

![Project Screenshot](frontend/images/erd_cinema_selector.png)

# Local Setup Guide
Prerequistes:
- Node.js 18 or newer
- MySQL8
- VS Code with the Live Server extension
- A Firebase project (for login)

1. **Get the code and Install Dependencies:** git clone <repo-url>... cd Cinema_Selector/movie-selector-backend... npm install
2. **Setup the Database:** run setup.sql as described in Database Setup (see above section).
3. **Configure Environment Variables:** create a file named .env inside movie-selector-backend (see .env.example):
DB_USER=root
DB_PASS=<your MySQL password>
DB_NAME=cinema_db

TMDB_TOKEN=
FIREBASE_API_KEY=
FIREBASE_AUTH_DOMAIN=
FIREBASE_PROJECT_ID=
FIREBASE_STORAGE_BUCKET=
FIREBASE_MESSAGING_SENDER_ID=
FIREBASE_APP_ID=

- The DB_ values are your own local MySQL login.
- The TMDB token is in your TMDB account under Settings -> API.
- The Firebase values are in the Firebase Console under Project Settings -> Your apps.

4. **Add the Firebase Service Account Key:** Download the service account key from the Firebase Console (Project Settings → Service accounts → Generate new private key), rename it to serviceAccountKey.json, and place it in movie-selector-backend. More detailed instructions are in the loginNotes file in the backend folder. Do not commit this file.
5. **Start the Server:** run this command: npm start. The backend runs at http://localhost:3000. Keep this terminal open.
6. **Open the Application:** In VS Code, open frontend/index.html and click Go Live (Live Server). The site opens at http://127.0.0.1:5500.

# API Documentation
Base URL: http://localhost:3000 (local) or the App Engine URL (live).
All responses are JSON.
Every endpoint that requires login can return these errors:
- Status 401: No Authorization header was sent: { "error": "Missing Token" }
- Status 401: The token is expired or not valid: { "error": "Invalid token" }
- Status 404: The user has not been added with /api/users/sync yet: { "error": "User not synced yet" }
- Status 500: Database error: { "error": "Server error" }

**GET /movies**: Gets every movie in the catalog. No parameters. 
Example response (200):
[
  {
    "id": 1,
    "tmdb_id": 550,
    "title": "Fight Club",
    "genre": "Drama, Thriller",
    "year": 1999,
    "poster_url": "https://image.tmdb.org/t/p/w500/...jpg",
    "rating": 8.4,
    "overview": "..."
  }
]

**GET /history**: Gets the user's watch history with each movie's info. No parameters. 
Example response (200):
[
  {
    "id": 1,
    "tmdb_id": 550,
    "title": "Fight Club",
    "genre": "Drama, Thriller",
    "year": 1999,
    "poster_url": "https://image.tmdb.org/t/p/w500/...jpg",
    "rating": 8.4,
    "overview": "...",
    "history_id": 4,
    "date_watched": "2026-11-20"
  }
]

**POST /history**: Marks a movie as watched for the user. Parameters:
Name: movie_id. Type: number. Required: yes. Description: the id of the movie from /movies. 

Example request: { "movie_id": 1 }
Example response (201): { "id": 15 }
id is the new watch history entry's id.

Errors:
400 { "error": "movie_id is required" }
plus the login errors listed above.

**DELETE /history/:id**: Removes one entry from the user's watch history. Parameters: Name: id. Type: number. Description: the history_id of the entry (from GET /history)

Example: DELETE /history/4
Example response (200): { "message": "Removed from history" }

Errors:
- 404 { "error": "History entry not found" } (the entry does not exist or belongs to another user)
- plus the login errors listed above.

**GET /preferences**: gets the user's saved preferences. No parameters.
Example response (200):
{
  "id": 1,
  "user_id": 1,
  "genre1": "Action",
  "genre2": "Comedy",
  "genre3": null,
  "rating": 6,
  "familyFriendly": 0,
  "includeWatched": 0
}

If the user has not saved preferences yet, the response is an empty object: {}

Errors: the login errors listed above.

**PUT /preferences**: saves the user's preferences. creates the row the first time, then updates it after that. 
Parameters: 
- Name: genre1. Type: string. Required: No. Description: First favorite genre
- same setup for the other json bodies: for genre2 and genre3
- Name: rating. Type: Number. Required: No. Description: Minimum rating.
- Name: familyFriendly. Type: boolean. Required: No. Description: Only show family friendly films.
- Name: includeWatched. Type: boolean. Required: No. Description: Include movies already watched.

Example Request:
{
  "genre1": "Action",
  "genre2": "Comedy",
  "genre3": null,
  "rating": 6,
  "familyFriendly": false,
  "includeWatched": false
}

Example response (200):
{ "message": "Preferences saved" }

Errors: the login errors listed above.

**GET /api/firebase-config**: gives the lofin page the Firebase settings it needs (read from environment variables). No parameters.

Example response (200):
{
  "apiKey": "AIza...",
  "authDomain": "cinema-selector-516314.firebaseapp.com",
  "projectId": "cinema-selector-516314",
  "storageBucket": "...",
  "messagingSenderId": "...",
  "appId": "..."
}

**POST /api/users/sync**: adds the Firebase user to the users tables (or updates their email and name if it already exists). Parameters: None (the user's info comes from the token).

Example response (200): { "user_id": 3 }

Errors: 
- 401 { "error": "Missing token" }
- 401 { "error": "Invalid token" }
- 500 { "error": "Server error" }

# Optional Features: Additional Tools Explored
- **Firebase Authentication:** Handles sign-up and login, so passwords are never stored in our database. The backend uses the Firebase Admin SDK to verify each user's ID token before returning their history or preferences.
- **Firebase Hosting:** Hosts the frontend for the live site.
- **Google App Engine:** Runs the Node.js + Express backend for the live site. The App Engine settings are in app.yaml. Because app.yaml contains passwords and API keys, it is not committed to this repository; app.yaml.example shows the same file with placeholder values.
- **Google Cloud SQL:** Hosts the MySQL database for the live site. server.js connects to Cloud SQL when INSTANCE_UNIX_SOCKET is set (on App Engine) and to MySQL on localhost otherwise, so the same code runs locally and live.
- **TMDB API:** Used to build the movie catalog (titles, posters, ratings, genres, and overviews).
- **Bootstrap:** Used for layout and styling across all pages

This website uses TMDB and the TMDB APIs but is not endorsed, certified, or approved by TMDB.

# Team Contributions:
Both members worked on the styling and fetch() calls for their own pages, built the database together (adding tables as needed), and wrote the documentation together.
- Katia Daly focused on the design and functionality of the Library and Preferences pages. She also set up login with Firebase Authentication.
- Kathy Saldana focused on the design and functionality of the Randomizer (index) and Watch History pages. She also set up the movies database and the API setup, including the TMDB API.