
# 🐾 PawBerry Backend

### 🍓 Gentle care for every paw.

PawBerry Backend is the server-side component of PawBerry, a full-stack Android pet-care application designed to help pet owners organize their pets' information, manage care schedules, receive reminders, and maintain consistent pet care routines.

The backend provides REST API endpoints for user authentication, pet profile management, recurring reminders, reward points, and application feedback. It communicates with the Android frontend and stores application data in MongoDB.

**🎓 CISC 4900 — Computer Science Final Project**  
**🏫 Brooklyn College | Fall 2026**  
**✅ Project Status: Completed — Final Project Submission**

---

## 🌟 Project Objectives

- Provide reliable communication between the Android application and the database.
- Implement secure user authentication and authorization.
- Manage user-specific pet profiles and care reminders.
- Support flexible recurring reminder configurations.
- Implement a reward points system for completed pet care activities.
- Provide application feedback functionality.
- Maintain organized and reusable backend code.
- Improve application reliability through automated testing and continuous integration.

---

## 🛠️ Technologies Used

- **Node.js** — JavaScript runtime environment.
- **Express.js** — Backend framework for REST API development.
- **MongoDB** — Database for storing application information.
- **Mongoose** — MongoDB object modeling and schema management.
- **JWT (JSON Web Tokens)** — User authentication and protected API access.
- **bcrypt** — Password hashing.
- **Multer** — Pet profile image uploads.
- **DNS** — Email domain verification.
- **Node.js Test Runner** — Automated backend testing.
- **GitHub Actions** — Continuous integration and automated test execution.
- **Postman** — REST API testing and verification.
- **MongoDB Compass** — Database inspection and management.
- **Git & GitHub** — Version control and project management.

---

## ✨ Main Features

### 🔐 User Authentication

- User registration and login.
- Password hashing using bcrypt.
- JWT-based authentication.
- Protected API endpoints.
- Bearer token authorization.
- Email format validation.
- Email normalization.
- Email domain verification using DNS records.
- Duplicate email prevention.
- Handling of temporary DNS verification failures.
- Retrieval of authenticated user information.

The authentication system helps ensure that users can access their own application data through authenticated requests.

### 🐶 Pet Profile Management

- Add new pet profiles.
- View saved pets.
- Retrieve individual pet profiles.
- Update pet information.
- Delete pet profiles.
- Upload pet profile pictures.
- Associate pets with their owners.
- Support multiple pets under a single user account.

Pet profiles can contain information such as:

- Name
- Species
- Breed
- Gender
- Date of birth
- Weight
- Favorite toy
- Profile image

Pet information is stored in MongoDB and associated with the authenticated user's account.

### 📅 Reminder Management

The backend supports the creation and management of pet care reminders.

Supported reminder categories include:

- Vaccination
- Deworming
- Flea & Tick
- Medication
- Vet Appointment
- Feeding
- Grooming
- Other

Reminder management functionality includes:

- Create new reminders.
- Retrieve existing reminders.
- Retrieve reminders associated with specific pets.
- Update reminder information.
- Delete reminders.
- Store reminder dates and times.
- Support one-time and recurring reminders.
- Mark reminders as completed.
- Award reward points for eligible completed reminders.

Reminders help pet owners organize important care responsibilities and maintain consistent routines.

### 🔄 Recurring Reminder System

The backend supports structured recurrence configurations for flexible pet care scheduling.

Supported recurrence configurations include:

- One-time reminders.
- Daily recurrence.
- Weekly recurrence.
- Monthly recurrence.
- Custom recurrence intervals.
- Selected weekdays.
- Monthly date selection.
- Recurrence end conditions.

The backend is responsible for:

- Validating recurrence information.
- Normalizing recurrence configurations.
- Storing recurrence settings in MongoDB.
- Maintaining compatibility with legacy repeat values.
- Returning recurrence information to the Android frontend.

The Android application uses the stored recurrence information to calculate upcoming reminder occurrences and schedule notifications.

### 🔔 Notification System Integration

PawBerry includes a working Android notification system.

Although notification scheduling and delivery are handled by the Android frontend, the backend provides the reminder information required for scheduling.

This includes:

- Reminder titles and descriptions.
- Associated pet information.
- Scheduled dates and times.
- Recurrence configurations.
- Reminder completion status.

The Android application uses AlarmManager and recurrence calculation logic to schedule and display notifications.

This separation allows the backend to focus on data management while the Android application handles device-specific notification functionality.

### 🏆 Reward Points System

The backend implements a reward points system designed to encourage consistent pet care.

Reward functionality includes:

- Awarding 10 reward points for completing an eligible reminder.
- Maintaining individual user reward balances.
- Storing reward activity history.
- Recording reward actions and associated dates.
- Retrieving accumulated reward points.
- Tracking whether reward points have already been awarded for a reminder.
- Supporting reward-related API requests.

Reward processing is handled through a dedicated backend reward service.

Reward balances and activity history are stored in MongoDB and associated with individual user accounts.

### 📝 Application Feedback — Report a Problem

The backend supports the Report a Problem functionality available on the Android application's Home screen.

This functionality allows users to:

- Submit application-related feedback.
- Report unexpected application behavior.
- Describe encountered problems.

The backend processes feedback requests submitted through the Android application.

This feature supports application maintenance, usability improvements, and future development.

### 🏠 Additional Functionality

- Dashboard-related information.
- Authenticated user information.
- User-specific data retrieval.
- Image upload handling.
- API request validation.
- Error handling and response formatting.

---

## 🏗️ System Architecture

PawBerry uses a full-stack client-server architecture.

📱 **Android Application (Kotlin + Jetpack Compose)**  
⬇️ REST API Communication / Retrofit  
⚙️ **Backend Server (Node.js + Express.js)**  
⬇️ Database Operations / Mongoose  
🗄️ **MongoDB Database**

### Android Frontend Responsibilities

- Display application screens.
- Collect user input.
- Manage application navigation.
- Communicate with backend API endpoints.
- Handle authenticated user sessions.
- Calculate notification trigger times.
- Schedule and display Android notifications.
- Display pet profiles, reminders, and rewards.
- Provide Privacy Policy and Sign Out functionality.

### Backend Responsibilities

- Process authentication requests.
- Validate incoming data.
- Manage user accounts.
- Manage pet profiles.
- Manage reminders and recurrence configurations.
- Process reminder completion.
- Manage reward balances and activity history.
- Process application feedback.
- Handle image uploads.
- Perform database operations.
- Protect authenticated API endpoints.

### Database Responsibilities

- Store user accounts.
- Store pet profiles.
- Store reminder information.
- Store recurrence configurations.
- Store reward balances.
- Store reward activity history.
- Maintain relationships between users, pets, reminders, and rewards.

---

## 📁 Backend Code Organization

The backend follows a modular structure that separates different application responsibilities.

### Models

Define MongoDB schemas and application data structures.

Main models include:

- User
- Pet
- Reminder
- Reward

### Controllers

Handle incoming API requests and application logic.

Controller responsibilities include:

- User authentication.
- Pet management.
- Reminder management.
- Reminder completion.
- Reward management.
- Application feedback.

### Routes

Define REST API endpoints and connect incoming requests to the appropriate controllers.

### Middleware

Handles authentication and protected API access.

JWT authentication middleware verifies authentication tokens before allowing access to protected resources.

### Utility Functions and Services

Provide reusable functionality, including:

- Email validation.
- Email domain verification.
- Recurrence normalization.
- Legacy repeat value conversion.
- Reward point management.
- Response formatting.
- Error handling.
- MongoDB ObjectId validation.

### Tests

Contain automated tests for email validation, DNS verification, and registration-related functionality.

This modular organization improves code readability, maintainability, and future extensibility.

---

## 🗄️ Database Models

### User Model

Stores user account information.

Main fields include:

- First name
- Last name
- Username
- Email
- Phone number
- Date of birth
- Hashed password

### Pet Model

Stores information about pets associated with individual users.

Main fields include:

- Owner reference
- Name
- Species
- Breed
- Date of birth
- Gender
- Weight
- Favorite toy
- Profile image

### Reminder Model

Stores scheduled pet care activities.

Main fields include:

- Owner reference
- Pet reference
- Title
- Reminder type
- Description
- Date
- Time
- Legacy repeat value
- Recurrence configuration
- Completion status
- Reward points awarded status

### Reward Model

Stores reward information associated with individual users.

Main fields include:

- Owner reference
- Total reward points
- Reward activity history
- Reward action descriptions
- Points awarded
- Activity dates

Mongoose schemas and references are used to organize application data and maintain relationships between database records.

---

## 🚀 Installation and Setup

### Requirements

Before running the backend, install:

- Node.js
- npm
- MongoDB
- Git

### Step 1: Clone the Repository

```bash
git clone https://github.com/nBerianidze/PawBerry_backend.git
cd PawBerry_backend
```

### Step 2: Install Dependencies

```bash
npm install
```

### Step 3: Configure Environment Variables

Create a `.env` file in the backend project's root directory.

Add the following configuration:

```env
PORT=3000
MONGO_URI=mongodb://127.0.0.1:27017/pawberry
JWT_SECRET=your_secure_secret_key
```

Replace the example JWT secret with a strong, private value.

Make sure MongoDB is running before starting the backend.

Never commit the `.env` file or sensitive credentials to GitHub.

### Step 4: Start the Server

For development:

```bash
npm run dev
```

Alternatively:

```bash
npm start
```

The backend runs at:

```text
http://localhost:3000/
```

For Android Emulator connections, use:

```text
http://10.0.2.2:3000/
```

The Android Emulator uses this address to access the backend running on the host computer.

When using a physical Android device, configure the frontend to use an accessible backend server or local network address.

---

## 🔗 REST API Endpoints

### Authentication & User Information

| Method | Endpoint | Description |
| ------ | -------- | ----------- |
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Authenticate an existing user |
| GET | `/api/users/me` | Retrieve authenticated user information |

### Pet Management

| Method | Endpoint | Description |
| ------ | -------- | ----------- |
| GET | `/api/pets` | Retrieve pets |
| POST | `/api/pets` | Create a pet |
| GET | `/api/pets/:id` | Retrieve a specific pet |
| PUT | `/api/pets/:id` | Update pet information |
| DELETE | `/api/pets/:id` | Delete a pet |

### Reminder Management

| Method | Endpoint | Description |
| ------ | -------- | ----------- |
| GET | `/api/reminders` | Retrieve reminders |
| POST | `/api/reminders` | Create a reminder |
| GET | `/api/reminders/:id` | Retrieve a specific reminder |
| PUT | `/api/reminders/:id` | Update a reminder |
| DELETE | `/api/reminders/:id` | Delete a reminder |
| PATCH | `/api/reminders/:id/complete` | Complete a reminder |
| GET | `/api/pets/:petId/reminders` | Retrieve reminders associated with a pet |

### Additional API Functionality

The backend also provides API functionality for:

- Reward balance retrieval.
- Reward point management.
- Reward activity history.
- Application feedback.
- Dashboard information.
- Pet profile image uploads.

### Authentication Requirements

Protected endpoints require a valid JWT authentication token.

The token is included in the HTTP request header:

```text
Authorization: Bearer <JWT_TOKEN>
```

The backend verifies the token before processing protected requests.

---

## 🔒 Security & Data Protection

The backend implements several security mechanisms to protect user accounts and application information.

- Password hashing using bcrypt.
- JWT-based authentication.
- Bearer token authorization.
- JWT expiration handling.
- Protected API endpoints.
- Email format validation.
- Email domain verification.
- Duplicate account prevention.
- Server-side input validation.
- User-specific access to protected resources.
- MongoDB ObjectId validation.
- Environment variables for sensitive configuration.
- API error handling.

Sensitive information such as database credentials, JWT secrets, authentication tokens, and passwords should never be committed to GitHub.

---

## 🧪 Testing & Quality Assurance

PawBerry Backend includes automated tests to verify important functionality and handle invalid inputs and unexpected conditions.

The tests use Node.js's built-in test runner.

Testing was conducted throughout the development process to improve reliability and identify potential issues.

### Running Tests

Open the backend directory and execute:

```bash
npm test
```

### Automated Test Coverage

The backend automated tests verify the following areas.

#### 1. Email Format Validation

- Correct email formatting.
- Invalid and incomplete email addresses.
- Email normalization.
- Internationalized domain handling.

#### 2. Email Domain Verification

- MX record verification.
- A and AAAA record fallback.
- Nonexistent domains.
- Domains without valid mail or address records.

#### 3. Temporary DNS Failures

- DNS timeouts.
- Temporary resolver failures.
- Connection failures.
- Appropriate handling of unavailable DNS services.

#### 4. Registration Validation

- Successful registration with valid information.
- Rejection of malformed email addresses.
- Rejection of nonexistent domains.
- Duplicate email prevention.
- Duplicate registration handling.
- Temporary DNS failure handling.

---

## ✅ Automated Test Results

**Recorded test execution date: November 22, 2026**

| Test Suite | Tests Passed |
| ---------- | ------------ |
| Email Format | 4 |
| MX and Address Records | 6 |
| Temporary DNS Failures | 6 |
| Registration Email Checks | 8 |
| **Total** | **24** |

### Recorded Results

- **Tests:** 24
- **Passed:** 24
- **Failed:** 0
- **Skipped:** 0
- **Test Suites:** 4

**All 24 automated backend tests passed successfully.**

These automated tests specifically cover email validation, DNS verification, and registration-related functionality.

Additional backend features were evaluated through manual functionality testing and frontend-backend integration testing.

---

## 🔍 API & Integration Testing

Postman and the Android application were used to evaluate communication between the frontend, backend, and MongoDB database.

Functionality verification included:

- User registration.
- User login.
- Authenticated API requests.
- Pet profile creation.
- Pet profile retrieval.
- Pet profile updates and deletion.
- Pet profile image handling.
- Reminder creation and retrieval.
- Reminder editing and deletion.
- Recurring reminder configurations.
- Reminder completion.
- Reward point accumulation.
- Reward history retrieval.
- Application feedback submission.
- Frontend-backend communication.
- MongoDB database operations.

MongoDB Compass was used to inspect stored application data and verify database operations during development.

---

## ⚙️ Continuous Integration with GitHub Actions

PawBerry Backend uses GitHub Actions to automatically execute backend tests whenever changes are pushed to the main branch or a pull request targets that branch.

The automated workflow:

1. Checks out the repository.
2. Sets up Node.js 22.
3. Installs project dependencies.
4. Executes the backend test suite.
5. Reports whether the tests pass or fail.

The workflow is stored in:

```text
.github/workflows/backend-tests.yml
```

### Recorded GitHub Actions Results

The backend testing workflow has been successfully executed on GitHub Actions.

**Status: Success**

- 1 job completed successfully.
- 24 automated tests passed.
- 0 tests failed.

Continuous integration helps detect regressions, maintain code quality, and provide repeatable testing evidence throughout development.

---

## 💡 Challenges & Solutions

### Email Validation

Validating email addresses required more than checking their formatting.

**Solution:** Implemented email normalization, format validation, DNS record verification, duplicate-email prevention, and handling of temporary DNS failures.

### Authentication & Authorization

Protecting user-specific application data required a reliable authentication mechanism.

**Solution:** Implemented JWT authentication, bcrypt password hashing, and authentication middleware for protected API endpoints.

### Recurring Reminder Management

Different pet care activities require flexible recurrence configurations.

**Solution:** Implemented structured recurrence data, validation, normalization, and compatibility with legacy repeat values.

### Reward Points Management

Reward points needed to be associated with completed pet care activities and individual user accounts.

**Solution:** Implemented a dedicated reward service, reward balances, activity history, and tracking of whether points have already been awarded for a reminder.

### Frontend-Backend Integration

Maintaining consistent communication between the Android application and backend required organized API responses and authentication handling.

**Solution:** Implemented REST API endpoints, JWT authorization, input validation, and reusable response formatting.

### Testing & Reliability

Backend functionality needed to be evaluated against valid inputs, invalid inputs, and unexpected service failures.

**Solution:** Implemented automated backend tests and integrated GitHub Actions for repeatable test execution.

---

## 📱 Android Frontend

PawBerry Backend communicates with the Android application developed using Kotlin and Jetpack Compose.

The frontend provides the user interface, while the backend handles API requests, authentication, application data, and database operations.

The Android application also manages:

- Pet profile interfaces.
- Reminder management interfaces.
- Local notification scheduling.
- Recurrence calculations.
- Reward points display.
- Application feedback forms.
- Privacy Policy accessibility.
- Sign Out functionality.

### Android Repository

[PawBerry — Android Frontend](https://github.com/nBerianidze/PawBerry)

---

## 📈 Development Timeline

| Weeks | Development Focus |
| ----- | ----------------- |
| 1–3 | Project planning and initial system design |
| 4–5 | Backend setup, authentication, and MongoDB integration |
| 6–7 | Pet management, image uploads, and email validation |
| 8–9 | Reminder management and recurrence functionality |
| 10–12 | Notification integration, automated testing, and continuous integration |
| 13–14 | Reward system, additional features, and functionality verification |
| 15 | Final documentation, presentation, and application demonstration |

---

## ✅ Final Project Achievements

- [x] Node.js and Express.js backend implemented.
- [x] MongoDB database integration completed.
- [x] Mongoose database models implemented.
- [x] User registration and login implemented.
- [x] Password hashing implemented.
- [x] JWT authentication implemented.
- [x] Protected API endpoints implemented.
- [x] Email format validation implemented.
- [x] DNS-based email domain verification implemented.
- [x] Duplicate-email prevention implemented.
- [x] Pet profile management completed.
- [x] Pet profile image uploads implemented.
- [x] Reminder management implemented.
- [x] Recurring reminder configurations implemented.
- [x] Reminder completion functionality implemented.
- [x] Reward points system implemented.
- [x] Reward activity history implemented.
- [x] Application feedback functionality implemented.
- [x] Android frontend integration completed.
- [x] Automated backend testing implemented.
- [x] All 24 recorded automated backend tests passed.
- [x] GitHub Actions continuous integration implemented.
- [x] Final application demonstration recorded.

---

## 🎯 Future Improvements

Although the core backend functionality has been completed, the system could be expanded in the future.

Potential improvements include:

- Additional automated API integration tests.
- Expanded test coverage for pet management.
- Expanded test coverage for reminder management.
- Automated reward system testing.
- Cloud-based backend deployment.
- Cloud-based push notification integration.
- Password recovery and email verification.
- Advanced authentication and session management.
- Shared pet profiles for multiple caregivers.
- Veterinary and medical record management.
- Advanced pet care analytics.
- API rate limiting and additional security measures.
- Structured application logging and monitoring.
- Database performance optimization.
- Expanded API documentation using Swagger or OpenAPI.

These features represent potential future development and are not part of the current implemented project scope.

---

## 📚 Project Documentation

The PawBerry development process is documented through:

- 📁 GitHub frontend repository.
- 📁 GitHub backend repository.
- 📋 GitHub Project Board.
- ⏱️ Weekly development time logs.
- 💬 Supervisor meetings and feedback.
- 🤝 Peer evaluations.
- 🧪 Automated and manual testing.
- ⚙️ GitHub Actions workflow results.
- 📊 Final project presentation slides.
- 🎥 Recorded application demonstration.
- 📝 Frontend and backend README documentation.

---

## 👩‍💻 Developer

**Nino Berianidze**

🎓 Computer Science — Brooklyn College  
📚 CISC 4900 — Computer Science Final Project  
📅 Fall 2026

PawBerry Backend was designed and developed as part of a senior Computer Science project, demonstrating backend development, REST API design, database management, authentication, application logic, automated testing, continuous integration, and full-stack mobile application development.

---

## 🐾 Project Status

**✅ Completed — Final Project Submission**

PawBerry Backend has reached its final academic development milestone.

The core backend functionality has been implemented, including user authentication, pet profile management, recurring reminders, reward points, application feedback, database integration, and protected API access.

The backend has successfully passed 24 recorded automated tests and includes a working GitHub Actions continuous integration workflow.

Together with the Android frontend, PawBerry demonstrates the complete development lifecycle of a full-stack mobile application, from project planning and system design to implementation, testing, evaluation, and final documentation.

---

### 🍓 PawBerry — Gentle care for every paw.

**❤️ Made with care for pets and the people who love them! 🐶🐱**
