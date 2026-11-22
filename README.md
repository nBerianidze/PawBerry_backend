# 🐾 PawBerry Backend

PawBerry Backend is the server-side component of **PawBerry**, an Android pet-care application designed to help pet owners organize their pets' information, manage care schedules, and keep track of important reminders.

The backend provides REST API endpoints for user authentication, pet management, reminders, and other application features. It communicates with the Android frontend and stores information in MongoDB.

## 🛠️ Technologies Used

- **Node.js** – JavaScript runtime environment
- **Express.js** – Backend framework for REST API development
- **MongoDB** – Database for storing user, pet, and reminder information
- **Mongoose** – MongoDB object modeling
- **JWT (JSON Web Tokens)** – User authentication and protected API access
- **bcrypt** – Secure password hashing
- **Multer** – Pet profile image uploads
- **Node.js Test Runner** – Automated backend testing
- **GitHub Actions** – Continuous integration and automated test execution

## ✨ Main Features

### 🔐 User Authentication

- User registration and login
- Secure password hashing using bcrypt
- JWT-based authentication
- Protected API endpoints
- Email format validation
- Email domain verification using DNS records
- Duplicate email prevention
- Handling of temporary DNS verification failures

### 🐶 Pet Management

- Add new pet profiles
- View saved pets
- Update pet information
- Delete pet profiles
- Upload pet profile pictures
- Associate pets with their owners

### 📅 Reminder Management

- Create pet-care reminders
- View upcoming reminders
- Update existing reminders
- Delete reminders
- Mark reminders as completed
- Associate reminders with specific pets
- Support recurring reminder calculations

Reminders can help owners organize vaccinations, medications, grooming, and other pet-care responsibilities.

Notification scheduling and display are handled by the Android application.

### 🏆 Additional Features

- Dashboard data endpoints
- Rewards-related endpoints
- User-specific information
- Error handling for API requests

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
```

```bash
cd PawBerry_backend
```

### Step 2: Install Dependencies

```bash
npm install
```

### Step 3: Configure Environment Variables

Create a `.env` file in the backend project's root directory.

Add the following:

```env
PORT=3000
MONGO_URI=mongodb://127.0.0.1:27017/pawberry
JWT_SECRET=your_secure_secret_key
```

Replace the JWT secret with a strong, private value.

Make sure MongoDB is running before starting the backend.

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

`http://localhost:3000/`

For Android Emulator connections, use:

`http://10.0.2.2:3000/`

The Android emulator uses this address to access the backend running on the host computer.

## 🔗 REST API Endpoints

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Authenticate an existing user |
| GET | `/api/users/me` | Retrieve authenticated user information |

### Pets

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/pets` | Retrieve pets |
| POST | `/api/pets` | Create a pet |
| GET | `/api/pets/:id` | Retrieve a specific pet |
| PUT | `/api/pets/:id` | Update pet information |
| DELETE | `/api/pets/:id` | Delete a pet |

### Reminders

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/reminders` | Retrieve reminders |
| POST | `/api/reminders` | Create a reminder |
| GET | `/api/reminders/:id` | Retrieve a reminder |
| PUT | `/api/reminders/:id` | Update a reminder |
| DELETE | `/api/reminders/:id` | Delete a reminder |
| PATCH | `/api/reminders/:id/complete` | Complete a reminder |
| GET | `/api/pets/:petId/reminders` | Retrieve reminders for a pet |

### Additional Endpoints

The backend also provides endpoints for dashboard information, rewards, and image uploads.

Protected endpoints require a valid JWT authentication token.

## 🧪 Testing and Quality Assurance

PawBerry Backend includes automated tests to verify important functionality and handle invalid inputs and unexpected conditions.

The tests use Node.js's built-in test runner.

### Running Tests

Open the backend directory and execute:

```bash
npm test
```

### Automated Test Coverage

The current backend tests verify:

**1. Email Format Validation**
- Correct email formatting
- Invalid and incomplete email addresses
- Email normalization
- Internationalized domain handling

**2. Email Domain Verification**
- MX record verification
- A and AAAA record fallback
- Nonexistent domains
- Domains without valid mail or address records

**3. Temporary DNS Failures**
- DNS timeouts
- Temporary resolver failures
- Connection failures
- Appropriate handling of unavailable DNS services

**4. Registration Validation**
- Successful registration with valid information
- Rejection of malformed email addresses
- Rejection of nonexistent domains
- Duplicate email prevention
- Duplicate registration handling
- Temporary DNS failure handling

### ✅ Automated Test Results

**Test execution date:** November 22, 2026

| Test Suite | Tests Passed |
|---|---|
| Email Format | 4 |
| MX and Address Records | 6 |
| Temporary DNS Failures | 6 |
| Registration Email Checks | 8 |
| **Total** | **24** |

**Final Results:**

- Tests: 24
- Passed: 24
- Failed: 0
- Skipped: 0
- Test Suites: 4

All 24 automated backend tests passed successfully.

These tests specifically cover email validation and registration-related functionality. Additional API integration tests may be added for other backend features.

## ⚙️ Continuous Integration with GitHub Actions

PawBerry Backend uses **GitHub Actions** to automatically execute backend tests whenever changes are pushed to the main branch or a pull request targets that branch.

The automated workflow:

1. Checks out the repository.
2. Sets up Node.js 22.
3. Installs project dependencies.
4. Executes the backend test suite.
5. Reports whether the tests pass or fail.

The workflow is stored in:

`.github/workflows/backend-tests.yml`

### GitHub Actions Results

The backend testing workflow has been successfully executed on GitHub Actions.

**Status: Success**

- 1 job completed successfully
- 24 automated tests passed
- 0 tests failed

This helps detect regressions and provides repeatable testing evidence during development.

## 🔒 Security

The backend includes several security measures:

- Password hashing using bcrypt
- JWT authentication for protected endpoints
- Input validation during registration
- Duplicate account prevention
- Environment variables for sensitive configuration
- User authentication before accessing protected resources

Sensitive information such as database credentials and JWT secrets should never be committed to GitHub.

## 📱 Android Frontend

PawBerry Backend communicates with the Android application developed using **Kotlin and Jetpack Compose**.

The frontend provides the user interface, while the backend handles API requests, authentication, and database operations.

The Android application also manages local reminder scheduling and notifications.

**Android Repository:**

https://github.com/nBerianidze/PawBerry

## 📌 Project Status

PawBerry is an ongoing Computer Science capstone project.

The backend currently includes user authentication, pet management, reminder management, database integration, and automated testing.

The project has successfully passed 24 backend automated tests and includes a working GitHub Actions continuous integration workflow.

Further development focuses on additional testing, documentation, and application improvements.

---

**🐾 PawBerry — Making pet care easier, one reminder at a time.**
