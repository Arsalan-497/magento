FROM php:8.3-fpm
RUN apt-get update && apt-get install -y --no-install-recommends \
    git unzip libfreetype6-dev libjpeg62-turbo-dev libpng-dev libicu-dev \
    libxml2-dev libxslt1-dev libzip-dev default-mysql-client \
    && rm -rf /var/lib/apt/lists/*
RUN docker-php-ext-configure gd --with-freetype --with-jpeg \
    && docker-php-ext-install -j$(nproc) bcmath gd intl pdo_mysql soap sockets xsl zip opcache
COPY --from=composer:2 /usr/bin/composer /usr/bin/composer
RUN echo "memory_limit=2G" > /usr/local/etc/php/conf.d/magento.ini
WORKDIR /var/www/html
# test change for CI/CD
