# 📊 Forex Trade Journal - Portfolio Project

## Project Overview
A comprehensive web-based trading journal for Forex traders to track, analyze, and improve their trading performance through data-driven insights and psychological reflection.

**Live Demo:** [Coming Soon]  
**GitHub Repository:** [Link to your repo]  
**Technologies:** Node.js, Express, MySQL, EJS, Bootstrap, Chart.js

## 🎯 Business Value
This application solves a real problem for Forex traders: **inconsistent results due to lack of data tracking**. By providing a structured way to log trades and analyze performance, it helps traders:
- Identify winning and losing patterns
- Track emotional states and their impact on trades
- Calculate key performance metrics (win rate, profit factor, average R)
- Make data-driven decisions to improve profitability

## 📚 Modules Applied from Degree

| Module | Application in Project |
|--------|----------------------|
| **DBAS6211 - Databases** | Designed normalized MySQL schema with User, Trade, and JournalEntry tables. Implemented complex relationships and queries. |
| **PRLD5121 - Programming Logic** | Built business logic for trade calculations (pips, P&L, risk/reward). Created algorithms for performance analytics. |
| **PROG5121 - Programming 1A** | Full-stack JavaScript development with Node.js and Express. |
| **QUAT6221 - Quantitative Techniques** | Statistical analysis of trading data: win rates, averages, profit factors, and performance metrics. |
| **BUS6122 - Business Information Systems** | Designed system architecture to solve real business problem for traders. |
| **ITRM7311 - IT Risk Management** | Implemented authentication, session management, and data validation to protect user data. |
| **DWEDE5020 - Web Development** | Responsive UI with Bootstrap, interactive charts with Chart.js. |

## ✨ Key Features Implemented

### 1. User Authentication 🔐
- Secure signup/login with password hashing
- Session management
- Flash messages for user feedback

### 2. Trade Logging 📝
- Comprehensive trade entry form with 20+ data points
- Real-time calculations for pips and risk/reward
- Support for all major currency pairs and metals
- Open/closed trade tracking

### 3. Dashboard Analytics 📊
- Real-time performance metrics
- Visual charts for monthly P&L
- Win rate tracking
- Average win/loss calculations
- Open positions monitor

### 4. Advanced Analytics 📈
- Profit factor calculation
- Maximum drawdown tracking
- R-multiple analysis
- Performance by day of week
- Performance by trading session
- Filterable reports

### 5. Psychology Tracking 🧠
- Confidence level logging
- Emotional state tracking
- Discipline scores
- Trade rationale documentation
- Lessons learned for continuous improvement

### 6. Data Export 📥
- CSV export functionality for external analysis
- Data backup capability

## 💡 What Makes This Project Stand Out

1. **Comprehensive Data Model** - Captures not just trade details but psychology, market context, and risk management factors .

2. **Real Business Value** - Professional traders pay $20-50/month for similar tools. This demonstrates understanding of market needs.

3. **Full-Stack Implementation** - Shows ability to build complete web applications from database to UI.

4. **Analytics Focus** - Not just CRUD, but meaningful data analysis that provides actionable insights .

5. **Clean UI/UX** - Professional design with Bootstrap, responsive on all devices.

## 🚀 How to Run This Project

```bash
# Clone repository
git clone [your-repo-url]

# Install dependencies
npm install

# Create MySQL database
mysql -u root -e "CREATE DATABASE forex_journal"

# Configure .env file
cp .env.example .env
# Edit .env with your database credentials

# Run migrations
node server.js

# Access application
open http://localhost:3000
```

## 📸 Screenshots

*[Include screenshots of: Dashboard, Trade Form, Analytics Page, Trade List]*

## 🔮 Future Enhancements

- Automated broker API integration (MT4/MT5)
- Mobile app with React Native
- AI-powered trade insights and pattern recognition
- Social features (share strategies with community)
- Backtesting capabilities

## 📞 Contact

**Pheello Koto**  
Email: [your-email]  
LinkedIn: [your-linkedin]  
GitHub: [your-github]