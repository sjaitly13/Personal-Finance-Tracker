# 💰 Personal Finance Tracker

A full-stack web application for tracking personal expenses, budgets, and financial analytics with secure user authentication.

## 🚀 Quick Start with Docker

The easiest way to run the application is using Docker:

### Prerequisites
- [Docker](https://docs.docker.com/get-docker/)
- [Docker Compose](https://docs.docker.com/compose/install/)

### Run the Application

1. **Clone the repository:**
   ```bash
   git clone <your-repo-url>
   cd personal-finance-tracker
   ```

2. **Start the application:**
   ```bash
   ./run_docker.sh
   ```

3. **Access the application:**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:8005
   - API Documentation: http://localhost:8005/docs

### Docker Commands

```bash
# Start the application
docker-compose up -d

# View logs
docker-compose logs -f

# Stop the application
docker-compose down

# Rebuild containers
docker-compose up --build -d
```

## 🏗️ Architecture

### Frontend (React)
- **Framework:** React 18 with Hooks
- **Styling:** HTML5/CSS3 with responsive design
- **HTTP Client:** Axios for API calls
- **Routing:** React Router for navigation
- **Charts:** Chart.js for data visualization
- **Forms:** React Hook Form for form handling
- **Icons:** Lucide React for UI icons

### Backend (Flask)
- **Framework:** Flask with CORS support
- **Database:** In-memory storage (demo mode)
- **Authentication:** Simple token-based auth
- **API:** RESTful endpoints for CRUD operations

## 📊 Features

### 🔐 User Authentication
- Secure user registration and login
- Token-based authentication
- Protected routes and API endpoints

### 💳 Transaction Management
- Add, edit, delete financial transactions
- Categorize transactions (Food, Transport, Entertainment, etc.)
- Track income vs expenses
- Filter transactions by date, category, amount

### 📈 Financial Analytics
- Real-time spending summaries
- Category breakdown charts
- Monthly spending trends
- Budget vs actual comparison

### 🎨 User Interface
- Responsive design for mobile/desktop
- Modern, clean UI with intuitive navigation
- Real-time data updates
- Interactive charts and visualizations

## 🔧 API Endpoints

### Authentication
- `POST /auth/register` - User registration
- `POST /auth/login` - User login
- `GET /auth/me` - Get current user

### Transactions
- `GET /transactions` - List transactions
- `POST /transactions` - Create transaction
- `PUT /transactions/{id}` - Update transaction
- `DELETE /transactions/{id}` - Delete transaction

### Analytics
- `GET /analytics/summary` - Financial summary
- `GET /analytics/category-breakdown` - Category analysis
- `GET /analytics/monthly-trends` - Monthly trends
- `GET /analytics/budget-vs-actual` - Budget comparison

## 🗂️ Project Structure

```
personal-finance-tracker/
├── backend/
│   ├── Dockerfile
│   ├── requirements.txt
│   ├── simple_app.py          # Main Flask application
│   └── app/
│       ├── auth/
│       ├── routes/
│       ├── models/
│       └── schemas/
├── frontend/
│   ├── Dockerfile
│   ├── package.json
│   ├── public/
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── services/
│       └── styles/
├── docker-compose.yml
├── run_docker.sh
└── README.md
```

## 🛠️ Development Setup

### Backend Development
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
python simple_app.py
```

### Frontend Development
```bash
cd frontend
npm install
npm start
```

## 🚀 Deployment

### Frontend (Vercel)
1. Connect your GitHub repository to Vercel
2. Set environment variable: `REACT_APP_API_URL=https://your-backend-url.com`
3. Deploy automatically on push

### Backend (Azure App Service)
1. Create an Azure App Service
2. Configure environment variables
3. Deploy using Azure CLI or GitHub Actions

## 🔒 Security Features

- CORS configuration for cross-origin requests
- Input validation and sanitization
- Token-based authentication
- Secure password handling (in production)

## 📱 Screenshots

*[Screenshots will be added here]*

## 🎯 Live Demo

*[Live demo link will be added here]*

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- React team for the amazing frontend framework
- Flask team for the lightweight backend framework
- Chart.js for beautiful data visualizations
- All contributors and supporters

---

**Note:** This is a demo application with in-memory storage. For production use, implement a proper database (PostgreSQL, MySQL) and enhance security measures. 