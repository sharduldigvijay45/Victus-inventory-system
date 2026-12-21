-- phpMyAdmin SQL Dump
-- version 5.2.3
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1:3307
-- Generation Time: Dec 20, 2026 at 06:27 PM
-- Server version: 10.11.20-MariaDB
-- PHP Version: 8.6.1

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `inventory_db`
--

-- --------------------------------------------------------

--
-- Table structure for table `categories`
--

CREATE TABLE `categories` (
  `id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_uca1400_ai_ci;

--
-- Dumping data for table `categories`
--

INSERT INTO `categories` (`id`, `name`, `created_at`) VALUES
(1, 'Electronics', '2026-12-20 04:59:06'),
(2, 'Accessories', '2026-12-20 04:59:06'),
(3, 'Office Supplies', '2026-12-20 04:59:06'),
(4, 'Networking', '2026-12-20 13:30:22');

-- --------------------------------------------------------

--
-- Table structure for table `customers`
--

CREATE TABLE `customers` (
  `id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `mobile_number` varchar(20) NOT NULL,
  `email` varchar(100) DEFAULT NULL,
  `address` text DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_uca1400_ai_ci;

--
-- Dumping data for table `customers`
--

INSERT INTO `customers` (`id`, `name`, `mobile_number`, `email`, `address`, `created_at`) VALUES
(2, 'Priya Deshmukh', '9765432100', 'priya.d@gmail.com', 'Kothrud, Pune', '2026-12-20 13:30:22'),
(3, 'Rohan Patil', '9850112233', 'rohan.patil@gmail.com', 'Nashik Road, Nashik', '2026-12-20 13:30:22'),
(4, 'Sneha Joshi', '9822334455', 'sneha.j@gmail.com', 'FC Road, Pune', '2026-12-20 13:30:22'),
(5, 'Karan Verma', '9921003344', 'karan.v@gmail.com', 'Wakad, Pune', '2026-12-20 13:30:22');

-- --------------------------------------------------------

--
-- Table structure for table `orders`
--

CREATE TABLE `orders` (
  `id` int(11) NOT NULL,
  `order_number` varchar(50) NOT NULL,
  `invoice_number` varchar(50) DEFAULT NULL,
  `customer_id` int(11) NOT NULL,
  `created_by` int(11) NOT NULL,
  `subtotal` decimal(10,2) NOT NULL,
  `discount` decimal(10,2) DEFAULT 0.00,
  `payable_amount` decimal(10,2) NOT NULL,
  `status` enum('pending','confirmed','completed','cancelled') DEFAULT 'pending',
  `created_at` timestamp NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_uca1400_ai_ci;

--
-- Dumping data for table `orders`
--

INSERT INTO `orders` (`id`, `order_number`, `invoice_number`, `customer_id`, `created_by`, `subtotal`, `discount`, `payable_amount`, `status`, `created_at`) VALUES
(4, 'ORD-1797773700975', 'INV-1797773717610', 5, 2, 7195.00, 150.00, 7045.00, 'completed', '2026-12-20 13:35:00'),
(5, 'ORD-1797783100566', NULL, 5, 1, 2995.00, 200.00, 2795.00, 'cancelled', '2026-12-20 16:11:40'),
(6, 'ORD-1797783320934', 'INV-1797783323504', 5, 1, 2995.00, 200.00, 2795.00, 'cancelled', '2026-12-20 16:15:20'),
(7, 'ORD-1797784917748', NULL, 4, 1, 16175.00, 500.00, 15675.00, 'cancelled', '2026-12-20 16:41:57');

-- --------------------------------------------------------

--
-- Table structure for table `order_items`
--

CREATE TABLE `order_items` (
  `id` int(11) NOT NULL,
  `order_id` int(11) NOT NULL,
  `product_id` int(11) NOT NULL,
  `quantity` int(11) NOT NULL,
  `unit_price` decimal(10,2) NOT NULL,
  `line_amount` decimal(10,2) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_uca1400_ai_ci;

--
-- Dumping data for table `order_items`
--

INSERT INTO `order_items` (`id`, `order_id`, `product_id`, `quantity`, `unit_price`, `line_amount`) VALUES
(4, 4, 6, 15, 280.00, 4200.00),
(5, 4, 2, 5, 599.00, 2995.00),
(6, 5, 2, 5, 599.00, 2995.00),
(7, 6, 2, 5, 599.00, 2995.00),
(8, 7, 2, 23, 599.00, 13777.00),
(9, 7, 4, 2, 1199.00, 2398.00);

-- --------------------------------------------------------

--
-- Table structure for table `products`
--

CREATE TABLE `products` (
  `id` int(11) NOT NULL,
  `name` varchar(150) NOT NULL,
  `sku` varchar(50) NOT NULL,
  `category_id` int(11) NOT NULL,
  `supplier_id` int(11) NOT NULL,
  `purchase_price` decimal(10,2) NOT NULL,
  `selling_price` decimal(10,2) NOT NULL,
  `available_stock` int(11) DEFAULT 0,
  `min_stock_level` int(11) DEFAULT 5,
  `description` text DEFAULT NULL,
  `status` enum('active','inactive') DEFAULT 'active',
  `created_at` timestamp NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_uca1400_ai_ci;

--
-- Dumping data for table `products`
--

INSERT INTO `products` (`id`, `name`, `sku`, `category_id`, `supplier_id`, `purchase_price`, `selling_price`, `available_stock`, `min_stock_level`, `description`, `status`, `created_at`) VALUES
(2, 'Wireless Mouse', 'ELEC-101', 1, 2, 350.00, 599.00, 20, 5, '2.4GHz ergonomic wireless mouse', 'active', '2026-12-20 13:30:22'),
(3, 'Mechanical Keyboard', 'ELEC-102', 1, 2, 1800.00, 2699.00, 15, 5, 'Blue switch backlit keyboard', 'active', '2026-12-20 13:30:22'),
(4, 'USB-C Hub 7-in-1', 'ACC-201', 2, 2, 700.00, 1199.00, 3, 5, 'HDMI, USB 3.0, SD card reader', 'active', '2026-12-20 13:30:22'),
(5, 'Laptop Cooling Pad', 'ACC-202', 2, 2, 550.00, 999.00, 12, 4, 'Dual silent fan cooling pad', 'active', '2026-12-20 13:30:22'),
(6, 'A4 Printer Paper (500 Sheets)', 'OFF-301', 3, 3, 190.00, 280.00, 25, 10, '75 GSM JK Copier paper', 'active', '2026-12-20 13:30:22'),
(7, 'Dual-Band Wi-Fi Router', 'NET-401', 4, 4, 1400.00, 2199.00, 7, 5, 'AC1200 Gigabit wireless router', 'active', '2026-12-20 13:30:22');

-- --------------------------------------------------------

--
-- Table structure for table `stock_movements`
--

CREATE TABLE `stock_movements` (
  `id` int(11) NOT NULL,
  `product_id` int(11) NOT NULL,
  `order_id` int(11) DEFAULT NULL,
  `supplier_id` int(11) DEFAULT NULL,
  `movement_type` enum('stock_in','stock_out','manual_reduction','order_restore') NOT NULL,
  `previous_qty` int(11) NOT NULL,
  `movement_qty` int(11) NOT NULL,
  `updated_qty` int(11) NOT NULL,
  `remarks` text DEFAULT NULL,
  `responsible_user` int(11) NOT NULL,
  `movement_date` timestamp NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_uca1400_ai_ci;

--
-- Dumping data for table `stock_movements`
--

INSERT INTO `stock_movements` (`id`, `product_id`, `order_id`, `supplier_id`, `movement_type`, `previous_qty`, `movement_qty`, `updated_qty`, `remarks`, `responsible_user`, `movement_date`) VALUES
(3, 7, NULL, NULL, 'stock_in', 2, 5, 7, '', 1, '2026-12-20 13:32:16'),
(4, 6, 4, NULL, 'stock_out', 40, 15, 25, 'Order ORD-1797773700975 confirmed', 2, '2026-12-20 13:35:17'),
(5, 2, 4, NULL, 'stock_out', 25, 5, 20, 'Order ORD-1797773700975 confirmed', 2, '2026-12-20 13:35:17'),
(6, 2, 6, NULL, 'stock_out', 20, 5, 15, 'Order ORD-1797783320934 confirmed', 1, '2026-12-20 16:15:23'),
(7, 2, 6, NULL, 'order_restore', 15, 5, 20, 'Order ORD-1797783320934 cancelled (stock restored)', 1, '2026-12-20 16:15:37');

-- --------------------------------------------------------

--
-- Table structure for table `suppliers`
--

CREATE TABLE `suppliers` (
  `id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `company_name` varchar(150) NOT NULL,
  `contact_number` varchar(20) NOT NULL,
  `email` varchar(100) DEFAULT NULL,
  `address` text DEFAULT NULL,
  `status` enum('active','inactive') DEFAULT 'active',
  `created_at` timestamp NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_uca1400_ai_ci;

--
-- Dumping data for table `suppliers`
--

INSERT INTO `suppliers` (`id`, `name`, `company_name`, `contact_number`, `email`, `address`, `status`, `created_at`) VALUES
(2, 'Rajesh Sharma', 'TechZone Distributors', '9823011223', 'rajesh@techzone.in', 'Lamington Road, Mumbai', 'active', '2026-12-20 13:30:22'),
(3, 'Amit Kulkarni', 'OfficeHub Supplies', '9890122334', 'sales@officehub.in', 'Shivajinagar, Pune', 'active', '2026-12-20 13:30:22'),
(4, 'Suresh Nair', 'NetLink India', '9764001122', 'suresh@netlink.in', 'Hinjewadi Phase 2, Pune', 'active', '2026-12-20 13:30:22');

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `email` varchar(100) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `role` enum('admin','staff') DEFAULT 'staff',
  `status` enum('active','inactive') DEFAULT 'active',
  `created_at` timestamp NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_uca1400_ai_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `name`, `email`, `password_hash`, `role`, `status`, `created_at`) VALUES
(1, 'Admin User', 'admin@Victus.com', '$2b$10$mWlJC7Q0a8J1BnVL9rz.KOeE.IgVWgN2AcmT2YMKB.mZgV4iMKOVy', 'admin', 'active', '2026-12-20 04:59:06'),
(2, 'Staff User', 'staff@Victus.com', '$2b$10$L7XH3DPjcIW5ed2Txzby/uKNlo61IRoetLjSgaYTyQjPFVquvcmSa', 'staff', 'active', '2026-12-20 04:59:06');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `categories`
--
ALTER TABLE `categories`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `name` (`name`);

--
-- Indexes for table `customers`
--
ALTER TABLE `customers`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `orders`
--
ALTER TABLE `orders`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `order_number` (`order_number`),
  ADD UNIQUE KEY `invoice_number` (`invoice_number`),
  ADD KEY `customer_id` (`customer_id`),
  ADD KEY `created_by` (`created_by`);

--
-- Indexes for table `order_items`
--
ALTER TABLE `order_items`
  ADD PRIMARY KEY (`id`),
  ADD KEY `order_id` (`order_id`),
  ADD KEY `product_id` (`product_id`);

--
-- Indexes for table `products`
--
ALTER TABLE `products`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `sku` (`sku`),
  ADD KEY `category_id` (`category_id`),
  ADD KEY `supplier_id` (`supplier_id`);

--
-- Indexes for table `stock_movements`
--
ALTER TABLE `stock_movements`
  ADD PRIMARY KEY (`id`),
  ADD KEY `product_id` (`product_id`),
  ADD KEY `responsible_user` (`responsible_user`);

--
-- Indexes for table `suppliers`
--
ALTER TABLE `suppliers`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `categories`
--
ALTER TABLE `categories`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT for table `customers`
--
ALTER TABLE `customers`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `orders`
--
ALTER TABLE `orders`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT for table `order_items`
--
ALTER TABLE `order_items`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;

--
-- AUTO_INCREMENT for table `products`
--
ALTER TABLE `products`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT for table `stock_movements`
--
ALTER TABLE `stock_movements`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT for table `suppliers`
--
ALTER TABLE `suppliers`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `orders`
--
ALTER TABLE `orders`
  ADD CONSTRAINT `orders_ibfk_1` FOREIGN KEY (`customer_id`) REFERENCES `customers` (`id`),
  ADD CONSTRAINT `orders_ibfk_2` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`);

--
-- Constraints for table `order_items`
--
ALTER TABLE `order_items`
  ADD CONSTRAINT `order_items_ibfk_1` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`),
  ADD CONSTRAINT `order_items_ibfk_2` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`);

--
-- Constraints for table `products`
--
ALTER TABLE `products`
  ADD CONSTRAINT `products_ibfk_1` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`),
  ADD CONSTRAINT `products_ibfk_2` FOREIGN KEY (`supplier_id`) REFERENCES `suppliers` (`id`);

--
-- Constraints for table `stock_movements`
--
ALTER TABLE `stock_movements`
  ADD CONSTRAINT `stock_movements_ibfk_1` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`),
  ADD CONSTRAINT `stock_movements_ibfk_2` FOREIGN KEY (`responsible_user`) REFERENCES `users` (`id`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
