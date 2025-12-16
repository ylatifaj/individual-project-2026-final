# Federation Database Project

A full-stack web application that combines semantic web technologies with modern web development frameworks. This project features a React frontend with Chakra UI, a Spring Boot backend with MongoDB integration, and support for OWL ontologies.

## 🏗️ Architecture

- **Frontend**: React 18 with Chakra UI components
- **Backend**: Spring Boot 3.2.4 with Java 17
- **Database**: MongoDB
- **Semantic Web**: OWL API 5.5.0 for ontology processing
- **Authentication**: JWT-based security

## 📋 Prerequisites

Before running this application, make sure you have the following installed:

- **Java 17** or higher
- **Maven 3.6+**
- **Node.js 16+** and npm
- **MongoDB 4.0+**
- **MongoDB Compass** (optional, for database visualization)

## 🚀 Getting Started

### 1. Database Setup

First, start your MongoDB instance:

```bash
# Create the MongoDB data directory (if it doesn't exist)
mkdir "C:\mongodb-data"

# Start MongoDB on port 10000
mongod --port 10000 --dbpath "C:\mongodb-data"
```

**Optional**: Connect using MongoDB Compass
- Connection string: `mongodb://localhost:10000`

### 2. Backend Setup

Navigate to the federation directory and start the Spring Boot application:

```bash
cd federation
mvn spring-boot:run
```

The backend will be available at: `http://localhost:8080`

### 3. Frontend Setup

Navigate to the frontend directory and start the React application:

```bash
cd frontend
npm install  # Only needed on first run
npm start
```

The frontend will be available at: `http://localhost:3000`

## 🛠️ Development

### Backend Development

The backend is a Spring Boot application with the following key features:

- **MongoDB Integration**: Using Spring Data MongoDB
- **OWL API**: For processing semantic web ontologies
- **JWT Authentication**: Secure API endpoints
- **RESTful APIs**: Standard REST endpoints for frontend communication

Key directories:
- `src/main/java/`: Java source code
- `src/main/resources/`: Configuration files
- `ontologies/`: OWL ontology files
- `database/`: Database-related configurations

### Frontend Development

The frontend is a React application with:

- **Chakra UI**: Modern component library
- **React Router**: Client-side routing
- **React Icons**: Icon library
- **Framer Motion**: Animation library

Key directories:
- `src/`: React source code
- `public/`: Static assets
- `build/`: Production build output

### Available Scripts

#### Backend (in `/federation` directory):
```bash
mvn spring-boot:run    # Start the application
mvn clean install     # Build the application
mvn test              # Run tests
```

#### Frontend (in `/frontend` directory):
```bash
npm start             # Start development server
npm run build         # Build for production
npm test              # Run tests
npm run eject         # Eject from Create React App
```

## 🐳 Docker Support (Optional)

A Dockerfile is provided for MongoDB containerization. 

If you have Docker installed, you can use:

```bash
docker build -t mongodb-custom .
docker run -p 27017:27017 mongodb-custom
```

**Alternative**: Use the standard MongoDB installation method described in the Database Setup section above.

## 📂 Project Structure

```
individual-project-develop-test/
├── federation/          # Spring Boot backend
│   ├── src/
│   ├── pom.xml
│   ├── ontologies/
│   └── database/
├── frontend/           # React frontend
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── build/
├── ontologies/         # OWL ontology files
├── Dockerfile         # MongoDB container
└── README.md
```

## 🔧 Configuration

### Database Configuration
- **MongoDB Port**: 10000 (customizable)
- **Data Path**: `C:\mongodb-data`

### Backend Configuration
- **Server Port**: 8080 (default Spring Boot)
- **Java Version**: 17

### Frontend Configuration
- **Development Server**: http://localhost:3000
- **Build Output**: `/frontend/build`

## 🚨 Troubleshooting

### Common Issues

1. **MongoDB Connection Failed**
   - Ensure MongoDB is running on the correct port (10000)
   - Check if the data directory exists and is accessible
   - Verify MongoDB is installed correctly

2. **Backend Won't Start**
   - Ensure Java 17 is installed: `java --version`
   - Check if Maven is installed: `mvn --version`
   - Verify MongoDB is running before starting the backend

3. **Frontend Issues**
   - Run `npm install` if dependencies are missing
   - Clear node_modules and reinstall: `rm -rf node_modules && npm install`
   - Check Node.js version: `node --version`

### Port Conflicts
If you encounter port conflicts, you can modify:
- MongoDB port in the startup command
- Backend port in `application.properties`
- Frontend port using `PORT=3001 npm start`

## 📝 API Documentation

The backend provides RESTful APIs for:
- User authentication and authorization
- Ontology processing and management
- Database operations
- File upload and processing

API endpoints are available at `http://localhost:8080` when the backend is running.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is part of an individual project development and testing environment. 