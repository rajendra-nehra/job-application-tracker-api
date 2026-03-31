Backend Application Tracker

I built a backend using Express and PostgreSQL, added Redis for caching to reduce database load, and used RabbitMQ to handle background tasks asynchronously so the API remains fast. The system is structured using routes, controllers, and middleware for clean separation.


Structure:

app.js  
- Entry point of the application  
- Initializes Express and registers routes (/auth, /applications)  

routes/  
- authRoutes.js → signup & login endpoints  
- applicationRoutes.js → CRUD routes with auth middleware  

middleware/  
- authMiddleware.js → verifies JWT, extracts userId, attaches to request  

controllers/  
- authController.js → handles authentication, password hashing, token generation  
- applicationController.js → handles CRUD, Redis caching, cache invalidation, and publishes events to RabbitMQ  

db/db.js  
- Manages PostgreSQL connection  

redis/redisClient.js  
- Handles Redis connection for caching  

rabbitmq/rabbitmq.js  
- Creates and reuses RabbitMQ connection and queue  

worker.js  
- Consumes queue messages and processes background tasks asynchronously  

Flow (Create Application):

Client → API → Auth Middleware → Controller → DB insert → Cache invalidation → Message sent to queue → Response returned → Worker processes task asynchronously  

Key Concepts:

- JWT-based authentication and authorization  
- Multi-user data isolation  
- Redis caching with proper invalidation  
- Async processing using RabbitMQ  
- Clean separation of concerns 

