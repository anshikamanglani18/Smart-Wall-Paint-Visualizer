# ColorNest – Smart Wall Paint Visualizer

ColorNest is a MEAN stack-based web application that allows users to visualize different paint colors on their room walls before actually painting them.

Users can upload a room image, manually select wall areas, apply different paint colors, adjust opacity, preview the results, and save their painting projects.

## Live Demo

**Live Website:** https://smart-wall-paint-visualizer-hazel.vercel.app/

**GitHub Repository:** https://github.com/anshikamanglani18/Smart-Wall-Paint-Visualizer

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

### Deployment

- Vercel (Frontend)
- Render (Backend)

## Project Structure

```text
Smart-Wall-Paint-Visualizer/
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
├── README.md
├── Screenshot 2026-12-27 183159.png
├── Screenshot 2026-12-27 183211.png
├── Screenshot 2026-12-27 183232.png
├── Screenshot 2026-12-27 183252.png
└── Screenshot 2026-12-27 183313.png
```

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/anshikamanglani18/Smart-Wall-Paint-Visualizer.git
cd Smart-Wall-Paint-Visualizer
```

### 2. Setup Frontend

```bash
cd client
npm install
npm start
```

Frontend runs at:

http://localhost:4200

### 3. Setup Backend

Open another terminal from the project root directory.

```bash
cd server
npm install
npm start
```

Backend runs at:

http://localhost:5000

### 4. Environment Variables

Create a `.env` file inside the `server` folder.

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
6. Adjust the paint opacity.
7. Preview the painted wall.
8. Save or download your project.

## Admin Dashboard

The admin dashboard provides:

- Dashboard Statistics
- User Management
- Paint Color Management
- Pattern Management
- Project Management

## Screenshots


### 1. Home Page

![Home Page](Screenshot%202026-12-27%20183159.png)

### 2. Wall Paint Visualization

![Wall Paint Visualization](Screenshot%202026-12-27%20183211.png)

### 3. Login and Registration

![Login and Registration](Screenshot%202026-12-27%20183232.png)

### 4. Admin Dashboard

![Admin Dashboard](Screenshot%202026-12-27%20183252.png)

### 5. Saved Projects

![Saved Projects](Screenshot%202026-12-27%20183313.png)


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

---

If you like this project, feel free to explore the repository and live demo!

