
# ColorNest – Smart Wall Paint Visualizer

ColorNest is a MEAN stack-based web application that allows users to visualize different paint colors on their room walls before actually painting them.

Users can upload a room image, manually select wall areas, apply different paint colors, adjust opacity, preview the result, and save their painting projects.

## Features

- User Registration and Login
- Secure Authentication using JWT
- Room Image Upload
- Manual Wall Selection using Polygon Points
- Apply Different Paint Colors
- Adjust Paint Opacity
- Before and After Preview
- Save and Manage Painting Projects
- Download Painted Images
- Admin Dashboard
- User Management
- Paint Color Management (Add, Edit, Delete)
- Pattern Management (Add, Edit, Delete)
- Saved Project Management

## Technologies Used

### Frontend

- Angular
- TypeScript
- HTML5
- CSS3

### Backend

- Node.js
- Express.js
- REST APIs
- JWT Authentication

### Database

- MongoDB
- MongoDB Atlas

## Project Structure

```text
smart-wall-paint-visualizer/
│
├── client/
│   ├── public/
│   ├── src/
│   │   └── app/
│   ├── angular.json
│   └── package.json
│
├── server/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── server.js
│   └── package.json
│
└── README.md
```

## Installation and Setup

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

### 2. Setup Frontend

```bash
cd smart-wall-paint-visualizer/client
npm install
npm start
```

Frontend runs at:

http://localhost:4200

### 3. Setup Backend

Open another terminal:

```bash
cd smart-wall-paint-visualizer/server
npm install
npm start
```

Backend runs on:

http://localhost:5000

### 4. Environment Variables

Create a `.env` file inside the server folder.

Add your own configuration:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

Never upload your actual `.env` file or database credentials to GitHub.

## How to Use

1. Register a new account.
2. Login to ColorNest.
3. Upload a room image.
4. Select the wall area manually.
5. Choose a paint color.
6. Adjust the opacity.
7. Preview the painted wall.
8. Save or download your project.

## Admin Dashboard

The admin dashboard provides:

- Dashboard Statistics
- User Management
- Paint Color Management
- Pattern Management
- Project Management

## Future Enhancements

- AI-Based Automatic Wall Detection
- Real-Time AR Wall Painting
- Advanced Wall Designs and Textures
- Improved Lighting and Shadow Effects
- Mobile Application

## Project Information

**Project Name:** ColorNest – Smart Wall Paint Visualizer

**Project Type:** MEAN Stack Web Application

**Purpose:** Smart Interior Paint Visualization

**Developer:** Anshika Manglani
