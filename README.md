# Torque Titan Spare Parts

## Project Overview

Torque Titan Spare Parts is an e-commerce platform designed to sell automobile spare parts online. The platform enables buyers to browse spare parts, place orders, make payments, track deliveries and give reviews while allowing administrators to manage inventory, orders, reviews, and business analytics.

The application also incorporates secure authentication, multilingual support, automated translations, real-time notifications and transactional email services to improve the overall shopping and management experience.

---

## Tech Stack

### Backend

- **Python (Django)** – Backend framework and REST API.
- **PostgreSQL** – Relational database.
- **Google OAuth** – Provides Continue with Google authentication.
- **Celery** – Handles asynchronous background tasks, including transactional email delivery and translation tasks.
- **Redis** – Message broker for Celery and supporting infrastructure for background processing.
- **Brevo SMTP** – Handles outgoing transactional emails, including account verification, password recovery, order notifications and new device login alerts.
- **Cloudflare R2** – Object storage for spare-part images uploaded by administrators.
- **Microsoft Azure Translator** – Cloud-based translation API integrated with Django and Celery to automatically translate spare-part descriptions and buyer reviews into multiple supported languages, with Redis caching to improve response times and minimize redundant API requests.
- **Django Channels / WebSockets** – Supports real-time notifications and updates, including order updates, review activity, and analytics data.
- **Stripe** – Credit and debit card payment processing.
- **PayPal** – PayPal payment processing.
- **Paystack** – Mobile Money payment processing through supported payment methods.

### Frontend

- **React + TypeScript** – Application user interface.
- **React Context API** – Application state management.
- **React Router** – Client-side navigation.
- **Fetch API** – HTTP requests to the backend.
- **Tailwind CSS** – Utility-first CSS framework for responsive styling.
- **React i18next** – Frontend internationalization and multilingual interface translations.
- **WebSocket API** – Receives real-time notifications and data updates from the backend.

### Testing

- **Vitest** – Frontend unit testing.
- **Pytest** – Backend testing.

---

## Features

### Authentication and Account Security

- Email and password authentication.
- OTP-based account verification.
- Secure password recovery and password-change workflows.
- OTP expiry, resend cooldowns, verification attempt limits, and temporary lockouts.
- Google OAuth authentication through Continue with Google.
- Device identification and login activity tracking.
- New-device login detection using registered device information.
- Security alerts when an account is accessed from a previously unrecognized device.
- Login records containing device and IP information for account activity auditing.
- Initial administrator password expiry and change enforcement.

### Buyer Capabilities

- Register and log in using email authentication.
- Continue with Google using Google OAuth.
- Verify accounts using OTP authentication.
- Change passwords, including forgotten-password recovery.
- Delete accounts.
- Browse and filter available spare parts by brand, price and color.
- Use the smart search bar to find spare parts by brand and automobile type.
- Add desired spare parts to the shopping cart.
- Checkout and pay using credit/debit cards, Paystack-supported Mobile Money methods, or PayPal.
- Receive a confirmatory email after successfully placing an order.
- Cancel eligible orders before shipment and receive a full refund,an email confirming the cancellation.
- View and track order history.
- Receive real-time order notifications and status updates.
- View personal review history.
- Give star ratings and write comments on spare parts.
- Like or dislike other buyers' reviews.
- View translated spare-part descriptions and buyer comments.
- Switch between translated and original review comments.
- Use the application in supported interface languages.

### Admin Capabilities

- Log in using administrator authentication,supports passwords and Google Oauth.
- Change passwords and recover forgotten passwords.
- Delete own administrator accounts.
- Allow super administrators to create and remove administrators.
- Allow super administrators to unlock admin accounts that have been locked as a result of not changing default emails within 24 hours.
- Add new spare parts to the inventory.
- Edit existing spare-part listings.
- Soft-delete spare-part listings.
- View incoming orders from buyers.
- Mark orders as shipped and subsequently delivered.
- View buyer ratings, reviews, and reactions.
- View review analytics, including brand rankings based on star ratings.
- View revenue analytics covering daily, weekly, monthly, and annual revenue.
- Receive real-time updates for order and review activity.
- View translated buyer comments and original comments.
- Manage spare-part information used by the multilingual translation system.

### Pagination, Smart Search and Criteria Filtering 

- Integration of Pagination that divides spareparts into numerous pages for easier navigation and faster loading.
- Smart search functionality for finding spare parts by brand and automobile type using the search bar.
- Filtering capabilities to help buyers locate relevant listings, specifically filtering by brand ,price , color.
 
### Internationalization and Translation

- Multilingual frontend interface using React i18next.
- Support for multiple interface languages.
- Backend content translation using Microsoft Translator
- Translation of spare-part descriptions.
- Translation of buyer review comments.
- Ability to view translated comments and switch back to the original text.
- Background translation processing using Celery where applicable.

### Real-Time Notifications and Updates

- WebSocket-based communication between the frontend and backend.
- Real-time order notifications and status updates.
- Real-time review activity notifications.
- Live updates for relevant analytics data.
- Reduced dependence on manual page refreshes when receiving supported updates.

### Transactional Emails

- Asynchronous email processing using Celery.
- Brevo SMTP for outgoing transactional emails.
- Account verification and OTP emails.
- Password recovery emails.
- Password-change and account-related emails.
- New-device login security alerts.
- Order confirmation emails.
- Order cancellation emails.

### Payment Integrations

- **Stripe** – Secure credit and debit card payments.
- **PayPal** – PayPal checkout and payment capture.
- **Paystack** – Mobile Money payments through supported payment methods.

Payment processing includes the relevant checkout, verification, cancellation, and webhook workflows supported by each integration.

---

## Database Schema

The backend uses Django ORM with PostgreSQL. The database consists of 11 models.

### 1. Users

Stores buyer, administrator, and super administrator accounts.

- UUID primary key.
- Unique email address.
- Authentication provider.
- User role.
- Account activation status.
- Email verification status.
- Hashed OTPs and expiry timestamps for account verification, password recovery, password changes, and account deletion.
- OTP resend counters and verification attempt counters.
- Temporary verification and resend lockout timestamps.
- Initial administrator password expiry tracking.
- Custom `UsersManager` for account creation.

### 2. Profile

Stores additional personal information associated with a user.

- One-to-one relationship with Users.
- First name.
- Last name.
- Unique phone number.
- Unique national ID.

### 3. LoginDevice

Tracks devices used by users to authenticate.

- User foreign key.
- Device identifier.
- Device information.
- First-seen timestamp.
- Last-seen timestamp.
- Unique constraint on the combination of user and device identifier.

### 4. LoginRecord

Maintains a history of user login activity.

- User foreign key.
- Optional LoginDevice foreign key.
- IP address.
- User agent.
- Login timestamp.

### 5. Address

Stores delivery address information associated with a user.

- One-to-one relationship with Users.
- Street address.
- City.
- Postal code.
- Country.
- Creation and update timestamps.

### 6. SpareParts

Stores spare-part listings available for purchase.

- UUID primary key.
- Spare-part information, including brand, category, vehicle type, and colour.
- Buying price.
- Marked price.
- Discount information.
- Image information.
- Description.
- Soft-delete status through `is_deleted`.
- Average rating.
- Total review count.

Includes methods for discount calculation and updating review statistics.

### 7. CartItems

Stores spare parts added to buyers' shopping carts.

- User foreign key.
- SpareParts foreign key.
- Quantity.
- Creation and update timestamps.
- Unique constraint on the combination of user and spare part.

### 8. Reviews

Stores buyer ratings and comments on spare parts.

- User foreign key.
- SpareParts foreign key.
- Optional comment.
- Comment language.
- Optional rating between 1 and 5.
- Creation timestamp.

A review must contain either a rating or a comment. Spare-part review statistics are updated when reviews are saved or deleted.

### 9. ReviewReactions

Stores buyers' reactions to reviews.

- User foreign key.
- Reviews foreign key.
- Reaction type representing a like or dislike.
- Unique constraint on the combination of user and review.

### 10. Orders

Stores orders submitted by buyers.

- UUID primary key.
- User foreign key.
- Address foreign key.
- Order status.
- Payment status (`paid`).
- Payment method.
- Payment reference.
- Total price.
- PayPal exchange rate and total where applicable.
- Shipping timestamp.
- Delivery timestamp.

Includes a method for calculating the total order price.

### 11. OrderItems

Connects spare parts to individual orders.

- Orders foreign key.
- Optional SpareParts foreign key.
- Quantity.
- Unit price.
- Subtotal.

Includes methods for calculating item subtotals and updating the associated order total.
 One-to-many | Orders |

### Model Relationships

| Model | Relationship | Related Model |
|---|---|---|
| Users | One-to-one | Profile |
| Users | One-to-one | Address |
| Users | One-to-many | LoginDevice |
| Users | One-to-many | LoginRecord |
| Users | One-to-many | CartItems |
| Users | One-to-many | Reviews |
| Users | One-to-many | ReviewReactions |
| Users | One-to-many | Orders |
| LoginDevice | One-to-many | LoginRecord |
| SpareParts | One-to-many | CartItems |
| SpareParts | One-to-many | Reviews |
| SpareParts | One-to-many | OrderItems |
| Reviews | One-to-many | ReviewReactions |
| Orders | One-to-many | OrderItems |
| Address | One-to-many | Orders |

### Many-to-Many Relationships (Through Models)

| Model | Relationship | Related Model | Through Model |
|---|---|---|---|
| Users | Many-to-many | SpareParts | CartItems |
| Users | Many-to-many | Reviews | ReviewReactions |
| Orders | Many-to-many | SpareParts | OrderItems |

**Through Model Descriptions:**

- **CartItems:** Connects users and spare parts, allowing users to add multiple spare parts to their carts.
- **ReviewReactions:** Connects users and reviews, allowing users to react to multiple reviews.
- **OrderItems:** Connects orders and spare parts, allowing each order to contain multiple spare parts.

These many-to-many relationships are implemented through intermediary models containing foreign keys rather than direct Django `ManyToManyField` declarations.

---

## API Testing (Postman)

The project includes a Postman collection and environment for testing the Torque Titan Spare Parts API.

### Postman Files

- [Torque Titan Spare Parts API Collection](./postman/torque_titan_postman_collection.json)
- [Torque Titan Local Environment](./postman/torque_titan_postman_environment.json)

### Getting Started with Postman

1. Open Postman.
2. Import `torque_titan_postman_collection.json`.
3. Import `torque_titan_postman_environment.json`.
4. Select **Torque Titan Local** as the active environment.
5. Start the Django backend.
6. Authenticate before testing protected endpoints.

### Environment Configuration

The supplied local environment uses:

```text
http://localhost:8000
```

Update the `base_url` environment variable if the backend runs at a different address.

The Postman collection organizes requests into functional groups, including authentication, buyer operations, administrator operations, checkout, and webhooks.

---

## Getting Started

### Prerequisites

- Python 3.12+
- Node.js and npm
- PostgreSQL
- Redis
- Git

Additional tools required for local integration testing include:

- Stripe CLI
- ngrok

---

## Backend Setup

1. Clone the repository:

```bash
git clone git@github.com:Visionnaire1000/Torque-Titan-Spare-Parts-001.git
cd Torque-Titan-Spare-Parts-001
```

2. Navigate to the backend directory:

```bash
cd backend
```

3. Create a virtual environment:

```bash
python -m venv venv
```

4. Activate the virtual environment.

On Linux/macOS:

```bash
source venv/bin/activate
```

On Windows:

```bash
venv\Scripts\activate
```

5. Install dependencies:

```bash
pip install -r requirements.txt
```

6. Configure the required environment variables.

These include the database connection, authentication credentials, email configuration, Cloudflare R2 credentials, payment provider credentials, and other integration settings required by the application.

7. Apply database migrations:

```bash
python manage.py migrate
```

8. Seed the development database:

```bash
python manage.py devSeed
```

9. Start Redis:

```bash
redis-server
```

10. Start the Django development server:

```bash
python manage.py runserver
```

11. Start the Celery worker in another terminal with the virtual environment activated:

```bash
celery -A utils.celery_worker.celery worker --loglevel=info
```

12. Start the Celery beat in another terminal with the virtual environment activated:

```bash
celery -A utils.celery_worker.celery beat --loglevel=info
```

---

## Payment Integration Testing

### Stripe

For local Stripe webhook testing, run the Stripe CLI:

```bash
stripe listen --forward-to localhost:8000/webhook/stripe/
```

Use the webhook signing secret supplied by the Stripe CLI in the appropriate backend environment variable.

### PayPal and Paystack

For payment integrations that require publicly accessible callback or webhook URLs, start ngrok:

```bash
ngrok http 8000
```

Configure the relevant provider callback and webhook URLs using the generated HTTPS address and the corresponding backend routes.

Use sandbox credentials and test configurations when testing payment integrations.

---

## Frontend Setup

1. Open another terminal.
2. Navigate to the project frontend directory:

```bash
cd Torque-Titan-Spare-Parts-001/frontend
```

If you are already in the project root, simply run:

```bash
cd frontend
```

3. Install dependencies:

```bash
npm install
```

4. Configure the required frontend environment variables.

5. Start the development server:

```bash
npm run dev
```

---

## User Workflows

### Buyer Workflow

1. Register or log in.
2. Verify the account where required.
3. Browse and search spare-part listings by vehicle type, brand, colour, and price.
4. Add spare parts to the shopping cart.
5. Checkout and complete payment.
6. Track orders and delivery progress.
7. Receive relevant order notifications.
8. Optionally submit ratings and comments on spare parts.
9. View reviews and their translations.

### Admin Workflow

1. Log in to the administrator account.
2. Add spare parts to inventory, edit listings, or soft-delete them when necessary.
3. View and manage incoming orders.
4. Update order statuses to shipped or delivered.
5. View buyer ratings, comments, and reactions.
6. Monitor review analytics and revenue analytics.
7. Receive relevant real-time updates.
8. Super administrators can create and remove administrator accounts.

---

## Deployment

The application is configured for deployment using Render.

Production deployment requires the appropriate configuration of:

- PostgreSQL database.
- Backend environment variables.
- Frontend environment variables.
- Redis and Celery worker services.
- Brevo SMTP credentials.
- Cloudflare R2 storage credentials.
- Google OAuth credentials.
- Stripe, PayPal, and Paystack credentials.
- WebSocket and application server configuration.

---

## License

This project is licensed under the MIT License.