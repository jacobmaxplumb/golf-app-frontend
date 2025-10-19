# Golf Tracker App

A comprehensive React Native golf application built with Expo that allows users to track their golf games, manage courses, and view detailed statistics.

## Features

### 🔐 Authentication
- User registration and login
- Secure authentication with context management
- Persistent login sessions

### 🏌️ Golf Course Management
- Browse golf courses with detailed information
- Location-based course sorting (finds nearest courses)
- Search functionality to find courses by name or location
- Course details including par, yardage, handicap, and ratings

### 🎮 Game Tracking
- Interactive stroke counter for each hole
- Real-time score tracking
- Over/under par calculations
- Detailed scorecard view
- Game completion with automatic saving

### 📊 Statistics & History
- Complete game history with filtering
- Detailed statistics including:
  - Average score
  - Best/worst rounds
  - Over/under par performance
  - Performance breakdown (under par, at par, over par)
- Game deletion functionality

### 🎨 Modern UI/UX
- Beautiful gradient designs
- Intuitive navigation with tab bar
- Responsive layouts
- Smooth animations and transitions
- Professional golf-themed color scheme

## Tech Stack

- **React Native** with Expo
- **TypeScript** for type safety
- **Expo Router** for navigation
- **Linear Gradient** for beautiful UI
- **Expo Location** for GPS functionality
- **AsyncStorage** for data persistence
- **JSON Server** for mock backend

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Expo CLI
- iOS Simulator or Android Emulator (for testing)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd my-golf-app
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the JSON Server (Backend)**
   ```bash
   npm run server
   ```
   This will start the mock backend on `http://localhost:3001`

4. **Start the Expo development server**
   ```bash
   npm start
   ```

5. **Run on your preferred platform**
   - For iOS: Press `i` in the terminal or scan QR code with Expo Go app
   - For Android: Press `a` in the terminal or scan QR code with Expo Go app
   - For Web: Press `w` in the terminal

## Project Structure

```
my-golf-app/
├── app/                    # Expo Router pages
│   ├── (tabs)/            # Tab navigation screens
│   │   ├── index.tsx      # Course selection
│   │   ├── game.tsx       # Game interface
│   │   ├── history.tsx    # Game history
│   │   └── stats.tsx      # Statistics
│   ├── login.tsx          # Login screen
│   ├── register.tsx       # Registration screen
│   └── index.tsx          # Splash screen
├── contexts/               # React contexts
│   └── AuthContext.tsx    # Authentication context
├── components/            # Reusable components
├── constants/            # App constants
├── hooks/                # Custom hooks
├── db.json               # Mock database
└── package.json          # Dependencies
```

## API Endpoints

The app uses JSON Server with the following endpoints:

- `GET /users` - Get all users
- `POST /users` - Create new user
- `GET /golfCourses` - Get all golf courses
- `GET /golfCourses/:id` - Get specific course
- `GET /games?userId=:id` - Get user's games
- `POST /games` - Create new game
- `DELETE /games/:id` - Delete game

## Key Features Explained

### Course Selection
- Uses device location to find nearby courses
- Sorts courses by distance from user
- Search functionality for course names and locations
- Beautiful card-based UI with course details

### Game Interface
- Interactive stroke counter with +/- buttons
- Real-time score calculation
- Visual scorecard with color-coded scores
- Automatic game completion detection

### Statistics
- Comprehensive performance metrics
- Visual breakdown of over/under par performance
- Historical data analysis
- Progress tracking capabilities

## Customization

### Adding New Golf Courses
Edit `db.json` to add new courses with the following structure:
```json
{
  "id": 5,
  "name": "Course Name",
  "location": {
    "latitude": 40.7128,
    "longitude": -74.0060,
    "address": "Course Address"
  },
  "par": 72,
  "rating": 4.5,
  "price": 100,
  "holes": [...]
}
```

### Styling
The app uses a consistent color scheme:
- Primary: `#1e3c72` (Dark blue)
- Secondary: `#2a5298` (Light blue)
- Success: `#4CAF50` (Green)
- Warning: `#FF9800` (Orange)
- Error: `#F44336` (Red)

## Future Enhancements

- [ ] GPS tracking for shot distances
- [ ] Photo capture for each hole
- [ ] Social features (friend comparisons)
- [ ] Tournament mode
- [ ] Advanced statistics and charts
- [ ] Course reviews and ratings
- [ ] Weather integration
- [ ] Handicap calculation
- [ ] Push notifications for game reminders

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support or questions, please open an issue in the repository.