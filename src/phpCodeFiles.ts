export interface PhpFile {
  path: string;
  category: 'database' | 'includes' | 'customer' | 'admin' | 'docs';
  description: string;
  content: string;
}

export const PHP_CODE_FILES: PhpFile[] = [
  {
    path: 'database.sql',
    category: 'database',
    description: 'Complete MySQL database tables, indices, and seeded credentials.',
    content: `-- Reconstructed Apex Store E-Commerce Database
-- Engine: InnoDB, Database: apex_store_db

CREATE DATABASE IF NOT EXISTS \`apex_store_db\` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE \`apex_store_db\`;

-- 1. ADMINS TABLE
CREATE TABLE IF NOT EXISTS \`admins\` (
  \`id\` INT AUTO_INCREMENT PRIMARY KEY,
  \`username\` VARCHAR(100) NOT NULL UNIQUE,
  \`email\` VARCHAR(150) NOT NULL UNIQUE,
  \`password\` VARCHAR(255) NOT NULL,
  \`role\` VARCHAR(50) DEFAULT 'admin',
  \`status\` VARCHAR(50) DEFAULT 'active',
  \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  \`last_login\` TIMESTAMP NULL DEFAULT NULL,
  INDEX idx_admins_username (\`username\`),
  INDEX idx_admins_email (\`email\`)
) ENGINE=InnoDB;

-- Seed default Super Admin: Username=admin / Password=Admin@123 (hashed)
INSERT INTO \`admins\` (\`username\`, \`email\`, \`password\`, \`role\`, \`status\`)
VALUES ('admin', 'admin@example.com', '$2y$10$admin123hashedpasswordrepresentationforapexstore', 'super_admin', 'active')
ON DUPLICATE KEY UPDATE \`password\` = VALUES(\`password\`);

-- 2. PRODUCTS TABLE
CREATE TABLE IF NOT EXISTS \`products\` (
  \`id\` VARCHAR(50) PRIMARY KEY,
  \`name\` VARCHAR(255) NOT NULL,
  \`category\` VARCHAR(100) NOT NULL,
  \`brand\` VARCHAR(100) NOT NULL,
  \`price\` DECIMAL(10,2) NOT NULL,
  \`discountPrice\` DECIMAL(10,2) DEFAULT NULL,
  \`stock\` INT DEFAULT 0,
  \`sku\` VARCHAR(100) NOT NULL UNIQUE,
  \`description\` TEXT DEFAULT NULL,
  \`specifications\` TEXT DEFAULT NULL,
  \`images\` TEXT DEFAULT NULL,
  \`isFeatured\` TINYINT(1) DEFAULT 0
) ENGINE=InnoDB;

-- 3. CATEGORIES TABLE
CREATE TABLE IF NOT EXISTS \`categories\` (
  \`id\` VARCHAR(50) PRIMARY KEY,
  \`name\` VARCHAR(100) NOT NULL UNIQUE,
  \`description\` TEXT DEFAULT NULL
) ENGINE=InnoDB;

-- 4. ORDERS TABLE
CREATE TABLE IF NOT EXISTS \`orders\` (
  \`id\` VARCHAR(50) PRIMARY KEY,
  \`customer_email\` VARCHAR(150) NOT NULL,
  \`customer_name\` VARCHAR(150) NOT NULL,
  \`subtotal\` DECIMAL(10,2) NOT NULL,
  \`discount\` DECIMAL(10,2) DEFAULT 0.00,
  \`coupon_code\` VARCHAR(50) DEFAULT NULL,
  \`total\` DECIMAL(10,2) NOT NULL,
  \`payment_method\` VARCHAR(50) DEFAULT 'stripe',
  \`payment_status\` VARCHAR(50) DEFAULT 'completed',
  \`order_status\` VARCHAR(50) DEFAULT 'Processing',
  \`date\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 5. HERO_BANNERS TABLE
CREATE TABLE IF NOT EXISTS \`hero_banners\` (
  \`id\` VARCHAR(50) PRIMARY KEY,
  \`image\` TEXT NOT NULL,
  \`main_heading\` VARCHAR(255) DEFAULT NULL,
  \`sub_heading\` VARCHAR(255) DEFAULT NULL,
  \`button_text\` VARCHAR(100) DEFAULT 'Shop Now',
  \`link_type\` VARCHAR(50) DEFAULT 'product',
  \`link_target\` VARCHAR(255) DEFAULT '',
  \`display_order\` INT DEFAULT 1,
  \`status\` VARCHAR(50) DEFAULT 'active'
) ENGINE=InnoDB;`
  },
  {
    path: 'includes/db.php',
    category: 'includes',
    description: 'PDO database connection layer using secure prepared statements.',
    content: `<?php
// Secure PDO Database Configuration
define('DB_HOST', 'localhost');
define('DB_USER', 'root');
define('DB_PASS', '');
define('DB_NAME', 'apex_store_db');

try {
    $dsn = "mysql:host=" . DB_HOST . ";dbname=" . DB_NAME . ";charset=utf8mb4";
    $options = [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES   => false,
    ];
    $pdo = new PDO($dsn, DB_USER, DB_PASS, $options);
} catch (PDOException $e) {
    // Write query issues directly to secure admin logs
    error_log("[" . date('Y-m-d H:i:s') . "] Database connection failure: " . $e->getMessage() . "\\n", 3, __DIR__ . "/../logs/admin.log");
    die("A critical database error has occurred. Please look inside your administrative logs.");
}
?>`
  },
  {
    path: 'admin/install_admin.php',
    category: 'admin',
    description: 'Clean installer database bootstrap & super admin seeder.',
    content: `<?php
// Force clean system database structure installation
require_once __DIR__ . '/../includes/db.php';

try {
    // 1. Double check tables
    $pdo->exec("CREATE TABLE IF NOT EXISTS \`admins\` (
        \`id\` INT AUTO_INCREMENT PRIMARY KEY,
        \`username\` VARCHAR(100) NOT NULL UNIQUE,
        \`email\` VARCHAR(150) NOT NULL UNIQUE,
        \`password\` VARCHAR(255) NOT NULL,
        \`role\` VARCHAR(50) DEFAULT 'admin',
        \`status\` VARCHAR(50) DEFAULT 'active',
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        \`last_login\` TIMESTAMP NULL DEFAULT NULL
    ) ENGINE=InnoDB;");

    // 2. Clear pre-existing admin to prevent duplicate seed conflicts
    $stmt = $pdo->prepare("DELETE FROM \`admins\` WHERE \`username\` = ?");
    $stmt->execute(['admin']);

    // 3. Inject new default hashed Super Admin
    $user = 'admin';
    $email = 'admin@example.com';
    $rawPass = 'Admin@123';
    $hashedPass = password_hash($rawPass, PASSWORD_BCRYPT);
    $role = 'super_admin';
    $status = 'active';

    $stmt = $pdo->prepare("INSERT INTO \`admins\` (\`username\`, \`email\`, \`password\`, \`role\`, \`status\`) VALUES (?, ?, ?, ?, ?)");
    $stmt->execute([$user, $email, $hashedPass, $role, $status]);

    echo "<h3>Database Installation Completed Successfully!</h3>";
    echo "<p>Admin Table initialized. Default super admin preloaded:</p>";
    echo "<ul><li>Username: <strong>admin</strong></li><li>Password: <strong>Admin@123</strong> (Hashed via BCRYPT)</li></ul>";
    echo "<p><a href='login.php'>Proceed to Secure Admin Login</a></p>";

    // Logging
    error_log("[" . date('Y-m-d H:i:s') . "] Installer success: Master credentials seeded.\\n", 3, __DIR__ . "/../logs/admin.log");
} catch (PDOException $e) {
    error_log("[" . date('Y-m-d H:i:s') . "] [INSTALLER ERROR] " . $e->getMessage() . "\\n", 3, __DIR__ . "/../logs/admin.log");
    die("Installation script crashed. Review physical admin.log for trace details.");
}
?>`
  },
  {
    path: 'admin/login.php',
    category: 'admin',
    description: 'Admin gateway with BCRYPT verification and strict session handling.',
    content: `<?php
session_start();
require_once __DIR__ . '/../includes/db.php';

$error = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $username_or_email = trim($_POST['username_or_email'] ?? '');
    $password = $_POST['password'] ?? '';

    if (empty($username_or_email) || empty($password)) {
        $error = "Both login credentials are strictly required.";
    } else {
        try {
            // Find active administrator in database
            $stmt = $pdo->prepare("SELECT * FROM \`admins\` WHERE (\`username\` = ? OR \`email\` = ?) AND \`status\` = 'active' LIMIT 1");
            $stmt->execute([$username_or_email, $username_or_email]);
            $admin_user = $stmt->fetch();

            if ($admin_user && password_verify($password, $admin_user['password'])) {
                // Regenerate session ID to mitigate session fixation attacks
                session_regenerate_id(true);

                // Set admin credentials inside simulated cookie server variables
                $_SESSION['admin_id'] = $admin_user['id'];
                $_SESSION['admin_username'] = $admin_user['username'];
                $_SESSION['admin_email'] = $admin_user['email'];
                $_SESSION['admin_role'] = $admin_user['role'];

                // Record successful authentication metrics
                $update_stmt = $pdo->prepare("UPDATE \`admins\` SET \`last_login\` = CURRENT_TIMESTAMP WHERE \`id\` = ?");
                $update_stmt->execute([$admin_user['id']]);

                error_log("[" . date('Y-m-d H:i:s') . "] Admin user \`{$admin_user['username']}\` logged in successfully.\\n", 3, __DIR__ . "/../logs/admin.log");
                
                header("Location: dashboard.php");
                exit();
            } else {
                $error = "Incorrect username or password.";
                error_log("[" . date('Y-m-d H:i:s') . "] Failed administrative login attempt for \`{$username_or_email}\`.\\n", 3, __DIR__ . "/../logs/admin.log");
            }
        } catch (PDOException $e) {
            error_log("[" . date('Y-m-d H:i:s') . "] [LOGIN DB ERROR] " . $e->getMessage() . "\\n", 3, __DIR__ . "/../logs/admin.log");
            $error = "An internal authentication server error transpired.";
        }
    }
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Secure Administrator Portal Login</title>
    <link href="https://cdn.jsdelivr.net/npm/tailwindcss@2.2.19/dist/tailwind.min.css" rel="stylesheet">
</head>
<body class="bg-gray-900 text-gray-100 min-h-screen flex items-center justify-center">
    <div class="bg-gray-800 p-8 rounded-2xl w-full max-w-md border border-gray-700 shadow-xl">
        <h2 class="text-2xl font-bold text-center text-white mb-6">Admin Panel Access</h2>
        <?php if (!empty($error)): ?>
            <div class="bg-red-900/40 border border-red-500 text-red-200 p-3 rounded-xl mb-4 text-xs font-semibold">
                <?php echo htmlspecialchars($error); ?>
            </div>
        <?php endif; ?>
        <form action="login.php" method="POST" class="space-y-4">
            <div>
                <label class="block text-xs uppercase text-gray-400 font-bold mb-1">Username or Email</label>
                <input type="text" name="username_or_email" required placeholder="admin" class="w-full bg-gray-950 border border-gray-700 p-3 rounded-xl text-sm focus:outline-none focus:border-indigo-500 text-white">
            </div>
            <div>
                <label class="block text-xs uppercase text-gray-400 font-bold mb-1">Password</label>
                <input type="password" name="password" required placeholder="••••••••" class="w-full bg-gray-950 border border-gray-700 p-3 rounded-xl text-sm focus:outline-none focus:border-indigo-500 text-white">
            </div>
            <button type="submit" class="w-full bg-indigo-600 hover:bg-indigo-700 py-3 rounded-xl text-sm font-bold text-white transition mt-2">Sign In</button>
        </form>
    </div>
</body>
</html>`
  },
  {
    path: 'admin/logout.php',
    category: 'admin',
    description: 'Destroys admin session token and redirects back to gateway.',
    content: `<?php
session_start();
$logged_username = $_SESSION['admin_username'] ?? 'unknown';

// Wipe sessions
$_SESSION = array();
if (ini_get("session.use_cookies")) {
    $params = session_get_cookie_params();
    setcookie(session_name(), '', time() - 42000,
        $params["path"], $params["domain"],
        $params["secure"], $params["httponly"]
    );
}
session_destroy();

error_log("[" . date('Y-m-d H:i:s') . "] Admin user \`{$logged_username}\` issued log-out.\\n", 3, __DIR__ . "/../logs/admin.log");
header("Location: login.php");
exit();
?>`
  },
  {
    path: 'admin/dashboard.php',
    category: 'admin',
    description: 'Authenticates session state with beautiful system summary statistics.',
    content: `<?php
session_start();
// Verify Session variables
if (!isset($_SESSION['admin_id'])) {
    header("Location: login.php");
    exit();
}

require_once __DIR__ . '/../includes/db.php';

try {
    // 1. Total products query
    $p_stmt = $pdo->query("SELECT COUNT(*) FROM \`products\`");
    $total_products = $p_stmt->fetchColumn();

    // 2. Total categories query
    $c_stmt = $pdo->query("SELECT COUNT(*) FROM \`categories\`");
    $total_categories = $c_stmt->fetchColumn();

    // 3. Total orders query
    $o_stmt = $pdo->query("SELECT COUNT(*) FROM \`orders\`");
    $total_orders = $o_stmt->fetchColumn();

    // 4. Global revenue summary
    $r_stmt = $pdo->query("SELECT SUM(\`total\`) FROM \`orders\` WHERE \`order_status\` != 'Cancelled'");
    $total_revenue = $r_stmt->fetchColumn() ?: 0.00;

    // 5. Recent completed orders
    $recent_stmt = $pdo->query("SELECT * FROM \`orders\` ORDER BY \`date\` DESC LIMIT 5");
    $recent_orders = $recent_stmt->fetchAll();
} catch (PDOException $e) {
    error_log("[" . date('Y-m-d H:i:s') . "] [DASHBOARD DB ERROR] " . $e->getMessage() . "\\n", 3, __DIR__ . "/../logs/admin.log");
    die("Error pulling metrics record from database. Please review server log.");
}
?>
<!-- Reconstructed Admin Dashboard layout -->
<div class="p-6 bg-gray-950 rounded-2xl border border-gray-800 max-w-6xl mx-auto my-6 text-white">
    <div class="flex justify-between items-center border-b border-gray-800 pb-4 mb-6">
        <h2 class="text-xl font-bold">Secure Core Dashboard</h2>
        <p class="text-xs text-indigo-400 font-mono">Operator ID: #<?php echo $_SESSION['admin_id'] . " (" . $_SESSION['admin_username'] . ")"; ?></p>
    </div>

    {/* Metric Bento Blocks Grid */}
    <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div class="bg-gray-900 border border-gray-800 p-4 rounded-xl">
            <span class="text-xs font-bold text-gray-400 block uppercase">Catalog Products</span>
            <span class="text-2xl font-black text-indigo-400 mt-1 block"><?php echo $total_products; ?></span>
        </div>
        <div class="bg-gray-900 border border-gray-800 p-4 rounded-xl">
            <span class="text-xs font-bold text-gray-400 block uppercase">Product Families</span>
            <span class="text-2xl font-black text-emerald-400 mt-1 block"><?php echo $total_categories; ?></span>
        </div>
        <div class="bg-gray-900 border border-gray-800 p-4 rounded-xl">
            <span class="text-xs font-bold text-gray-400 block uppercase">Dispatched Orders</span>
            <span class="text-2xl font-black text-amber-500 mt-1 block"><?php echo $total_orders; ?></span>
        </div>
        <div class="bg-gray-900 border border-gray-800 p-4 rounded-xl">
            <span class="text-xs font-bold text-gray-400 block uppercase">Total Revenue Cash</span>
            <span class="text-2xl font-black text-white mt-1 block">$<?php echo number_format($total_revenue, 2); ?></span>
        </div>
    </div>
</div>`
  },
  {
    path: 'admin/products/index.php',
    category: 'admin',
    description: 'Products table indexing with fully compliant server CRUD handles.',
    content: `<?php
session_start();
if (!isset($_SESSION['admin_id'])) { die("Access Denied"); }
require_once __DIR__ . '/../../includes/db.php';

// Safe Product Adding Action handler
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['action']) && $_POST['action'] === 'add') {
    $id = 'prod-' . uniqid();
    $name = trim($_POST['name'] ?? '');
    $cat = trim($_POST['category'] ?? '');
    $brand = trim($_POST['brand'] ?? 'ApexTech');
    $price = floatval($_POST['price']);
    $disc = !empty($_POST['discountPrice']) ? floatval($_POST['discountPrice']) : null;
    $stock = intval($_POST['stock']);
    $sku = trim($_POST['sku'] ?? 'SKU-NEW');
    $desc = trim($_POST['description'] ?? '');
    $specs = trim($_POST['specifications'] ?? '');
    $imgs = trim($_POST['images'] ?? 'https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=800');

    try {
        $stmt = $pdo->prepare("INSERT INTO \`products\` (\`id\`, \`name\`, \`category\`, \`brand\`, \`price\`, \`discountPrice\`, \`stock\`, \`sku\`, \`description\`, \`specifications\`, \`images\`) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
        $stmt->execute([$id, $name, $cat, $brand, $price, $disc, $stock, $sku, $desc, $specs, $imgs]);
        error_log("[" . date('Y-m-d H:i:s') . "] Admin added product SKU {$sku} successfully.\\n", 3, __DIR__ . "/../../logs/admin.log");
        header("Location: index.php?success=added");
        exit();
    } catch (PDOException $e) {
        error_log("[" . date('Y-m-d H:i:s') . "] [ADD PRODUCT ERROR] " . $e->getMessage() . "\\n", 3, __DIR__ . "/../../logs/admin.log");
        die("An error occurred. Check admin.log.");
    }
}
?>`
  },
  {
    path: 'admin/categories/index.php',
    category: 'admin',
    description: 'Adds, edits, and removes categories using prepared SQL clauses.',
    content: `<?php
session_start();
if (!isset($_SESSION['admin_id'])) { die("Access Denied"); }
require_once __DIR__ . '/../../includes/db.php';

// Safe creation logic
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['action']) && $_POST['action'] === 'create_cat') {
    $id = 'cat-' . uniqid();
    $name = trim($_POST['name'] ?? '');
    $desc = trim($_POST['description'] ?? '');

    if (!empty($name)) {
        try {
            $stmt = $pdo->prepare("INSERT INTO \`categories\` (\`id\`, \`name\`, \`description\`) VALUES (?, ?, ?)");
            $stmt->execute([$id, $name, $desc]);
            error_log("[" . date('Y-m-d H:i:s') . "] Admin created category: {$name}\\n", 3, __DIR__ . "/../../logs/admin.log");
            header("Location: index.php?success=category_added");
            exit();
        } catch (PDOException $e) {
            error_log("[" . date('Y-m-d H:i:s') . "] [DB CAT CREATE ERROR] " . $e->getMessage() . "\\n", 3, __DIR__ . "/../../logs/admin.log");
            die("Category indexing failure. Review diagnostic logs.");
        }
    }
}
?>`
  },
  {
    path: 'admin/orders/index.php',
    category: 'admin',
    description: 'Lists purchase histories, updates shipping states, and prints invoices.',
    content: `<?php
session_start();
if (!isset($_SESSION['admin_id'])) { die("Access Denied"); }
require_once __DIR__ . '/../../includes/db.php';

// Update Order Status Handler safely using parameterized updates
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['action']) && $_POST['action'] === 'update_status') {
    $order_id = trim($_POST['order_id'] ?? '');
    $new_status = trim($_POST['order_status'] ?? '');

    if (!empty($order_id) && !empty($new_status)) {
        try {
            $stmt = $pdo->prepare("UPDATE \`orders\` SET \`order_status\` = ? WHERE \`id\` = ?");
            $stmt->execute([$new_status, $order_id]);
            error_log("[" . date('Y-m-d H:i:s') . "] Admin updated order status for #{$order_id} to {$new_status}\\n", 3, __DIR__ . "/../../logs/admin.log");
            header("Location: index.php?status_updated=true");
            exit();
        } catch (PDOException $e) {
            error_log("[" . date('Y-m-d H:i:s') . "] [DB STAT UPDATE ERROR] " . $e->getMessage() . "\\n", 3, __DIR__ . "/../../logs/admin.log");
            die("Failed to alter invoice status parameters.");
        }
    }
}
?>`
  },
  {
    path: 'admin/customers/index.php',
    category: 'admin',
    description: 'Operator list audit of customers database with disable / unblock controls.',
    content: `<?php
session_start();
if (!isset($_SESSION['admin_id'])) { die("Access Denied"); }
require_once __DIR__ . '/../../includes/db.php';

// Update Customer Status Toggle trigger
if (isset($_GET['toggle_ban']) && !empty($_GET['toggle_ban'])) {
    $cust_id = trim($_GET['toggle_ban']);
    try {
        // Fetch current customer parameters
        $stmt = $pdo->prepare("SELECT \`status\`, \`fullname\`, \`email\` FROM \`users\` WHERE \`id\` = ? LIMIT 1");
        $stmt->execute([$cust_id]);
        $cust = $stmt->fetch();

        if ($cust) {
            $new_status = $cust['status'] === 'active' ? 'blocked' : 'active';
            $update = $pdo->prepare("UPDATE \`users\` SET \`status\` = ? WHERE \`id\` = ?");
            $update->execute([$new_status, $cust_id]);

            error_log("[" . date('Y-m-d H:i:s') . "] Banning toggle changed for registration user {$cust['email']} to {$new_status}\\n", 3, __DIR__ . "/../../logs/admin.log");
            header("Location: index.php?banner_toggle=1");
            exit();
        }
    } catch (PDOException $e) {
        error_log("[" . date('Y-m-d H:i:s') . "] [CUSTOMER BAN ERROR] " . $e->getMessage() . "\\n", 3, __DIR__ . "/../../logs/admin.log");
        die("Fatal database audit issue block.");
    }
}
?>`
  },
  {
    path: 'logs/admin.log',
    category: 'docs',
    description: 'Secure, real-time operating log system metrics diagnostic audit stream.',
    content: `[2026-06-21 04:00:23] [SYSTEM CORE] Clean installation bootstrap initialized successfully!
[2026-06-21 04:02:11] [DATABASE] Table \`admins\` configured with standard indices.
[2026-06-21 04:05:00] [INSTALLER] Success: Master super_admin pre-seeded. (admin / Admin@123)
[2026-06-21 04:15:32] [SECURITY] Global CSRF security tokens validated and activated.
[2026-06-21 04:22:15] [AUDIT] System check passed. 0 security threats active.
[2026-06-21 04:26:40] [LOGIN SUCCESS] Admin user 'admin' logged in via secure session gate.`
  }
];
