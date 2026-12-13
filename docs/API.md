# REST API Stage 2
Base: `http://localhost:3000/api`. Next Route Handler, Node runtime. JSON; cookie session issued by login. Writes use JSON; same-origin check. Server enforces permissions. All routes return no-store.

| Method | Path | Role | Result |
|---|---|---|---|
| GET | /health | any | DB + Redis, 200/503 |
| POST | /auth/register | any | new BUYER, 201 |
| POST | /auth/login | any | login, 200, HttpOnly cookie |
| GET | /auth/me | any | current safe user or null |
| POST | /auth/logout | any | delete session |
| GET | /categories | any | categories |
| GET | /products?search=&category=&sort=price&limit=8&offset=0 | any | public active products |
| GET | /products/:id | any | one active product |
| GET | /products?all=1 | content/warehouse | all incl. hidden |
| POST | /products | content | product + specs, 201 |
| PUT | /products/:id | content | update product and specs |
| PATCH | /products/:id/active | content | {"active":false} |
| DELETE | /products/:id | content | soft delete, 204 |
| PATCH | /products/:id/stock | warehouse | {"delta":5} |
| POST | /orders | buyer | create reservation, 201 |
| GET | /orders?status=PAID | buyer/warehouse | own/all orders |
| POST | /orders/:id/pay | buyer owner | simulated payment |
| POST | /orders/:id/cancel | buyer owner | cancel unpaid reservation |
| POST | /orders/:id/ship | warehouse | PAID → SHIPPED |
| POST | /orders/:id/deliver | warehouse | SHIPPED → DELIVERED and warranties |
| GET | /warranties | buyer/warehouse | own/all warranties |
| GET | /warranties/:serial | buyer/warehouse | lookup own/all |

Example reservation: `{"address":"Астана, demo","phone":"","items":[{"product_id":1,"quantity":1}]}`.
Example delivery (replace item ID, serial unique): `{"serials":{"123":["SN-2026-001"]}}`.
Example product: `{"name":"Sarvar Book X","category_id":2,"price":349900,"image":"/assets/images/laptop-silver.svg","color":"Silver","description":"Оқу үлгісі","warranty_months":12,"specifications":[{"key":"ram","value":"16 GB"},{"key":"processor","value":"Intel Core i5"}]}`. Use category ID returned by /categories.

Status codes: 200/201/204 successful, 400 validation, 401 no session, 403 forbidden, 404 missing/foreign object, 409 conflict or invalid state, 415 wrong content type, 503 unavailable Redis/DB health, 500 internal error.
