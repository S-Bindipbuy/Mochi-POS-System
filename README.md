# Mochi POS

Mochi POS is a flexible point-of-sale app for restaurants, cafés, and small markets. It brings product management, checkout, stock tracking, invoices, and staff tools into one workspace.

## Features

- Separate admin and cashier workspaces
- Product and category management, with product images
- Stock management, low-stock alerts, and sold-out controls
- Live stock updates sent to open POS screens with Server-Sent Events
- Server-side cart reservations: selected quantities are held for up to 10 minutes so cashiers do not sell the same limited stock
- Checkout confirmation with configurable tax and printable receipts
- Customer order history and admin invoice history
- Team accounts, appearance settings, and audit log

## Screenshots

The screenshots are stored in [`docs/screenshots`](docs/screenshots).

| Dashboard | Stock management |
| --- | --- |
| ![Mochi POS dashboard](docs/screenshots/dashboard.png) | ![Stock management page](docs/screenshots/stock-management.png) |

| Stock availability | Checkout |
| --- | --- |
| ![Stock availability controls](docs/screenshots/stock-availability.png) | ![Checkout screen](docs/screenshots/checkout.png) |

| Receipt | Invoice history |
| --- | --- |
| ![Printed receipt](docs/screenshots/receipt.png) | ![Invoice history page](docs/screenshots/invoice-history.png) |

| Sign in | Theme preferences |
| --- | --- |
| ![Desktop sign-in page](docs/screenshots/sign-in-desktop.png) | ![Theme preferences page](docs/screenshots/theme-preferences.png) |

| Cupcake theme | Caramel latte theme |
| --- | --- |
| ![Cupcake theme](docs/screenshots/cupcake-theme.png) | ![Caramel latte theme](docs/screenshots/caramel-latte-theme.png) |

| Mobile app |
| --- |
| <img src="docs/screenshots/mobile-app.png" alt="Mochi POS on mobile" width="240"> |

## Credits

Mascot icon by [Magnific](https://www.flaticon.com/authors/magnific) on [Flaticon](https://www.flaticon.com/).

Theme appearances use custom CSS color tokens defined in this project.

Use each product's stock quantity as its sellable count: units or packages in a market, and portions in a restaurant. Staff can update quantities while editing products or on the Stock page, and can mark products sold out when the shop or kitchen cannot fulfill more orders. Ingredient-level stock and recipes are not tracked.

## Requirements

- PHP 8.4 or newer
- Composer
- Bun
- SQLite by default, or another Laravel-supported database configured in `.env`

This repository includes a `shell.nix` development environment with PHP and Composer. Enter it with `nix-shell` if those tools are not already available.

## Set up locally

From the project directory:

```sh
nix-shell
cp .env.example .env
touch database/database.sqlite
composer install
bun install
php artisan key:generate
php artisan storage:link
php artisan migrate --seed
```

The seed data creates a demo admin account:

- Email: `admin@example.com`
- Password: `admin123`

Use the demo credentials only for local development. Create cashier accounts from the admin **Team** page.

When seeding in production, set `ADMIN_SEED_PASSWORD` to a unique password of at least 16 characters. The seeder refuses to create the known demo password in the production environment.

Start the Laravel server, queue listener, log viewer, and Vite together:

```sh
composer run dev
```

Open [http://localhost:8000](http://localhost:8000). The Vite development server runs alongside Laravel. The PHP development server is configured with multiple workers because each SSE stock connection stays open while it streams updates.

## Database commands

Apply new migrations and seed any missing demo data:

```sh
php artisan migrate --seed
```

To completely reset the local database and reseed it, run:

```sh
php artisan migrate:fresh --seed
```

`migrate:fresh` drops all existing tables and data in the configured database.

## Build and checks

Build production frontend assets:

```sh
bun run build
```

Run the Laravel test suite:

```sh
composer test
```

## Stock and checkout behavior

When a cashier adds or changes an item in the cart, the server reserves that quantity for the cashier's session. Other POS screens receive the updated sellable quantity through the stock event stream. Removing items, clearing the cart, completing checkout, or signing out releases the reservation. Abandoned reservations expire after 10 minutes.

Checkout checks stock again inside a database transaction before recording the invoice. Admin stock edits cannot lower a product quantity below the amount currently reserved in open carts.

## License

Mochi POS is licensed under the MIT License. See [LICENSE](LICENSE).
