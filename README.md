# HealthBridge

HealthBridge is a comprehensive healthcare management and integration platform designed to streamline patient care, medical records, and healthcare service delivery.

## Project Overview

HealthBridge provides a robust backend infrastructure for managing healthcare-related operations, including patient management, medical records, appointments, and healthcare provider integration.

## Features

- **Patient Management** - Manage patient profiles, medical history, and personal information
- **Medical Records** - Secure storage and retrieval of patient medical records
- **Appointment Scheduling** - Efficient booking and management of healthcare appointments
- **Healthcare Integration** - Seamless integration with healthcare providers and services
- **Database Management** - Reliable MySQL database for data persistence
- **Docker Deployment** - Easy containerized deployment and scaling

## Technology Stack

### Backend
- **Framework**: Laravel (PHP)
- **Database**: MySQL
- **Containerization**: Docker
- **Deployment**: Render.com

### Architecture
- **Frontend**: HealthBridge UI (React/Vue)
- **Backend**: HealthBridge-backend (Laravel)
- **Database**: MySQL (Remote Database via Railway)

## Installation & Setup

### Prerequisites
- Docker installed on your system
- Docker Compose (optional)
- Git

### Local Development

1. **Clone the repository**
   ```bash
   git clone https://github.com/capt-dhy/hannatu.git
   cd hannatu
   ```

2. **Build the Docker image**
   ```bash
   docker build -t healthbridge-backend ./HealthBridge-backend
   ```

3. **Run the container**
   ```bash
   docker run -p 8000:8000 \
     -e APP_KEY=your_app_key_here \
     -e APP_ENV=local \
     -e APP_DEBUG=true \
     healthbridge-backend
   ```

4. **Set up environment variables**
   - Copy `.env.example` to `.env` in the HealthBridge-backend directory
   - Update database credentials and other configuration as needed

## Environment Variables

The application requires the following environment variables:

| Variable | Description | Example |
|----------|-------------|---------|
| `APP_KEY` | Laravel application key (base64 encoded) | Required |
| `APP_ENV` | Application environment | production / local |
| `APP_DEBUG` | Debug mode | true / false |
| `DB_CONNECTION` | Database driver | mysql |
| `DB_HOST` | Database host | shortline.proxy.rlwy.net |
| `DB_PORT` | Database port | 43427 |
| `DB_DATABASE` | Database name | railway |
| `DB_USERNAME` | Database user | root |
| `DB_PASSWORD` | Database password | [Stored securely] |
| `LOG_CHANNEL` | Logging channel | stderr |

## Deployment

### Render.com Deployment

The project is configured for easy deployment on Render.com using the `render.yaml` configuration file.

**Deployment Steps:**

1. Push your code to GitHub
2. Connect your GitHub repository to Render.com
3. Render automatically detects the `render.yaml` file
4. Configure required environment variables in Render dashboard
5. Deploy with a single click

**Current Configuration:**
- Service: healthbridge-backend (Web service)
- Plan: Free tier
- Environment: Docker
- Database: MySQL (Railway)

## API Documentation

The backend provides RESTful APIs for:
- Patient management endpoints
- Medical records management
- Appointment scheduling
- User authentication and authorization

*(Detailed API documentation to be added)*

## Project Structure

```
hannatu/
├── HealthBridge/                 # Frontend application
├── HealthBridge-backend/         # Backend application
│   ├── app/                      # Application code
│   ├── routes/                   # API routes
│   ├── database/                 # Migrations and seeders
│   ├── Dockerfile                # Docker configuration
│   └── .env.example              # Environment template
├── render.yaml                   # Render deployment config
└── README.md                     # This file
```

## Database Schema

The application uses MySQL database with tables for:
- Users (patients and healthcare providers)
- Medical Records
- Appointments
- Medical History
- Healthcare Services

## Security

- Sensitive credentials are managed through environment variables
- Database credentials are securely stored (not in version control)
- Laravel's built-in security features for CSRF, SQL injection prevention
- Application key generation for session encryption

## Development Workflow

1. Create a feature branch: `git checkout -b feature/your-feature`
2. Make your changes and commit: `git commit -m "Add your changes"`
3. Push to the branch: `git push origin feature/your-feature`
4. Create a Pull Request for review

## Troubleshooting

### Database Connection Issues
- Verify database credentials in `.env`
- Check network connectivity to remote database
- Ensure firewall allows access to database port

### Docker Build Failures
- Clear Docker cache: `docker builder prune`
- Check Dockerfile syntax
- Verify all dependencies are installed

### Deployment Issues
- Review Render.com logs in the dashboard
- Ensure all environment variables are set correctly
- Check Docker image builds successfully locally

## Contributing

Contributions are welcome! Please follow these guidelines:
- Fork the repository
- Create a feature branch
- Submit a pull request with clear description
- Ensure code follows Laravel best practices

## Support & Contact

For issues, questions, or support:
- Open an issue on GitHub
- Contact the development team

## License

This project is licensed under the MIT License - see LICENSE file for details.

## Additional Resources

- [Laravel Documentation](https://laravel.com/docs)
- [MySQL Documentation](https://dev.mysql.com/doc/)
- [Docker Documentation](https://docs.docker.com/)
- [Render Documentation](https://render.com/docs)

---

**Last Updated**: 2026-02-26 19:34:06
**Project Status**: Active Development