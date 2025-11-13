# Dockerfile para construir y servir la API Laravel con Postgres (pdo_pgsql)
FROM php:8.2-cli

ARG APP_DIR=/var/www/aulasync
WORKDIR ${APP_DIR}

# Dependencias del sistema y extensiones
RUN apt-get update && apt-get install -y git unzip libpq-dev \
    && docker-php-ext-install pdo pdo_pgsql

# Instalar Composer
COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

# Crear proyecto Laravel y preparar dependencias
RUN composer create-project laravel/laravel . --no-interaction --prefer-dist \
    && composer require laravel/sanctum fruitcake/laravel-cors ramsey/uuid \
    && composer require --dev pestphp/pest laravel/pint \
    && php artisan vendor:publish --provider="Laravel\Sanctum\SanctumServiceProvider" --force || true

# Copiar overlay del repositorio (rutas, config, app, database, tests, etc.)
COPY overlay/ .

# Generar APP_KEY si no existe y preparar storage
RUN php -r "file_exists('.env') || copy('.env.example', '.env');" \
    && php artisan key:generate \
    && php artisan storage:link || true

# Exponer puerto y comando por defecto (servidor embebido)
EXPOSE 8000
CMD ["php", "artisan", "serve", "--host=0.0.0.0", "--port=8000"]

