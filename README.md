

\# ShopSphere – E-Commerce Web Application



ShopSphere is a full-stack e-commerce web application developed using Java, Spring Boot, MySQL, HTML, CSS, and JavaScript.



The application provides a shopping experience for customers and a management dashboard for administrators.



\## Features



\### Customer Features

\- User registration and login

\- Secure authentication using JWT

\- Browse and view products

\- Add and remove products from cart

\- Wishlist functionality

\- Checkout with simulated payment

\- View order history

\- Manage delivery addresses



\### Admin Features

\- Admin authentication and role-based access

\- Admin dashboard with store statistics

\- Add, update, and delete products

\- Manage product stock

\- View customer orders

\- Update order status

\- View customer information



\## Technologies Used



\### Frontend

\- HTML5

\- CSS3

\- JavaScript



\### Backend

\- Java 21

\- Spring Boot

\- Spring Security

\- Spring Data JPA

\- JWT Authentication

\- Maven



\### Database

\- MySQL



\### Tools

\- Visual Studio Code

\- MySQL Workbench

\- Postman

\- Git and GitHub



\## Project Structure



```text

ShopSphere/

├── backend/

│   └── src/

├── fontend/

│   ├── css/

│   ├── js/

│   ├── index.html

│   ├── login.html

│   ├── register.html

│   ├── cart.html

│   ├── checkout.html

│   ├── orders.html

│   ├── wishlist.html

│   ├── product.html

│   └── admin.html

├── .gitignore

└── README.md

```



\## Database Setup



1\. Install and open MySQL.

2\. Create the database:



```sql

CREATE DATABASE shopsphere\_db;

```



3\. Configure your local database credentials in the backend's `application.properties` file.



\## Running the Application



\### Backend



Open a terminal inside the `backend` folder.



Run:



```powershell

.\\mvnw.cmd spring-boot:run

```



The backend runs at:



```text

http://localhost:8080

```



\### Frontend



1\. Open the `fontend` folder in Visual Studio Code.

2\. Open `index.html`.

3\. Run the application using the Live Server extension.



\## API Endpoints



| Method | Endpoint | Description |

|---|---|---|

| POST | `/api/auth/register` | Register a customer |

| POST | `/api/auth/login` | User login |

| GET | `/api/products` | View products |

| GET | `/api/cart` | View cart |

| POST | `/api/cart` | Add item to cart |

| POST | `/api/orders` | Place an order |

| GET | `/api/orders` | View customer orders |

| GET | `/api/admin/orders` | View all orders (Admin) |



\## Security



\- JWT-based authentication

\- Password encryption

\- Role-based authorization for customers and administrators

\- Protected admin operations



\## Payment Information



The checkout process currently uses simulated payment functionality. No real payment gateway is connected.



\## Future Enhancements



\- Integration with a real payment gateway

\- Product reviews and ratings

\- Advanced product search and filtering

\- Order tracking

\- Deployment to a cloud platform



\## Author



\*\*Satya Jothi V\*\*



B.Tech Information Technology Student



GitHub: \[Satya-Jothi-V422008](https://github.com/Satya-Jothi-V422008)



