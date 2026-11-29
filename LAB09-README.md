# TicketHub Lab 09 package

This package is based on the uploaded Lab 08 `ticket_reservation` project and includes the Lab 09 additions listed in the lab sheet.

## Run
1. Start MongoDB locally on port 27017.
2. Open this folder in VS Code.
3. Run `mvnw.cmd spring-boot:run` (Windows) or `./mvnw spring-boot:run` (macOS/Linux).
4. Open http://localhost:8080.

## Demo users
- Admin: `admin` / `Admin12345`
- Organizer: `organizer` / `Organizer12345`
- Customer: `customer` / `Customer12345`

## Lab 09 changes
- Responsive static UI under `src/main/resources/static`
- Public UI assets and CORS configuration
- Network binding and forwarded-header configuration
- User update/delete endpoints with self-delete and confirmed-reservation safeguards
- Reservation seat update endpoint with seat availability adjustment
- Organizer reservation list limited to their own events
- JWT decode/tamper UI test

## Notes
- Existing Lab 08 JWT property names (`jwt.secret`, `jwt.expiration`) are retained because `JwtService` uses them.
- Existing MongoDB URI property is retained as `spring.mongodb.uri`, with `MONGODB_URI` override.
- The event API requires a non-empty `description` in `EventRequest`; the bundled UI sends a default description because the existing Event model has no description field.
- Set `JWT_SECRET` to a strong secret before public deployment. Do not use the lab default in production.
