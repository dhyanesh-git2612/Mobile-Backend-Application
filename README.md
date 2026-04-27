# Mobile Backend Application

A modern, enhanced backend application for mobile profile management with secure password reset functionality.

## 📋 Features

- **Profile Management**: Update user profiles with name, email, and phone
- **Password Reset**: Secure password reset with strength validation
- **Input Validation**: Client and server-side validation
- **Security**: Password hashing with bcryptjs, CORS enabled
- **Database**: MySQL with prepared statements for SQL injection prevention
- **Error Handling**: Comprehensive error handling and logging
- **Responsive UI**: Mobile-first design with modern styling
- **API Documentation**: RESTful API endpoints with proper status codes

## 🚀 Quick Start

### Prerequisites
- Node.js 18.x or higher
- MySQL 8.0+
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd mobile-backend-app
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your database credentials
   ```

4. **Setup database**
   ```bash
   mysql -u root -p < schema.sql
   ```

5. **Start the server**
   ```bash
   npm start
   # For development with auto-reload:
   npm run dev
   ```

The server will run on `http://localhost:3000`

## 📁 Project Structure

```
.
├── index.html           # Profile update page
├── reset.html          # Password reset page
├── style.css           # Responsive CSS styling
├── server.js           # Express backend with API endpoints
├── schema.sql          # MySQL database schema
├── package.json        # Dependencies and scripts
├── .env.example        # Environment variables template
├── azure-pipelines.yml # CI/CD configuration
└── README.md           # This file
```

## 🔌 API Endpoints

### Profile Management

#### Get User Profile
```
GET /api/profile/:email
```
**Response:**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "+1234567890",
    "created_at": "2024-01-01T10:00:00Z",
    "updated_at": "2024-01-15T15:30:00Z"
  }
}
```

#### Update Profile
```
POST /api/profile
```
**Request:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "+1234567890"
}
```
**Response:**
```json
{
  "success": true,
  "message": "Profile updated successfully",
  "data": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "+1234567890"
  }
}
```

### Password Management

#### Reset Password
```
POST /api/reset
```
**Request:**
```json
{
  "email": "john@example.com",
  "password": "NewSecure123!"
}
```
**Response:**
```json
{
  "success": true,
  "message": "Password reset successfully"
}
```

### System

#### Health Check
```
GET /api/health
```
**Response:**
```json
{
  "success": true,
  "message": "Server is running",
  "timestamp": "2024-01-15T15:30:00.123Z"
}
```

## ✅ Validation Rules

### Name
- Minimum 2 characters
- Maximum 100 characters
- Required field

### Email
- Valid email format (RFC 5322)
- Unique in database
- Required field

### Password
- Minimum 8 characters
- Must include uppercase letter (A-Z)
- Must include lowercase letter (a-z)
- Must include number (0-9)
- Optional special characters

### Phone
- Optional field
- Format: 10+ digits with country code
- Accepts: numbers, spaces, hyphens, parentheses, plus sign

## 🔐 Security Features

- ✅ Password hashing with bcryptjs (10 salt rounds)
- ✅ CORS enabled and configurable
- ✅ SQL injection prevention with prepared statements
- ✅ Input validation on client and server
- ✅ HTTP headers security with Helmet
- ✅ Rate limiting support
- ✅ Audit logging capability
- ✅ Secure password reset tokens

## 📊 Database Schema

### Users Table
- `id`: Auto-increment primary key
- `name`: User's full name (VARCHAR 100)
- `email`: Unique email address (VARCHAR 100)
- `password`: Hashed password (VARCHAR 255)
- `phone`: Contact number (VARCHAR 20)
- `created_at`: Account creation timestamp
- `updated_at`: Last update timestamp
- `status`: Account status (active/inactive/suspended)

### Additional Tables
- `audit_logs`: User action tracking
- `password_reset_tokens`: Password reset token management
- `sessions`: User session management

## 🧪 Testing

### Manual Testing

1. **Test Profile Update**
   ```bash
   curl -X POST http://localhost:3000/api/profile \
     -H "Content-Type: application/json" \
     -d '{
       "name": "John Doe",
       "email": "john@example.com",
       "phone": "+1234567890"
     }'
   ```

2. **Test Password Reset**
   ```bash
   curl -X POST http://localhost:3000/api/reset \
     -H "Content-Type: application/json" \
     -d '{
       "email": "john@example.com",
       "password": "NewSecure123!"
     }'
   ```

3. **Test Health Check**
   ```bash
   curl http://localhost:3000/api/health
   ```

## 📈 Performance Tips

- Enable query result caching in MySQL
- Use connection pooling (default 10 connections)
- Implement API rate limiting in production
- Use CDN for static assets
- Enable gzip compression
- Monitor response times with APM tools

## 🚨 Error Handling

All errors return consistent JSON responses:

```json
{
  "success": false,
  "message": "Error description",
  "error": "Detailed error (development only)"
}
```

**Common Status Codes:**
- `200`: Success
- `400`: Bad Request (validation error)
- `404`: Not Found
- `409`: Conflict (duplicate email)
- `500`: Internal Server Error

## 📦 Environment Variables

```
PORT=3000
NODE_ENV=development
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=password
DB_NAME=mobile_app
CORS_ORIGIN=*
JWT_SECRET=your_secret
SESSION_TIMEOUT=3600000
```

## 🔄 CI/CD Pipeline

The Azure Pipelines configuration includes:
- Dependency caching
- ESLint code quality checks
- Unit test execution
- NPM audit for security vulnerabilities
- Staged deployment (staging → production)
- Build notifications

## 🐛 Troubleshooting

### Database Connection Error
```
Ensure MySQL is running and credentials are correct in .env
```

### CORS Error
```
Check CORS_ORIGIN in .env matches your frontend URL
```

### Port Already in Use
```
Change PORT in .env or kill process using port 3000:
lsof -i :3000
kill -9 <PID>
```

### Module Not Found
```
Run: npm install
Verify all packages in package.json are installed
```

## 📝 Best Practices

- Keep `.env` file out of version control
- Use HTTPS in production
- Implement rate limiting
- Log all user actions
- Regular security audits
- Keep dependencies updated
- Use environment-specific configurations

## 📄 License

MIT License - See LICENSE file for details

## 👥 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## 📞 Support

For issues and questions:
- Open an GitHub issue
- Check existing documentation
- Review API endpoint examples

---

**Last Updated:** January 2024
**Version:** 2.0.0
